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
import {planMotion,stridePose} from '../engine/locomotion.js';
const project=name=>JSON.parse(readFileSync('skills/hafiz-3d-director/examples/'+name+'-564.json'));
for(const name of ['parcel','bag','natural'])for(const action of ['walk','run']){
 test(name+' on curved '+action,()=>{
  const p=project(name==='natural'?'bag':name),clip=p.performance[0],att=p.attachments[0];
  clip.action=action;
  if(name==='natural'){
   delete clip.poseKeys;delete clip.poseEase;clip.pose={head:[0,.24,0]};
  }
  validateCast(p);validateActing(p);
  const row=planMotion(p).get(clip),a=hafizChibi('default'),reset=snapshotPose(a);
  const actors=new Map([['hafiz',a]]),owners=new Map([['hafiz',{owner:'stride',clip}]]);
  const node=new T.Group(),objects=new T.Group();
  node.name=att.object;objects.add(node);
  const binder=compileAttachments(p.attachments,objects,actors,p.duration);
  const j=a.joints,feet=()=>[...j.leftFoot.matrixWorld.elements,...j.rightFoot.matrixWorld.elements];
  function sample(t){
   reset();binder.reset();applyPerformance(actors,p.performance,t,p.duration,owners);
   stridePose(a,row,t);a.root.updateMatrixWorld(true);
   const before=feet(),arm=j.leftArm.quaternion.toArray();
   applyPoseTargets(actors,owners,t,p.attachments);binder.apply(t);a.root.updateMatrixWorld(true);
   assert.deepEqual(feet(),before);
   if(name==='natural')assert.deepEqual(j.leftArm.quaternion.toArray(),arm);
   for(const [joint,g] of [[j.rightHand,att.carry.grip],[j.leftHand,att.carry.secondGrip]]){
    if(!g)continue;
    const error=joint.getWorldPosition(new T.Vector3()).distanceTo(node.localToWorld(new T.Vector3(...g)));
    assert.ok(error<1e-6,t+' grip error '+error);
   }
   return node.matrixWorld.toArray();
  }
  const seek=sample(2.5);
  for(let i=0;i<=360;i++)sample(i/60);
  assert.deepEqual(sample(2.5),seek);
 });
}
test('Reject leg overrides, competing grips and implicit mid-scene drops',()=>{
 const p=project('parcel'),a=p.attachments[0];
 p.performance[0].poseKeys[0].pose.leftFoot=[0,0,0];
 assert.throws(()=>validateActing(p));
 p.attachments.push({...a,object:'bag',joint:'leftHand'});
 p.objects.push({...p.objects.at(-1),id:'bag'});
 assert.throws(()=>validateCast(p),/Overlapping hand/);
 p.attachments.pop();a.end=5;a.carry.keys.at(-1).time=5;
 assert.throws(()=>validateCast(p),/End carry/);
});
