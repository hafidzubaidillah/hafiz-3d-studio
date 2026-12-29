// Compile editable, scene-local story data into the version-1 engine timeline.
const id=v=>typeof v==='string'&&/^[a-z][a-z0-9_-]{0,63}$/.test(v);
const record=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const list=(v,name)=>{if(!Array.isArray(v))throw Error(name+' must be an array');return v};
const window=(x,d,name)=>{if(!record(x)||!Number.isFinite(x.start)||!Number.isFinite(x.end)||x.start<0||x.end<=x.start||x.end>d+1e-7)throw Error('Invalid local '+name+' time')};
export function compileStory(input){
  if(input?.format==='hafiz-story-v1'&&Array.isArray(input.scenes)){
    if(input.blocking)throw Error('Put blocking in individual scenes');
    input={...input,scenes:input.scenes.map(expandBlocking)};
  }else input=expandBlocking(input);
  if(input?.format!=='hafiz-story-v1')return input;
  if(input.wearables!==undefined||input.clothPanels!==undefined)throw Error("Put wearables in individual scenes");
  if(input.effects!==undefined)throw Error('Put effects in individual scenes');
  if(typeof input.title!=='string'||!input.title.trim()||input.title.length>100)throw Error('Invalid story title');
  const locations=list(input.locations,'locations'),scenes=list(input.scenes,'scenes');
  if(!locations.length||locations.length>20||!scenes.length||scenes.length>100)throw Error('Story size limit');
  const locationIds=new Set(),objectIds=new Set(),objects=[],storyLocations=[];
  const checkObject=o=>{
    if(!record(o))throw Error('Invalid story object');
    if(o.id!==undefined){if(typeof o.id!=='string'||! /^[a-zA-Z0-9_-]{1,80}$/.test(o.id)||objectIds.has(o.id))throw Error('Duplicate or invalid object id: '+o.id);objectIds.add(o.id)}
    for(const child of o.children??[])checkObject(child);
  };
  for(const loc of locations){
    if(!record(loc)||!id(loc.id)||locationIds.has(loc.id))throw Error('Duplicate or invalid location');
    locationIds.add(loc.id);const ids=[];
    for(const o of list(loc.objects,'location objects')){if(!o?.id)throw Error('Each location object requires an id');checkObject(o);ids.push(o.id);objects.push(o)}
    storyLocations.push({id:loc.id,objects:ids});
  }
  const clothPanels=[],wearables=[],effects=[],shots=[],performance=[],dialogue=[],attachments=[],tracks=[],sceneIds=new Set(),trackIds=new Set();let offset=0;
  for(const s of scenes){
    if(!record(s)||!id(s.id)||sceneIds.has(s.id)||!locationIds.has(s.location)||!Number.isFinite(s.duration)||s.duration<=0)throw Error('Invalid story scene');
    sceneIds.add(s.id);
    const d=s.duration,title=s.title??s.id;let last=0;
    if(typeof title!=='string'||title.length>80)throw Error('Invalid scene title');
    for(const shot of list(s.shots,'scene shots')){
      window(shot,d,'shot');if(Math.abs(shot.start-last)>1e-7)throw Error('Scene shot timeline gap');
      last=shot.end;shots.push({...shot,start:shot.start+offset,end:shot.end+offset,environment:'custom',location:s.location,sceneTitle:title});
    }
    if(Math.abs(last-d)>1e-7)throw Error('Scene shots must cover whole scene');
    for(const [name,out] of [['clothPanels',clothPanels],['wearables',wearables],['effects',effects],['performance',performance],['dialogue',dialogue],['attachments',attachments]]){
      for(const x of list(s[name]??[],name)){window(x,d,name);out.push({...x,start:x.start+offset,end:x.end+offset})}
    }
    for(const tr of list(s.tracks??[],'tracks')){
      const key=tr.target+':'+tr.property;
      if(tr.mode!=='additive'&&trackIds.has(key))throw Error('Repeated story track: '+key+'; use one location-specific object or a performance clip');
      if(tr.mode!=='additive')trackIds.add(key);
      const keys=list(tr.keys,'track keys').map(k=>{
        if(!record(k)||!Number.isFinite(k.time)||k.time<0||k.time>d)throw Error('Invalid local track time');
        return {...k,time:k.time+offset};
      });
      tracks.push({...tr,keys});
    }
    offset+=d;
    if(offset>600)throw Error('Story duration exceeds 600 seconds');
  }
  return {clothPanels,wearables,effects,acting:input.acting,motionTransitions:input.motionTransitions,version:1,character:'HAFIZ_001',title:input.title,universe:input.universe,wardrobe:input.wardrobe,outfit:input.outfit,aspect:input.aspect??'landscape',motionRig:input.motionRig??'articulated',cast:input.cast??[],duration:offset,objects,storyLocations,shots,performance,dialogue,attachments,tracks};
}
export function compileLocations(project,root){
  if(!project.storyLocations)return {select(){}};
  const map=new Map(),owner=new Map(),nodes=new Map(root.children.filter(n=>n.name).map(n=>[n.name,n]));
  for(const loc of project.storyLocations){
    if(map.has(loc.id))throw Error('Duplicate location');
    const members=[];
    for(const name of loc.objects){const n=nodes.get(name);if(!n||owner.has(n))throw Error('Invalid location object: '+name);owner.set(n,loc.id);members.push(n)}
    map.set(loc.id,members);
  }
  for(const shot of project.shots)if(!map.has(shot.location))throw Error('Unknown shot location');
  return {select(location){for(const [node,home] of owner)node.visible=home===location}};
}

// Marks are [scene second, world X, world Z]. Each leg survives camera cuts.
function expandBlocking(s){
 if(!s?.blocking)return s;
 const clips=[];
 for(const path of list(s.blocking,'blocking')){
  const marks=list(path?.marks,'marks');
  if(!id(path.actor)||marks.length<2||marks.length>64||
    marks.some(m=>!Array.isArray(m)||m.length!==3||!m.every(Number.isFinite)))
    throw Error('Invalid blocking path');
  for(let i=1;i<marks.length;i++){
   const [start,x,z]=marks[i-1], [end,u,v]=marks[i];
   const d=Math.hypot(u-x,v-z);
   if(start<0||end>s.duration+1e-7||end-start<.25||d<.1||d>6*(end-start))
    throw Error('Invalid blocking leg');
   clips.push({actor:path.actor,start,end,position:[x,0,z],to:[u,0,v],
    action:'walk',locomotion:'grounded',gait:'natural'});
  }
 }
 const {blocking,...rest}=s;
 return {...rest,performance:[...clips,...(s.performance??[])].sort((a,b)=>a.start-b.start)};
}
