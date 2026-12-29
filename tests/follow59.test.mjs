import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import * as T from 'three';
import '../tools/dom-stub.mjs';
import {applyRig,validateDirection} from '../engine/opening.js';
import {planMotion,stridePose} from '../engine/locomotion.js';
register('./three-cdn-loader.mjs',import.meta.url);
const {hafizChibi}=await import('../engine/hafiz-chibi.js');
const rig={mode:'follow',actor:'hafiz',eye:[0,2,5],arrive:{at:2,duration:2,angle:150}};
const validate=r=>validateDirection({shots:[{start:0,end:5,rig:r}]});
test('follow rotates with actor and settles smoothly independent of playback order',()=>{
 const root=new T.Group(), actors=new Map([['hafiz',{root}]]),cam=new T.PerspectiveCamera();
 root.position.set(1,0,3);
 const sample=t=>{applyRig(rig,cam,actors,new Map(),t);return cam.position.clone()};
 assert.deepEqual(sample(0).toArray(),[1,2,-2]);
 root.rotation.y=Math.PI/2;
 assert.ok(sample(1).distanceTo(new T.Vector3(-4,2,3))<1e-8);
 const mid=sample(3);
 assert.ok(sample(2).distanceTo(sample(2.001))<1e-7);
 assert.ok(sample(4).distanceTo(sample(3.999))<1e-7);
 assert.ok(sample(5).x>5);
 assert.deepEqual(mid,sample(3));
 validate(rig);
 for(const change of [{mode:'track'},{eye:[0,1,0]},{arrive:null},{arrive:{at:2,duration:4,angle:1}},{arrive:{at:2,duration:2,angle:200}}])
  assert.throws(()=>validate({...rig,...change}),/rig/);
});
test('reverse walk plants feet and keeps the face opposite travel',()=>{
 const clip={actor:'hafiz',action:'walk',locomotion:'grounded',gait:'natural',start:0,end:2,position:[0,0,0],to:[0,0,-1.4],backward:true};
 const plan=c=>planMotion({motionRig:'articulated',universe:'hafiz-v1',performance:[c]}).get(c);
 const r=plan(clip),a=hafizChibi('default'),old=[];
 let samples=0;
 for(let i=0;i<=120;i++){
  const feet=stridePose(a,r,i/60);
  a.root.updateMatrixWorld(true);
  assert.ok(Math.abs(Math.cos(a.joints.root.rotation.y)-1)<1e-8);
  for(const [k,side] of ['left','right'].entries()){
   const p=a.joints[side+'Foot'].getWorldPosition(new T.Vector3());
   if(old[k]&&feet[k].planted){assert.ok(p.distanceTo(old[k])<1e-5);samples++}
   old[k]=feet[k].planted?p:null;
  }
 }
 assert.ok(samples>90);
 assert.ok(Math.abs(a.joints.root.position.z+1.4)<1e-6);
 assert.throws(()=>plan({...clip,action:'run'}),/Backward/);
});
test('walk into a retreat stops at contact without a pivot or extra idle',()=>{
 const c={actor:'hafiz',action:'walk',locomotion:'grounded',gait:'natural',start:0,end:2,position:[0,0,0],to:[0,0,2]};
 const b={...c,start:2,end:4,position:c.to,to:c.position,backward:true};
 const p={motionRig:'articulated',universe:'hafiz-v1',performance:[c,b]};
 const plans=planMotion(p),a=hafizChibi('default');
 for(const clip of [c,b]){
  const row=plans.get(clip);
  assert.ok(!row.entryTurn&&!row.exitTurn);
  stridePose(a,row,2);
  assert.equal(a.joints.root.position.z,2);
  assert.ok(Math.cos(a.joints.root.rotation.y)>.99999);
 }
 assert.throws(()=>planMotion({...p,performance:[c,{...b,to:[1,0,2]}]}),/heading/);
});
