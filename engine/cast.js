// Data-only cast and attachment schema, with deterministic per-frame evaluation.
const id = v => typeof v==='string' && /^[a-z][a-z0-9_]{0,31}$/.test(v);
const color = v => typeof v==='string' && /^#[0-9a-f]{6}$/i.test(v);
const vec = v => Array.isArray(v) && v.length===3 && v.every(x=>Number.isFinite(x)&&Math.abs(x)<=1000);
const motions = ['idle','walk','talk','wave'];
const joints = ['root','head','leftArm','rightArm','leftLeg','rightLeg','mouth','leftElbow','rightElbow','leftKnee','rightKnee','leftHand','rightHand'];
const record = v => !!v && typeof v==='object' && !Array.isArray(v);
export function validateCast(project) {
  const cast=project.cast??[], ids=new Set(['hafiz']);
  if(!Array.isArray(cast)||cast.length>11)throw Error('Cast limit: 11 supporting characters');
  for(const c of cast){
    if(!record(c)||!id(c.id)||ids.has(c.id)||(c.shirt!==undefined&&!color(c.shirt))||(c.hair!==undefined&&!color(c.hair)))throw Error('Invalid cast character');
    ids.add(c.id);
  }
  for(const shot of project.shots){
    if(shot.cast===undefined)continue;
    if(!record(shot.cast))throw Error('Invalid shot cast');
    for(const [name,c] of Object.entries(shot.cast)){
      if(name==='hafiz'||!ids.has(name)||!record(c)||!vec(c.position)||
         (c.yaw!==undefined&&!Number.isFinite(c.yaw))||(c.motion!==undefined&&!motions.includes(c.motion))||
         (c.expression!==undefined&&!['neutral','surprised'].includes(c.expression))||
         (c.visible!==undefined&&typeof c.visible!=='boolean'))throw Error('Invalid shot cast: '+name);
    }
  }
  const props=project.attachments??[], objectIds=new Set((project.objects??[]).map(o=>o.id).filter(Boolean)), byObject=new Map();
  if(!Array.isArray(props)||props.length>200)throw Error('Invalid attachments');
  const anchor=a=>record(a)&&ids.has(a.actor)&&joints.includes(a.joint)&&vec(a.offset??[0,0,0]);
  for(const a of props){
    if(!record(a)||!objectIds.has(a.object)||!Number.isFinite(a.start)||!Number.isFinite(a.end)||a.start<0||a.end<=a.start||a.end>project.duration||!anchor(a)||(a.to!==undefined&&!anchor(a.to)))throw Error('Invalid attachment');
    if(!byObject.has(a.object))byObject.set(a.object,[]);
    byObject.get(a.object).push(a);
  }
  for(const items of byObject.values()){
    items.sort((a,b)=>a.start-b.start);
    for(let i=1;i<items.length;i++)if(items[i].start<items[i-1].end)throw Error('Overlapping attachment windows');
  }
  return project;
}
export function attachmentAt(a,t,duration){
  if(t<a.start||(t>=a.end&&!(t===duration&&a.end===duration)))return null;
  const q=Math.max(0,Math.min(1,(t-a.start)/(a.end-a.start)));
  return {from:{actor:a.actor,joint:a.joint,offset:a.offset??[0,0,0]},to:a.to?{...a.to,offset:a.to.offset??[0,0,0]}:null,weight:q*q*(3-2*q)};
}
export function compileAttachments(items=[],objects,actors,duration){
  const nodes=new Map(objects.children.filter(n=>n.name).map(n=>[n.name,n]));
  const resolve=a=>{const actor=actors.get(a.actor),joint=actor?.joints[a.joint];if(!joint)throw Error('Missing attachment joint');return joint};
  const compiled=items.map(a=>{
    const node=nodes.get(a.object);
    if(!node)throw Error('Attached object must be top-level: '+a.object);
    return {a,node,from:resolve(a),to:a.to?resolve(a.to):null};
  });
  const base=new Map(compiled.map(({node})=>[node,node.position.clone()]));
  return {
    reset(){for(const [node,pos] of base)node.position.copy(pos)},
    apply(t){
      let count=0;
      for(const {a,node,from,to} of compiled){
        const v=attachmentAt(a,t,duration);if(!v)continue;
        const world=from.localToWorld(node.position.clone().set(...v.from.offset));
        if(to)world.lerp(to.localToWorld(node.position.clone().set(...v.to.offset)),v.weight);
        node.position.copy(node.parent.worldToLocal(world));count++;
      }
      return count;
    }
  };
}
export function poseSupporting(cast,shot,t,audioLevel){
  for(const [id,entry] of cast){
    entry.reset();
    const c=shot.cast?.[id];
    entry.actor.root.visible=!!c&&c.visible!==false;
    if(!c)continue;
    entry.actor.root.position.set(...c.position);
    entry.actor.root.rotation.set(0,c.yaw??0,0);
    entry.actor.pose(t,c.motion??'idle',c.expression??'neutral',audioLevel);
    // Actor pose supplies walk bob; preserve authored height.
    entry.actor.root.position.y+=c.position[1];
  }
}
