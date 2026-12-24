import test from 'node:test';
import assert from 'node:assert/strict';
import {applyPoseFrame,poseOwner,resolvePoseOwners,POSE_OWNER} from '../engine/motion-pipeline.js';

const clip=(action,start,end,extra={})=>({actor:'hafiz',action,start,end,position:[0,0,0],...extra});
const ground=clip('walk',0,1,{locomotion:'grounded'});
const pivot=clip('idle',1,2,{locomotion:'pivot'});
const dance=clip('dance',2,3,{bpm:120});
const talk=clip('talk',3,4,{yaw:0});

test('pose owners are explicit for stride, pivot, dance, procedural and shot',()=>{
 const plan=new Map([[ground,{c:ground}],[pivot,{c:pivot}]]);
 assert.equal(poseOwner(ground,plan),POSE_OWNER.STRIDE);
 assert.equal(poseOwner(pivot,plan),POSE_OWNER.PIVOT);
 assert.equal(poseOwner(dance,plan),POSE_OWNER.DANCE);
 assert.equal(poseOwner(talk,plan),POSE_OWNER.PROCEDURAL);
 assert.equal(poseOwner(null,plan),POSE_OWNER.SHOT);
});

test('ownership resolution keeps strict secondary action and inclusive final-frame pose',()=>{
 const clips=[ground,dance],plan=new Map([[ground,{c:ground}]]),actors=new Map([['hafiz',{}]]);
 const duration=3;
 const last=resolvePoseOwners(actors,clips,plan,duration,duration,()=> 'wave').get('hafiz');
 assert.equal(last.clip,dance);
 assert.equal(last.owner,POSE_OWNER.DANCE);
 assert.equal(last.action,'wave');
 const active=resolvePoseOwners(actors,clips,plan,.5,duration,()=> 'wave').get('hafiz');
 assert.equal(active.action,'walk');
});

test('frame composition runs one authoritative solver and secondary only for fallback owners',()=>{
 const a={root:{}},actors=new Map([['hafiz',a]]),clips=[ground,pivot,dance,talk],plan=new Map([[ground,{c:ground}],[pivot,{c:pivot}]]);
 const calls=[];
 const run=t=>{
  calls.length=0;
  applyPoseFrame({
   actors,clips,motionPlan:plan,t,duration:5,fallbackAction:()=> 'wave',
   applyPerformance:(actors,clips,t,duration,owners)=>{calls.push('performance:'+owners.get('hafiz').owner)},
   secondary:(id,actor,info)=>{calls.push('secondary:'+info.action)},
   stridePose:(actor,row,t)=>{calls.push('stride')},
   dancePose:(actor,clip,t)=>{calls.push('dance')}
  });
  return [...calls];
 };
 assert.deepEqual(run(.5),['performance:stride','stride']);
 assert.deepEqual(run(1.5),['performance:pivot','stride']);
 assert.deepEqual(run(2.5),['performance:dance','dance']);
 assert.deepEqual(run(3.5),['performance:procedural','secondary:talk']);
 assert.deepEqual(run(4.5),['performance:shot','secondary:wave']);
});
