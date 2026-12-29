import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import '../tools/dom-stub.mjs';
import {validateCast,compileAttachments} from '../engine/cast.js';
import {applyPerformance} from '../engine/performance.js';
import {applyPoseTargets,validateActing} from '../engine/acting.js';
import {snapshotPose} from '../engine/animation-engine.js';
register('./three-cdn-loader.mjs',import.meta.url);
const {hafizChibi}=await import('../engine/hafiz-chibi.js');
const project=()=>JSON.parse(readFileSync('skills/hafiz-3d-director/examples/body-562.json'));
function fixture(p){
 validateActing(p);
 const a=hafizChibi('default'),reset=snapshotPose(a),actors=new Map([['hafiz',a]]);
 const clip=p.performance[0],owners=new Map([['hafiz',{owner:'performance',clip}]]);
 const node=new T.Group(),objects=new T.Group();
 node.name='balok';node.position.set(...(p.objects.find(o=>o.id===node.name)?.position??[0,0,0]));objects.add(node);
 const binder=compileAttachments(p.attachments,objects,actors,p.duration);
 return t=>{
  reset();binder.reset();
  applyPerformance(actors,p.performance,t,p.duration,owners);
  applyPoseTargets(actors,owners,t,p.attachments);
  binder.apply(t);
  a.root.updateMatrixWorld(true);
  const world=name=>a.joints[name].getWorldPosition(new T.Vector3());
  return {prop:node.position.clone(),wrist:world('rightHand'),j:a.joints,world};
 };
}
test('Floor pickup locks both soles while the arm carries the block',()=>{
 const p=validateCast(project()),sample=fixture(p),a=p.attachments[0],grip=new T.Vector3(...a.carry.grip);
 const start=sample(0),before=start.world('head');
 let lowest=before.y;
 for(let i=0;i<=360;i++){
  const t=i/60,{j,world,wrist,prop}=sample(t);
  lowest=Math.min(lowest,world('head').y);
  for(const [side,x] of [['left',-.19],['right',.19]]){
   const foot=j[side+'Foot'];
   assert.ok(world(side+'Foot').distanceTo(new T.Vector3(x,.145,0))<1e-6,'ankle at '+t+' '+world(side+'Foot').toArray()+' hip '+j.pelvis.position.toArray()+' root '+j.root.position.toArray());
   assert.ok(foot.getWorldQuaternion(new T.Quaternion()).angleTo(new T.Quaternion())<1e-6);
  }
  if(t>=a.start+a.carry.pick&&t<=a.start+a.carry.keys.at(-1).time)
   assert.ok(wrist.distanceTo(prop.add(grip))<1e-6);
 }
 assert.ok(before.y-lowest>.55);
 const pos=sample(1.93).world('head');sample(5.9);
 assert.deepEqual(sample(1.93).world('head'),pos);
});
const lift=()=>JSON.parse(readFileSync('skills/hafiz-3d-director/examples/lift-562.json'));
test('Single-leg support remains fixed through a manual knee lift',()=>{
 const sample=fixture(lift());let peak=0;
 for(let i=0;i<=240;i++){
  const {world,j}=sample(i/60);
  assert.ok(world('leftFoot').distanceTo(new T.Vector3(-.19,.145,0))<1e-6);
  peak=Math.max(peak,world('rightFoot').y);
  assert.ok(j.rightKnee.rotation.x>=0&&j.rightKnee.rotation.x<=1.65);
 }
 assert.ok(peak>.36);
});
test('Limits reject illegal bend, mismatched support and legacy mode changes',()=>{
 const p=lift(),clip=p.performance[0];
 for(const change of [{bodyMode:'planted'},{bodyMode:undefined},{supportFoot:'right'},{supportFoot:'both'},{yawEnd:1}]){
  assert.throws(()=>validateActing({performance:[{...clip,...change}]}));
 }
 for(const pose of [{rightKnee:[-.5,0,0]},{rightKnee:[1,.5,0]},{neck:[0,0,.9]},{hipOffset:[.4,0,0]},{leftShoulder:[.4,0,0]},{leftLeg:[1,0,0]}]){
  const c={...clip,poseKeys:undefined,poseEase:undefined,pose};
  assert.throws(()=>validateActing({performance:[c]}));
 }
});
test('Manual pose can drive both legs and shift the shoulders independently',()=>{
 const p=lift(),c=p.performance[0];
 delete c.supportFoot;delete c.poseKeys;delete c.poseEase;
 c.pose={leftShoulder:[0,.06,.08],neck:[.1,0,0],leftLeg:[-.54,0,0],rightLeg:[-.4,0,0],leftKnee:[.8,0,0],rightKnee:[.6,0,0],rightFoot:[-.2,0,0]};
 const {j}=fixture(p)(1);
 assert.equal(j.leftKnee.rotation.x,.8);
 assert.equal(j.rightFoot.rotation.x,-.2);
 assert.ok(Math.abs(j.leftArm.position.y-j.rightArm.position.y-.06)<1e-6);
 assert.ok(j.head.position.z>0);
});
