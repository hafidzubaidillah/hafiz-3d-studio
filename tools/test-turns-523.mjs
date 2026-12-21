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
// Check both directions including velocity and contact across the two joins.
for(const sign of [-1,1]){
 const A=[0,0,-3],B=[0,0,-1],C=[sign,0,0],D=[3*sign,0,0];
 const performance=[[A,B],[B,C,[0,0,0]],[C,D]].map(([position,to,curve],i)=>({
  position,to,curve,actor:'hafiz',action:'walk',locomotion:'grounded',start:2*i,end:2*i+2
 }));
 const rows=[...planMotion({universe:'hafiz-v1',motionRig:'articulated',performance}).values()];
 const a=hafizChibi('default',null),reset=snapshotPose(a);
 function sample(t){
  const r=rows[Math.min(2,Math.floor(t/2))];
  reset();
  const feet=stridePose(a,r,t);
  a.root.updateMatrixWorld(true);
  return {p:a.root.position.clone(),angle:a.root.rotation.y,feet:['left','right'].map((s,i)=>({
   planted:feet[i].planted,p:a.joints[s+'Foot'].getWorldPosition(new T.Vector3())
  }))};
 }
 for(const t of [2,4]){
  const h=1e-5,b=sample(t).p;
  const v=b.clone().sub(sample(t-h).p).divideScalar(h);
  assert(v.length()>.5&&v.distanceTo(sample(t+h).p.sub(b).divideScalar(h))<.005);
 }
 let prev=sample(0);
 for(let i=1;i<=360;i++){
  const now=sample(i/60);
  assert(sign*(now.angle-prev.angle)>=-1e-8&&Math.abs(now.angle-prev.angle)<.03);
  now.feet.forEach((f,k)=>{
   if(f.planted&&prev.feet[k].planted)assert(f.p.distanceTo(prev.feet[k].p)<1e-6);
  });
  prev=now;
 }
 assert(Math.abs(sample(3).angle-sign*Math.PI/4)<1e-6);
 assert(Math.abs(prev.angle-sign*Math.PI/2)<1e-6);
 assert(prev.p.distanceTo(new T.Vector3(...D))<1e-6);
 assert(sample(3).p.distanceTo(new T.Vector3(sign*.25,0,-.25))<1e-6);
}
console.log('Both 90 degree turns passed');
