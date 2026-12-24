import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from 'three';

async function load(file){
 const code=(await readFile('engine/'+file+'.js','utf8')).replace('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',import.meta.resolve('three'));
 return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
}
const {hafizChibi}=await load('hafiz-chibi'),{registry}=await load('registry');
const {planMotion,stridePose}=await load('locomotion');
const {dancePose}=await load('dance');
const {snapshotPose,compileTracks,applyTracks}=await load('animation-engine');
const {applyPerformance,poseAt,personalityMotion}=await load('performance');
const {applyPoseFrame,resolvePoseOwners,poseOwner,POSE_OWNER}=await load('motion-pipeline');
const {compileAttachments}=await load('cast');

const ground={actor:'hafiz',action:'walk',position:[0,0,0],to:[2,0,0],start:0,end:2,locomotion:'grounded',expression:'happy'};
const pivot={actor:'hafiz',action:'idle',position:[2,0,0],yaw:0,yawEnd:Math.PI/2,start:2,end:3,locomotion:'pivot'};
const dance={actor:'hafiz',action:'dance',position:[2,0,0],style:'step',bpm:120,start:3,end:5,expression:'happy'};
const procedural={actor:'hafiz',action:'talk',position:[2,0,0],yaw:.4,yawEnd:.8,start:5,end:7,expression:'happy'};
const legacy={actor:'hafiz',action:'walk',position:[0,0,0],to:[1.5,0,1],start:7,end:9,expression:'neutral'};
const clips=[ground,pivot,dance,procedural,legacy];
const project={universe:'hafiz-v1',motionRig:'articulated',duration:10,performance:clips};
const plan=planMotion(project);
assert.equal(plan.size,2,'planned clips only cover grounded and pivot');

function closeArray(actual,expected,tolerance,label){
 assert.equal(actual.length,expected.length,label+' length');
 for(let i=0;i<actual.length;i++)assert(Math.abs(actual[i]-expected[i])<=tolerance,`${label}[${i}] ${actual[i]} != ${expected[i]}`);
}
function readJoints(actor){
 actor.root.updateMatrixWorld(true);
 const out={};
 for(const [name,node] of Object.entries(actor.joints)){
  out[name]={
   p:node.position.toArray(),
   q:node.quaternion.toArray(),
   s:node.scale.toArray(),
   wp:node.getWorldPosition(new T.Vector3()).toArray(),
   wq:node.getWorldQuaternion(new T.Quaternion()).toArray()
  };
 }
 return out;
}
function compareJoints(actual,expected,tolerance,label,skip=[]){
 for(const [name,a] of Object.entries(actual)){
  if(skip.includes(name))continue;
  const b=expected[name];
  assert.ok(b,`${label}: missing joint ${name}`);
  for(const key of ['p','q','s','wp','wq'])closeArray(a[key],b[key],tolerance,`${label}:${name}.${key}`);
 }
}
function fallback(id){return id==='hafiz'?'wave':undefined;}
function newFrame(actor,t,spy){
 return applyPoseFrame({
  actors:new Map([['hafiz',actor]]),clips,motionPlan:plan,t,duration:project.duration,fallbackAction:fallback,
  applyPerformance:(actors,c,tm,d,owners)=>{if(spy)spy.performance++;return applyPerformance(actors,c,tm,d,owners)},
  secondary:(id,a,info)=>{if(spy)spy.secondary.push([id,info.action]);a.secondary?.(t,info.action)},
  stridePose:(a,row,tm)=>{if(spy)spy.stride++;return stridePose(a,row,tm)},
  dancePose:(a,clip,tm)=>{if(spy)spy.dance++;return dancePose(a,clip,tm)}
 });
}
function oldFrame(actor,t){
 const actors=new Map([['hafiz',actor]]);
 applyPerformance(actors,clips,t,project.duration);
 const action=clips.find(k=>k.actor==='hafiz'&&k.start<=t&&t<k.end)?.action??'wave';
 actor.secondary?.(t,action);
 for(const clip of clips){
  if(plan.has(clip)&&t>=clip.start&&(t<clip.end||(t===project.duration&&clip.end===t)))stridePose(actor,plan.get(clip),t);
  if(clip.action==='dance'&&t>=clip.start&&(t<clip.end||(t===project.duration&&clip.end===t)))dancePose(actor,clip,t);
 }
}

