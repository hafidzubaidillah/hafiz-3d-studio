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
const {applyPerformance}=await load('performance');
let drift=0,maxAngle=0,trials=0;
for(const [idx,style] of registry.entries()){
 const a=hafizChibi('default',idx?style:null),reset=snapshotPose(a),actors=new Map([['hafiz',a]]);
 for(const deg of [45,-45,90,-90,180,-180]){
  const theta=deg*Math.PI/180;
  const clips=[[-3,-2,0,1,0],[-2,0,1,3,0],[0,2,3,5,theta]].map(([z,to,start,end,angle],i)=>({
   actor:'hafiz',action:i===1?'run':'walk',position:[0,0,z],to:[to*Math.sin(angle),0,to*Math.cos(angle)],start,end,locomotion:'grounded'
  }));
  const p={universe:'hafiz-v1',motionRig:'articulated',performance:clips};
  const plans=planMotion(p),r=plans.get(clips[1]);
  assert(r.exitTurn&&r.exitTurn===plans.get(clips[2]).entryTurn);
  assert(!planMotion({...p,motionTransitions:'off'}).get(clips[1]).exitTurn);
  function sample(t){
   reset();const c=clips.find(c=>t<c.end)??clips.at(-1);
   applyPerformance(actors,clips,t,5);a.secondary(t,c.action);
   const feet=stridePose(a,plans.get(c),t);
   a.root.updateMatrixWorld(true);
   return {yaw:a.root.rotation.y,p:a.root.position.clone(),feet:feet.map((f,i)=>({planted:f.planted,pos:a.joints[i?'rightFoot':'leftFoot'].getWorldPosition(new T.Vector3())}))};
  }
  let old=sample(0);
  for(let i=1;i<=300;i++){
   const pose=sample(i/60);
   maxAngle=Math.max(maxAngle,Math.abs(pose.yaw-old.yaw));
   pose.feet.forEach((f,n)=>{if(f.planted&&old.feet[n].planted)drift=Math.max(drift,f.pos.distanceTo(old.feet[n].pos))});
   old=pose;
  }
  assert(old.p.distanceTo(new T.Vector3(...clips[2].to))<1e-6);
  assert(Math.abs(old.yaw-theta)<1e-6);
  assert(sample(3).p.length()<1e-6);
  const first=sample(2.9);sample(4);assert.deepEqual(sample(2.9),first);
  trials++;
 }
}
console.log({trials,drift,maxAngle});assert(drift<1e-6&&maxAngle<.08);
