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
const plan=c=>planMotion({motionRig:'articulated',universe:'hafiz-v1',performance:[c]}).get(c);
const clip={actor:'hafiz',action:'idle',locomotion:'pivot',start:0,end:2,position:[1,0,-2],yaw:0,yawEnd:Math.PI};
for(const patch of [{to:[2,0,0]},{end:.2},{yawEnd:4},{yaw:undefined},{action:'run'},{curve:[0,0,0]}])assert.throws(()=>plan({...clip,...patch}));
let drift=0,trials=0;
for(const [index,style] of registry.entries()){
 const a=hafizChibi('default',index?style:null),reset=snapshotPose(a);
 for(const degrees of [-180,-90,-45,45,90,180]){
  const c={...clip,yawEnd:degrees*Math.PI/180},r=plan(c);
  let old,steps=0;
  for(let frame=0;frame<=120;frame++){
   reset();
   const feet=stridePose(a,r,frame/60);
   a.root.updateMatrixWorld(true);
   assert(a.root.position.distanceTo(new T.Vector3(...c.position))<1e-8);
   assert(feet.some(f=>f.planted));
   if(frame===12)assert(a.root.rotation.y===0&&a.joints.head.rotation.y*degrees>0);
   old=feet.map((f,i)=>{
    const foot=a.joints[i?'rightFoot':'leftFoot'];
    const pos=foot.getWorldPosition(new T.Vector3()),q=foot.getWorldQuaternion(new T.Quaternion());
    if(f.planted){
     assert(Math.abs(pos.y-.145*a.root.scale.x)<1e-6);
     if(old?.[i].planted){
      drift=Math.max(drift,pos.distanceTo(old[i].pos));
      assert(q.angleTo(old[i].q)<1e-6);
     }
    }else if(old?.[i].planted)steps++;
    return {pos,q,planted:f.planted};
   });
  }
  assert.equal(steps,r.count);
  assert(Math.abs(a.root.rotation.y-c.yawEnd)<1e-7);
  trials++;
 }
}
assert(drift<1e-6);console.log({trials,drift});
