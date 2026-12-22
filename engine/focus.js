import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export function validateFocus(shot,index){
 const c=shot.cinematic;
 if(!c)return;
 const invalid=()=>{throw Error('Pengaturan fokus tidak valid di adegan '+(index+1))};
 if(c.aperture!==undefined&&(!Number.isFinite(c.aperture)||c.aperture<0||c.aperture>2))invalid();
 const keys=c.focusKeys;
 if(keys===undefined)return;
 if(!Array.isArray(keys)||!keys.length||keys.length>500)invalid();
 let prev=-1;
 for(const k of keys){
  if(!Number.isFinite(k?.time)||k.time<0||k.time>shot.end-shot.start+1e-7||k.time<=prev||
     typeof k.subject!=='string'||!k.subject.trim())invalid();
  prev=k.time;
 }
}

// Camera-space depth matches the projection in the post-processing shader.
export function focusDepth(camera,shot,t,actors,objects,point){
 const c=shot.cinematic,keys=c?.focusKeys;
 const forward=camera.getWorldDirection(new T.Vector3());
 const depth=v=>v.sub(camera.position).dot(forward);
 const fallback=point?Math.max(0,depth(new T.Vector3(...point))):0;
 function resolve(id){
  if(typeof id!=='string')return fallback;
  const prop=id.startsWith('object:');
  const node=prop?objects.getObjectByName(id.slice(7)):actors.get(id)?.joints.head;
  if(!node)return fallback;
  for(let n=node;n;n=n.parent)if(!n.visible)return fallback;
  node.updateWorldMatrix(true,prop);
  const v=new T.Vector3();
  if(prop){
   const box=new T.Box3().setFromObject(node);
   if(box.isEmpty())return fallback;
   box.getCenter(v);
  }else node.getWorldPosition(v);
  const d=depth(v);
  return d>camera.near?d:fallback;
 }
 if(!keys)return resolve(c?.subject);
 const time=t-shot.start;
 let i=0;
 while(i<keys.length&&keys[i].time<time)i++;
 if(!i||i===keys.length)return resolve(keys[i?i-1:0].subject);
 const a=keys[i-1],b=keys[i],u=(time-a.time)/(b.time-a.time);
 const from=resolve(a.subject);
 if(a.subject===b.subject)return from;
 const to=resolve(b.subject);
 if(!from||!to)return fallback;
 // Interpolate optical power for an even change in defocus, including reverse seeking.
 return 1/T.MathUtils.lerp(1/from,1/to,u*u*(3-2*u));
}
