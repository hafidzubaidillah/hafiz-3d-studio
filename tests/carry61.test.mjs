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
const project=()=>JSON.parse(readFileSync('skills/hafiz-3d-director/examples/carry-561.json'));
function setup(p){
 const a=hafizChibi('default'),reset=snapshotPose(a),actors=new Map([['hafiz',a]]);
 const node=new T.Group(),objects=new T.Group();
 node.name='roti';node.position.set(...p.objects.find(o=>o.id===node.name).position);objects.add(node);
 const binder=compileAttachments(p.attachments,objects,actors,p.duration);
 const owners=new Map([['hafiz',{owner:'performance',clip:p.performance[0]}]]);
 return t=>{
  reset();binder.reset();
  applyPerformance(actors,p.performance,t,p.duration,owners);
  applyPoseTargets(actors,owners,t,p.attachments);
  binder.apply(t);
  const world=name=>a.joints[name].getWorldPosition(new T.Vector3());
  return {prop:node.position.clone(),wrist:world('rightHand'),other:world('leftHand'),elbow:world('rightElbow')};
 };
}
test('Wrist contact, release, clearance and random access on the real Hafiz rig',()=>{
 const p=validateCast(project()),sample=setup(p),a=p.attachments[0],c=a.carry;
 const start=sample(0),end=sample(6);
 assert.deepEqual(end.prop.toArray(),c.keys.at(-1).position);
 const target=new T.Vector3(...c.grip);
 let previous=null;
 for(let i=0;i<=360;i++){
  const t=i/60,clock=t-a.start,{prop,wrist}=sample(t);
  if(clock<c.pick)assert.deepEqual(prop,start.prop);
  if(clock>=c.pick&&clock<=c.keys.at(-1).time)
   assert.ok(wrist.distanceTo(prop.clone().add(target))<1e-6);
  if(clock>=c.keys.at(-1).time)assert.deepEqual(prop,end.prop);
  if(wrist.z>.205)assert.ok(wrist.y>1.126,'table clearance '+t+' '+wrist.toArray());
  if(Math.hypot(wrist.x-prop.x,wrist.z-prop.z)<.19)
   assert.ok(wrist.y-prop.y>.231,'bun clearance '+t+' '+wrist.toArray());
  if(previous)assert.ok(previous.distanceTo(wrist)<.09,'wrist jump '+t);
  previous=wrist;
 }
 const held=sample(2.35);sample(5.92);sample(.1);assert.deepEqual(sample(2.35),held);
});
test('Invalid grips, timing, tracks and duplicate hands are rejected',()=>{
 for(const change of [{pick:0},{pick:2},{grip:[0]},{keys:[]},{clearance:.9}]){
  const p=project();Object.assign(p.attachments[0].carry,change);
  assert.throws(()=>validateCast(p),/carry/);
 }
 const p=project();p.tracks=[{target:'roti',property:'position'}];
 assert.throws(()=>validateCast(p),/track/);
 p.tracks=[];p.objects.push({id:'other'});p.attachments.push({...p.attachments[0],object:'other'});
 assert.throws(()=>validateCast(p),/hand/);
});
test('A second pickup starts at the previous drop and supports a left hand',()=>{
 const p=project(),a=p.attachments[0];p.duration=12;
 const b=structuredClone(a);b.joint='leftHand';b.start+=6;b.end+=6;
 for(const k of b.carry.keys)k.position[0]*=-1;
 b.carry.keys.at(-1).position[0]=-.45;
 a.carry.keys.at(-1).position=[0,1.14,.34];
 p.attachments.unshift(b);
 const sample=setup(validateCast(p));
 assert.deepEqual(sample(7).prop.toArray(),[0,1.14,.34]);
 const actual=sample(8.5);
 assert.ok(actual.other.distanceTo(actual.prop.add(new T.Vector3(...b.carry.grip)))<1e-6);
 assert.deepEqual(sample(12).prop.toArray(),[-.45,1.085,.515]);
});
test('Independent head keys do not interrupt or restart a free arm',()=>{
 const p=project(),clip=p.performance[0],joints={head:new T.Group(),leftArm:new T.Group()};
 clip.poseKeys=[{time:0,pose:{leftArm:[0,0,0]}},{time:1,pose:{head:[.4,0,0]}},{time:2,pose:{leftArm:[1,0,0]}}];
 validateActing(p);
 const sample=t=>applyPoseTargets(new Map([['hafiz',{joints,root:new T.Group()}]]),new Map([['hafiz',{clip}]]),t);
 sample(1);
 assert.equal(joints.leftArm.rotation.x,.5);
 assert.equal(joints.head.rotation.x,.4);
 sample(4);assert.equal(joints.leftArm.rotation.x,1);
 sample(1);assert.equal(joints.leftArm.rotation.x,.5);
 clip.poseSparse=false;
 assert.throws(()=>validateActing(p),/pose key/);
});
test('Unreachable carry gives the prop name and frame time',()=>{
 const p=project();p.attachments[0].carry.keys[0].position=[10,10,10];
 assert.throws(()=>setup(p)(2.25),/out of reach: roti at 2.250/);
});
