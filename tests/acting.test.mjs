import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import '../tools/dom-stub.mjs';
import {act,validateActing} from '../engine/acting.js';
import {validateDirection,orbitAt} from '../engine/opening.js';
import {snapshotPose} from '../engine/animation-engine.js';
import {applyPerformance} from '../engine/performance.js';
import {applyPoseFrame} from '../engine/motion-pipeline.js';
import {planMotion,stridePose} from '../engine/locomotion.js';
import {readFileSync} from 'node:fs';
register('./three-cdn-loader.mjs',import.meta.url);
const {hafizChibi}=await import('../engine/hafiz-chibi.js');
const {registry}=await import('../engine/registry.js');
const p=JSON.parse(readFileSync(new URL('../diagnostics/acting-542/project.json',import.meta.url)));
const clips=p.performance,motionPlan=planMotion(p);
function setup(style){
 const a=hafizChibi('default',style),actors=new Map([['hafiz',a]]),reset=snapshotPose(a);
 return (t,mode='on')=>{
  reset();a.pose(t,'idle','neutral');
  const owners=applyPoseFrame({actors,clips,motionPlan,t,duration:12,applyPerformance,stridePose,secondary:(_,a,i)=>a.secondary(t,i.action)});
  const info=owners.get('hafiz');
  if(mode==='zero')info.clip={...info.clip,intensity:0};
  if(mode!=='off')act(actors,owners,t,mode==='held'?[{actor:'hafiz',start:0,end:12}]:[]);
  a.root.updateMatrixWorld(true);
  const matrices=keys=>keys.flatMap(k=>a.joints[k].matrixWorld.toArray());
  return {base:matrices(['root','pelvis','leftFoot','rightFoot']),upper:matrices(['spine','head','leftHand','rightHand'])};
 };
}
test('Acting preserves planted feet and root on all registered rigs',()=>{
 for(const style of registry){
  const frame=setup(style);
  for(let i=0;i<144;i++){
   const t=i/12,active=frame(t),original=frame(t,'off');
   assert.deepEqual(active.base,original.base);
   assert.ok(active.upper.every(Number.isFinite));
  }
 }
});
test('Gesture changes, seek parity, zero intensity, protected attachments',()=>{
 const sample=setup(null);
 for(const t of [.32,2.1,3.74,4.9,6.42,8.2,9.4,11.2]){
  const normal=sample(t,'off'),changed=sample(t);
  assert.notDeepEqual(normal.upper,changed.upper);
  assert.deepEqual(normal,sample(t,'zero'));assert.deepEqual(normal,sample(t,'held'));
  sample(11.73);assert.deepEqual(sample(t),changed);
 }
});
test('Orbit radius, end pose and invalid input',()=>{
 validateDirection(p);validateActing(p);
 const s=p.shots[1],pos=[1,0,2];
 for(let i=0;i<=60;i++){
  const {eye,target}=orbitAt(s,3+i/10,pos);
  assert.ok(Math.abs(Math.hypot(eye[0]-1,eye[2]-2)-6.8)<1e-8);
  assert.deepEqual(target,[1,1.55,2]);
 }
 assert.ok(orbitAt(s,6,pos).eye[2]<0);
 assert.throws(()=>validateActing({performance:[{intensity:1.1}]}));
 assert.throws(()=>validateDirection({shots:[{opening:['bad']}]}));
 assert.throws(()=>validateDirection({shots:[{...s,orbit:{...s.orbit,radius:0}}]}));
});
