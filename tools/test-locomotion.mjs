import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from 'three';
async function load(file){
 const code=(await readFile('engine/'+file+'.js','utf8')).replace('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',import.meta.resolve('three'));
 return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
}
const {hafizChibi}=await load('hafiz-chibi'),{registry}=await load('registry');
const {planMotion,stridePose,distanceAt}=await load('locomotion');
const {snapshotPose}=await load('animation-engine');
const p=JSON.parse(await readFile('skills/hafiz-3d-director/examples/stride.json','utf8'));
const plans=planMotion(p);
assert.equal(plans.size,3);
for(const change of [{yaw:1},{to:[0,2,1]},{gesture:'jump'},{end:.01},{action:'talk'}]){
 assert.throws(()=>planMotion({...p,performance:[{...p.performance[0],...change}]}));
}
let count=0,drift=0,maxDelta=0;
for(const [idx,style] of registry.entries()){
 const a=hafizChibi('default',idx?style:null),reset=snapshotPose(a),old=[null,null];
 for(const [c,r] of plans){
  if(r.prev){
   const h=1e-6,v=(distanceAt(r,c.start+h)-r.start)/h;
   assert(v>.1&&Math.abs(v-(r.start-distanceAt(r.prev,c.start-h))/h)<1e-4);
  }
  for(let f=0;f<=Math.round(r.dt*60);f++){
   reset();
   const t=c.start+f/60,feet=stridePose(a,r,t);
   a.root.updateMatrixWorld(true);
   for(const [i,k] of ['left','right'].entries()){
    const foot=a.joints[k+'Foot'],pos=foot.getWorldPosition(new T.Vector3());
    if(old[i]){
     const delta=pos.distanceTo(old[i].pos);
     maxDelta=Math.max(maxDelta,delta);
     if(old[i].planted&&feet[i].planted){drift=Math.max(drift,delta);count++}
    }
    if(feet[i].planted){
     assert(Math.abs(pos.y-.145*a.root.scale.x)<1e-6);
     assert(foot.getWorldQuaternion(new T.Quaternion()).angleTo(a.root.quaternion)<1e-6);
    }
    old[i]={pos,planted:feet[i].planted};
   }
  }
 }
}
console.log({count,drift,maxDelta});assert(drift<1e-6&&maxDelta<.25);