// 1. Explicit ownership classification and fallback action.
{
 assert.equal(poseOwner(ground,plan),POSE_OWNER.STRIDE);
 assert.equal(poseOwner(pivot,plan),POSE_OWNER.PIVOT);
 assert.equal(poseOwner(dance,plan),POSE_OWNER.DANCE);
 assert.equal(poseOwner(procedural,plan),POSE_OWNER.PROCEDURAL);
 assert.equal(poseOwner(legacy,plan),POSE_OWNER.PROCEDURAL);
 assert.equal(poseOwner(null,plan),POSE_OWNER.SHOT);
 const a=hafizChibi(),actors=new Map([['hafiz',a]]);
 const expected=[
  [1,POSE_OWNER.STRIDE,'walk'],[2.5,POSE_OWNER.PIVOT,'idle'],[4,POSE_OWNER.DANCE,'dance'],
  [6,POSE_OWNER.PROCEDURAL,'talk'],[8,POSE_OWNER.PROCEDURAL,'walk'],[9.5,POSE_OWNER.SHOT,'wave']
 ];
 for(const [t,owner,action] of expected){
  const info=resolvePoseOwners(actors,clips,plan,t,project.duration,fallback).get('hafiz');
  assert.equal(info.owner,owner,`owner at ${t}`);
  assert.equal(info.action,action,`secondary fallback action at ${t}`);
 }
}

// 2. Non-owner performance writes never touch authoritative joints.
{
 const ownerMap=(clip,owner)=>new Map([['hafiz',{clip,owner,action:clip.action}]]);
 const a=hafizChibi(),reset=snapshotPose(a);
 for(const [clip,t,owner,skip] of [
  [ground,1,POSE_OWNER.STRIDE,['head','mouth']],
  [pivot,2.5,POSE_OWNER.PIVOT,['mouth']],
  [dance,4,POSE_OWNER.DANCE,['mouth']]
 ]){
  reset();
  let faces=[];
  a.face=(expr,level,tm)=>{faces.push(expr)};
  const before=readJoints(a);
  applyPerformance(new Map([['hafiz',a]]),[clip],t,project.duration,ownerMap(clip,owner));
  const after=readJoints(a);
  compareJoints(after,before,0,`${owner} non-owner writes`,skip);
  assert.deepEqual(faces,[clip.expression??'neutral'],`${owner} expression preserved`);
  if(owner===POSE_OWNER.STRIDE)assert.ok(Math.abs(a.joints.head.rotation.x)+Math.abs(a.joints.head.rotation.y)+Math.abs(a.joints.head.rotation.z)>1e-6,'stride keeps additive head layer');
 }
 // Procedural legacy clip still writes its pose and runs planted gait.
 const legacyActor=hafizChibi(),legacyReset=snapshotPose(legacyActor);
 legacyReset();
 let faces=[];
 legacyActor.face=expr=>{faces.push(expr)};
 applyPerformance(new Map([['hafiz',legacyActor]]),[legacy],8,project.duration,new Map([['hafiz',{clip:legacy,owner:POSE_OWNER.PROCEDURAL,action:legacy.action}]]));
 assert.ok(legacyActor.root.position.length()>.1,'legacy walk still writes root position');
 assert.ok(Math.abs(legacyActor.joints.leftLeg.rotation.x)+Math.abs(legacyActor.joints.rightLeg.rotation.x)>1e-6,'legacy planted gait still writes legs');
 assert.deepEqual(faces,['neutral']);
}

// 3. Pipeline routes each frame to exactly one authoritative writer.
{
 const a=hafizChibi(),reset=snapshotPose(a);
 for(const [t,expected] of [
  [1,{performance:1,secondary:[],stride:1,dance:0}],
  [2.5,{performance:1,secondary:[],stride:1,dance:0}],
  [4,{performance:1,secondary:[],stride:0,dance:1}],
  [6,{performance:1,secondary:[['hafiz','talk']],stride:0,dance:0}],
  [9.5,{performance:1,secondary:[['hafiz','wave']],stride:0,dance:0}]
 ]){
  reset();
  const spy={performance:0,secondary:[],stride:0,dance:0};
  newFrame(a,t,spy);
  assert.deepEqual(spy,expected,`writer routing at ${t}`);
 }
}

