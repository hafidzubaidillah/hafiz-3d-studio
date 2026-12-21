export const ENGINE_VERSION = '4.7.5';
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
  if (!Array.isArray(tracks) || tracks.length > 200) throw Error('Invalid tracks');
  const nodes = new Map();
  objects.traverse(n => {
    if (n.name) {
      if (nodes.has(n.name)) throw Error('Duplicate object ID: '+n.name);
      nodes.set(n.name,n);
    }
  });
  for (const [k,v] of Object.entries(actor.joints)) nodes.set('hafiz.'+k,v);
  for (const [id, other] of supporting) for(const [k,v] of Object.entries(other.joints)) nodes.set(id+'.'+k,v);
  const used = new Set();
  return tracks.map(track => {
    if (!track || typeof track !== 'object') throw Error('Invalid track');
    const {target, property, easing, keys} = track;
    const node = nodes.get(target), key = target+':'+property;
    if (!node || !props.includes(property) || used.has(key)) throw Error('Invalid track '+key);
    used.add(key);
    if (!Array.isArray(keys) || !keys.length || keys.length > 1000) throw Error('Invalid keys '+key);
    let last = -1;
    for (const k of keys) {
      if (!k || !Number.isFinite(k.time) || k.time<=last || k.time<0 || k.time>duration ||
          !Array.isArray(k.value) || k.value.length!==3 || k.value.some(v=>!Number.isFinite(v)||Math.abs(v)>1000) ||
          (property==='scale' && k.value.some(v=>v<=0))) throw Error('Invalid key '+key);
      last=k.time;
    }
    return {node,target,property,keys,easing};
  });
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

export function applyTracks(tracks,t) {
  for(const track of tracks) track.node[track.property].set(...sampleTrack(track,t));
}

export function describeTracks(tracks,t) {
  const first=tracks[0];
  const count=tracks.reduce((n,track)=>n+track.keys.length,0);
  return tracks.length+' tracks · '+count+' keys · '+t.toFixed(2)+' s'+
    (first?' · '+first.target+'.'+first.property+' ['+sampleTrack(first,t).map(v=>v.toFixed(2)).join(', ')+']':'');
}
