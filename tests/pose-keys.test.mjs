import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3} from 'three';
import {readFileSync} from 'node:fs';
import {validateActing,applyPoseTargets} from '../engine/acting.js';
import {compileAttachments} from '../engine/cast.js';

const example=()=>JSON.parse(readFileSync(new URL('../skills/hafiz-3d-director/examples/phone-549.json',import.meta.url)));
test('reject ambiguous sequences, invalid joints, timing, transfer and travel',()=>{
 for(const edit of [
  c=>c.poseKeys=[],
  c=>c.poseKeys[1].time=0,
  c=>c.poseKeys.at(-1).time=5,
  c=>delete c.poseKeys[1].pose.head,
  c=>c.poseKeys[0].pose.head[0]=1,
  c=>c.poseKeys.forEach(k=>k.pose.root=[0,0,0]),
  c=>c.pose=c.poseKeys[0].pose,
  c=>c.action='walk',
  (c,p)=>p.attachments[0].to={actor:'nisa',joint:'leftHand'}
 ]){
  const p=example();edit(p.performance[0],p);assert.throws(()=>validateActing(p));
 }
});
test('held phone follows the specified anchor for 120 frames and reverse seeks',()=>{
 const p=example();validateActing(p);
 const clip=p.performance[0],root=new Group(),joints={},objects=new Group(),phone=new Group();
 phone.name='hp';objects.add(phone);
 for(const name of [...Object.keys(clip.poseKeys[0].pose),'rightHand'])joints[name]=new Group();
 root.add(joints.rightArm);joints.rightArm.add(joints.rightElbow);joints.rightElbow.add(joints.rightHand);
 joints.rightElbow.position.y=-.308;joints.rightHand.position.y=-.31;
 const actors=new Map([['hafiz',{root,joints}]]),owners=new Map([['hafiz',{owner:'procedural',action:'idle',clip}]]);
 const rig=compileAttachments(p.attachments,objects,actors,4);
 function sample(t){
  applyPoseTargets(actors,owners,t,p.attachments);
  rig.reset();assert.equal(rig.apply(t),1);
  const expected=joints.rightHand.localToWorld(new Vector3(...p.attachments[0].offset));
  assert.ok(expected.distanceTo(phone.position)<1e-8);
  return phone.position.clone();
 }
 const frames=Array.from({length:120},(_,i)=>sample(i/30));
 assert.ok(frames[25].z>.60);
 assert.ok(clip.poseKeys.every(k=>Math.abs(k.pose.leftArm[2])<.25));
 assert.ok(frames[25].y-frames[0].y>.4);
 for(let i=119;i>=0;i--)assert.ok(sample(i/30).distanceTo(frames[i])<1e-8);
 sample(.425);assert.ok(Math.abs(joints.head.rotation.x-.22)<1e-8);
 clip.lookAt='nisa';joints.head.rotation.x=.41;sample(1);assert.equal(joints.head.rotation.x,.41);
});