// 4. Final transforms: solver-owned joints match their authoritative solver,
// and the new ordering matches the previous frame pipeline for every roster character.
{
 const samples=[0,.4,1.2,2,2.5,3,4,5,6,7,8,9,10];
 for(const [index,style] of registry.entries()){
  const a=hafizChibi('default',index?style:null),reset=snapshotPose(a);
  for(const t of samples){
   reset();oldFrame(a,t);const oldPose=readJoints(a);
   reset();newFrame(a,t);const newPose=readJoints(a);
   compareJoints(newPose,oldPose,1e-10,`${style.id} old/new at ${t}`);
  }
  // Grounded stride owns every non-head joint; the head keeps its additive personality layer.
  reset();stridePose(a,plan.get(ground),1);const stridePoseOnly=readJoints(a);
  reset();newFrame(a,1);const groundedFinal=readJoints(a);
  compareJoints(groundedFinal,stridePoseOnly,1e-12,`${style.id} grounded solver`,['head','mouth']);
  // Pivot and dance own their full pose.
  reset();stridePose(a,plan.get(pivot),2.5);const pivotOnly=readJoints(a);
  reset();newFrame(a,2.5);const pivotFinal=readJoints(a);
  compareJoints(pivotFinal,pivotOnly,1e-12,`${style.id} pivot solver`,['mouth']);
  reset();dancePose(a,dance,4);const danceOnly=readJoints(a);
  reset();newFrame(a,4);const danceFinal=readJoints(a);
  compareJoints(danceFinal,danceOnly,1e-12,`${style.id} dance solver`,['mouth']);
 }
}

// 5. Studio frames reset pose before each evaluation; sequential playback and
// random seeks produce identical final joint transforms.
{
 const frames=120;
 for(const [index,style] of registry.entries()){
  const a=hafizChibi('default',index?style:null),reset=snapshotPose(a);
  const sequential=new Array(frames+1);
  for(let i=0;i<=frames;i++){
   const t=project.duration*i/frames;
   reset();newFrame(a,t);sequential[i]=readJoints(a);
  }
  const order=[...Array(frames+1).keys()].sort((x,y)=>((x*73)%151)-((y*73)%151));
  for(const i of order){
   const t=project.duration*i/frames;
   reset();newFrame(a,t);
   compareJoints(readJoints(a),sequential[i],1e-12,`${style.id} seek ${i}`);
  }
 }
}

// 6. Authored tracks stay above pose solvers and attachments stay above tracks.
{
 const a=hafizChibi(),reset=snapshotPose(a);
 const dynamic=new T.Group(),parcel=new T.Object3D();parcel.name='parcel';dynamic.add(parcel);
 const tracks=compileTracks([
  {target:'hafiz.leftArm',property:'rotation',keys:[{time:0,value:[.1,.2,.3]},{time:10,value:[.5,.6,.7]}]},
  {target:'parcel',property:'position',keys:[{time:0,value:[5,0,0]},{time:10,value:[6,0,0]}]}
 ],dynamic,a,project.duration,new Map());
 const attachments=compileAttachments([
  {object:'parcel',start:5,end:7,actor:'hafiz',joint:'rightHand',offset:[0,0,0]}
 ],dynamic,new Map([['hafiz',a]]),project.duration);
 function overlayFrame(t){
  reset();
  newFrame(a,t);
  attachments.reset();
  applyTracks(tracks,t);
  a.root.updateMatrixWorld(true);dynamic.updateMatrixWorld(true);
  const count=attachments.apply(t);
  return {count,arm:a.joints.leftArm.rotation.toArray().slice(0,3),hand:a.joints.rightHand.getWorldPosition(new T.Vector3()).toArray(),parcel:parcel.position.toArray(),track:parcel.position.clone()};
 }
 const attached=overlayFrame(6);
 closeArray(attached.arm,[.1+.4*.6,.2+.4*.6,.3+.4*.6],1e-12,'tracked arm at 6');
 assert.equal(attached.count,1,'attachment active at 6');
 closeArray(attached.parcel,attached.hand,1e-10,'attachment overrides object track at 6');
 const free=overlayFrame(8);
 closeArray(free.arm,[.1+.4*.8,.2+.4*.8,.3+.4*.8],1e-12,'tracked arm at 8');
 assert.equal(free.count,0,'attachment inactive at 8');
 closeArray(free.parcel,[5+1*.8,0,0],1e-12,'object track restored after attachment');
 const again=overlayFrame(6);
 assert.deepEqual(again.parcel,attached.parcel,'overlay random seek deterministic');
 assert.deepEqual(again.hand,attached.hand,'tracked attachment joint seek deterministic');
}

console.log({ownership:'stride/pivot/dance/procedural/shot',seekFrames:121,characters:registry.length,pipeline:'passed'});
