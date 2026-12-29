export const ENGINE_VERSION = '4.7.7';
const upper=new Set(['head','leftArm','rightArm','leftElbow','rightElbow','leftHand','rightHand']);
const props = ['position', 'rotation', 'scale'];

export function snapshotPose(actor) {
  const states = Object.values(actor.joints).map(node => ({
    node, position: node.position.clone(), rotation: node.rotation.clone(), scale: node.scale.clone()
  }));
  return () => {
    for (const {node, position, rotation, scale} of states) {
      node.position.copy(position); node.rotation.copy(rotation); node.scale.copy(scale);
    }
  };
}

export function compileTracks(tracks=[], objects, actor, duration, supporting = new Map()) {
  if (!Array.isArray(tracks) || tracks.length > 800 || tracks.filter(t=>t?.mode!=='additive').length>200) throw Error('Invalid tracks');
  const nodes = new Map();
  objects.traverse(n => {
    if (n.name) {
      if (nodes.has(n.name)) throw Error('Duplicate object ID: '+n.name);
      nodes.set(n.name,n);
    }
  });
  const jointOwners=new Map();
  for(const [id,a] of [['hafiz',actor],...supporting])for(const [k,v] of Object.entries(a.joints)){
   const name=id+'.'+k;nodes.set(name,v);if(upper.has(k))jointOwners.set(name,id);
  }
  const used = new Set(),windows=new Map();
  const compiled=tracks.map(track => {
    if (!track || typeof track !== 'object') throw Error('Invalid track');
    const {target, property, easing, keys, mode} = track;
    const additive=mode==='additive';
    if(mode!==undefined&&!additive&&mode!=='absolute')throw Error('Invalid track mode');
    const node = nodes.get(target), key = target+':'+property;
    if (!node || !props.includes(property) || (!additive&&used.has(key))) throw Error('Invalid track '+key);
    if(!additive)used.add(key);
    if (!Array.isArray(keys) || !keys.length || keys.length > 1000) throw Error('Invalid keys '+key);
    let last = -1;
    for (const k of keys) {
      if (!k || !Number.isFinite(k.time) || k.time<=last || k.time<0 || k.time>duration ||
          !Array.isArray(k.value) || k.value.length!==3 || k.value.some(v=>!Number.isFinite(v)||Math.abs(v)>1000) ||
          (property==='scale' && k.value.some(v=>v<=0))) throw Error('Invalid key '+key);
      last=k.time;
    }
    if(additive){
     if(!jointOwners.has(target)||property!=='rotation'||keys.length<3||keys[0].value.some(v=>v!==0)||keys.at(-1).value.some(v=>v!==0)||keys.some(k=>k.value.some(v=>Math.abs(v)>.75)))throw Error('Invalid additive track '+key);
     const start=keys[0].time,end=keys.at(-1).time,intervals=windows.get(key)??[];
     if(intervals.some(([a,b])=>start<b&&a<end))throw Error('Overlapping additive track '+key);
     intervals.push([start,end]);windows.set(key,intervals);
    }
    if(track.reachWindow!==undefined&&(track.reachWindow!==true||additive||!jointOwners.has(target)||!/(Arm|Elbow)$/.test(target)||property!=='rotation'||keys.length!==4))throw Error('Invalid reach window');
    return {node,target,property,keys,reachWindow:track.reachWindow,easing: additive?'smooth':easing,mode,actorId:jointOwners.get(target)};
  });
  for(const track of compiled)if(track.mode==='additive')track.overridden=used.has(track.target+':rotation');
  return compiled;
}

export function sampleTrack(track,t) {
  const {keys,easing} = track;
  if (t<=keys[0].time) return keys[0].value.slice();
  if (t>=keys.at(-1).time) return keys.at(-1).value.slice();
  let lo=0,hi=keys.length-1;
  while(hi-lo>1) {const mid=(lo+hi)>>1; if(keys[mid].time<=t) lo=mid; else hi=mid;}
  const a=keys[lo],b=keys[hi];
  let q=(t-a.time)/(b.time-a.time);
  if(easing==='smooth') q=q*q*(3-2*q);
  return a.value.map((v,i)=>v+(b.value[i]-v)*q);
}

export function applyTracks(tracks,t,blocked=()=>false) {
  for(const track of tracks)if(track.mode==='additive'&&!track.overridden&&!blocked(track.actorId,track.target)&&t>track.keys[0].time&&t<track.keys.at(-1).time){
   const [x,y,z]=sampleTrack(track,t),r=track.node.rotation;
   r.set(r.x+x,r.y+y,r.z+z);
  }
  for(const track of tracks)if(track.mode!=='additive'){
   if(!track.reachWindow){track.node[track.property].set(...sampleTrack(track,t));continue}
   const [a,b,c,d]=track.keys;
   if(t<=a.time||t>=d.time||blocked(track.actorId,track.target))continue;
   const q=Math.min(1,(t-a.time)/(b.time-a.time),(d.time-t)/(d.time-c.time));
   const w=q*q*(3-2*q),r=track.node.rotation;
   const target=sampleTrack(track,Math.max(b.time,Math.min(c.time,t)));
   r.set(r.x+(target[0]-r.x)*w,r.y+(target[1]-r.y)*w,r.z+(target[2]-r.z)*w);
  }
}

export function describeTracks(tracks,t) {
  const first=tracks[0];
  const count=tracks.reduce((n,track)=>n+track.keys.length,0);
  return tracks.length+' tracks · '+count+' keys · '+t.toFixed(2)+' s'+
    (first?' · '+first.target+'.'+first.property+' ['+sampleTrack(first,t).map(v=>v.toFixed(2)).join(', ')+']':'');
}
