import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from 'three';
async function load(file){
 const code=(await readFile('engine/'+file+'.js','utf8')).replace('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',import.meta.resolve('three'));
 return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
}
const {hafizChibi}=await load('hafiz-chibi'),{registry}=await load('registry');
const {planMotion,stridePose}=await load('locomotion');
const {snapshotPose}=await load('animation-engine');

const deg=x=>x*180/Math.PI;
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const min=a=>Math.min(...a),max=a=>Math.max(...a);
const round=(x,n=4)=>+x.toFixed(n);
function corr(a,b){
 const ma=avg(a),mb=avg(b);let n=0,da=0,db=0;
 for(let i=0;i<a.length;i++){n+=(a[i]-ma)*(b[i]-mb);da+=(a[i]-ma)**2;db+=(b[i]-mb)**2}
 return n/Math.sqrt(da*db);
}
function sampleWalk(action){
 const clip={actor:'hafiz',action,start:0,end:2,position:[0,0,0],to:[0,0,2],locomotion:'grounded'};
 const project={universe:'hafiz-v1',motionRig:'articulated',duration:2,performance:[clip]};
 const row=planMotion(project).get(clip),actor=hafizChibi('default'),reset=snapshotPose(actor),frames=[];
 for(let f=0;f<=240;f++){
  const t=2*f/240;
  reset();
  const feet=stridePose(actor,row,t);
  actor.root.updateMatrixWorld(true);
  const joints=actor.joints,invRoot=actor.root.getWorldQuaternion(new T.Quaternion()).invert();
  const fd=feet.map((foot,i)=>{
   const node=joints[i?'rightFoot':'leftFoot'],p=node.getWorldPosition(new T.Vector3());
   const e=new T.Euler().setFromQuaternion(invRoot.clone().multiply(node.getWorldQuaternion(new T.Quaternion())),'YXZ');
   return {x:p.x,y:p.y,z:p.z,planted:foot.planted,h:foot.h,
    knee:deg(joints[i?'rightKnee':'leftKnee'].rotation.x),leg:deg(joints[i?'rightLeg':'leftLeg'].rotation.x),pitch:deg(e.x)};
  });
  frames.push({
   px:joints.pelvis.position.x,py:joints.pelvis.position.y,yaw:deg(joints.pelvis.rotation.y),
   armL:deg(joints.leftArm.rotation.x),armR:deg(joints.rightArm.rotation.x),
   elbowL:deg(joints.leftElbow.rotation.x),elbowR:deg(joints.rightElbow.rotation.x),feet:fd
  });
 }
 return {frames};
}

// 1. Walk-cycle quality: stance extension, swing clearance/flexion, heel/toe pitch,
// pelvis bob, and contralateral arm coordination.
{
 const {frames}=sampleWalk('walk');
 const planted=frames.flatMap(f=>f.feet.filter(x=>x.planted).map(x=>({...x,py:f.py})));
 const swing=frames.flatMap(f=>f.feet.filter(x=>!x.planted));
 const stanceKnee=planted.map(x=>Math.abs(x.knee)).sort((a,b)=>a-b);
 const stanceMax=stanceKnee.at(-1),stanceP95=stanceKnee[Math.floor(stanceKnee.length*.95)];
 const stanceAvg=avg(stanceKnee);
 const swingKnee=swing.map(x=>Math.abs(x.knee));
 const clearance=swing.map(x=>x.y-.145);
 const pelletY=frames.map(f=>f.py),pelvisRange=max(pelletY)-min(pelletY);
 const toeOff=max(swing.map(x=>x.pitch)),heelStrike=min(swing.map(x=>x.pitch));
 assert(stanceMax<20&&stanceP95<16&&stanceAvg<10,'walk stance knee stays extended');
 assert(max(swingKnee)>62&&max(swingKnee)<90,'walk swing has clear knee flexion');
 assert(max(clearance)>.13&&avg(clearance)>.035,'walk swing clears the ground');
 assert(toeOff>8&&heelStrike<-6,'walk has toe-off and heel-strike foot pitch');
 assert(pelvisRange<.035&&min(pelletY)>-.03,'walk pelvis bob stays compact and uncrouched');
 const armLegL=corr(frames.map(f=>f.armL),frames.map(f=>f.feet[1].leg));
 const armLegR=corr(frames.map(f=>f.armR),frames.map(f=>f.feet[0].leg));
 const elbowL=corr(frames.map(f=>f.armL),frames.map(f=>f.elbowL));
 const elbowR=corr(frames.map(f=>f.armR),frames.map(f=>f.elbowR));
 assert(armLegL>.7&&armLegR>.7,'walk arms swing with opposite leg');
 assert(elbowL>.3&&elbowR>.3,'walk elbow bends with forward arm swing');
 let slip=0,prev=[null,null];
 for(const f of frames)f.feet.forEach((x,i)=>{
  if(prev[i]?.planted&&x.planted)slip=Math.max(slip,Math.hypot(x.x-prev[i].x,x.y-prev[i].y,x.z-prev[i].z));
  prev[i]=x;
 });
 assert(slip<1e-6,'walk planted feet do not slide');
 console.log({
  walk:{stanceKnee:round(stanceMax,1),stanceP95:round(stanceP95,1),swingKnee:round(max(swingKnee),1),
   clearance:round(max(clearance),3),toeOff:round(toeOff,1),heelStrike:round(heelStrike,1),
   pelvisRange:round(pelvisRange,4),armLeg:[round(armLegL,3),round(armLegR,3)],
   elbow:[round(elbowL,3),round(elbowR,3)],slip}
 });
}

// 2. Pure running remains numerically unchanged (golden samples from V5.3.41.6 baseline).
{
 const baseline={
  '0.4':{root:[0,0,0.208],pelvisY:-0.022668,leftKnee:0,rightKnee:1.434452,leftLeg:0.270405,rightLeg:-0.769909,leftArm:0.308705,rightArm:0.067852,leftFoot:[-0.19,0.145,0],rightFoot:[0.19,0.311575,0.250124],h:[0,0.166575]},
  '0.8':{root:[0,0,0.704],pelvisY:-0.009874,leftKnee:2.036023,rightKnee:0.381439,leftLeg:-0.435841,rightLeg:-0.131064,leftArm:0.153587,rightArm:0.786413,leftFoot:[-0.19,0.562534,0.484743],rightFoot:[0.19,0.145,0.666667],h:[0.417534,0]},
  '1.2':{root:[0,0,1.296],pelvisY:-0.009874,leftKnee:0.381439,rightKnee:1.683928,leftLeg:-0.240551,rightLeg:-1.231715,leftArm:0.393833,rightArm:0.546167,leftFoot:[-0.19,0.145,1.333333],rightFoot:[0.19,0.437672,1.515257],h:[0,0.292672]},
  '1.6':{root:[0,0,1.792],pelvisY:-0.022668,leftKnee:1.245789,rightKnee:0,leftLeg:-0.53515,rightLeg:-0.270405,leftArm:0.211776,rightArm:0.164781,leftFoot:[-0.19,0.26546,1.749876],rightFoot:[0.19,0.145,2],h:[0.12046,0]}
 };
 const clip={actor:'hafiz',action:'run',start:0,end:2,position:[0,0,0],to:[0,0,2],locomotion:'grounded'};
 const row=planMotion({universe:'hafiz-v1',motionRig:'articulated',duration:2,performance:[clip]}).get(clip);
 const actor=hafizChibi('default'),reset=snapshotPose(actor);
 const close=(actual,expected,label)=>assert(Math.abs(actual-expected)<1e-5,`${label}: ${actual} != ${expected}`);
 const closeArray=(actual,expected,label)=>actual.forEach((x,i)=>close(x,expected[i],`${label}[${i}]`));
 for(const [key,expected] of Object.entries(baseline)){
  const t=+key;reset();const feet=stridePose(actor,row,t);actor.root.updateMatrixWorld(true);const j=actor.joints;
  closeArray(actor.root.position.toArray(),expected.root,`run root ${key}`);
  close(j.pelvis.position.y,expected.pelvisY,`run pelvis ${key}`);
  close(j.leftKnee.rotation.x,expected.leftKnee,`run leftKnee ${key}`);
  close(j.rightKnee.rotation.x,expected.rightKnee,`run rightKnee ${key}`);
  close(j.leftLeg.rotation.x,expected.leftLeg,`run leftLeg ${key}`);
  close(j.rightLeg.rotation.x,expected.rightLeg,`run rightLeg ${key}`);
  close(j.leftArm.rotation.x,expected.leftArm,`run leftArm ${key}`);
  close(j.rightArm.rotation.x,expected.rightArm,`run rightArm ${key}`);
  closeArray(j.leftFoot.getWorldPosition(new T.Vector3()).toArray(),expected.leftFoot,`run leftFoot ${key}`);
  closeArray(j.rightFoot.getWorldPosition(new T.Vector3()).toArray(),expected.rightFoot,`run rightFoot ${key}`);
  closeArray(feet.map(f=>f.h),expected.h,`run foot height ${key}`);
 }
 console.log({runGolden:'unchanged'});
}

// 3. Linked walk clips keep root velocity continuous across joins while feet stay planted.
{
 const clips=[[0,2,0],[2,4,2]].map(([start,end,z])=>({
  actor:'hafiz',action:'walk',start,end,position:[0,0,z],to:[0,0,z+2],locomotion:'grounded'
 }));
 const rows=[...planMotion({universe:'hafiz-v1',motionRig:'articulated',performance:clips}).values()];
 const actor=hafizChibi('default'),reset=snapshotPose(actor);
 const sample=t=>{
  const row=rows[Math.min(1,Math.floor(t/2))];
  reset();
  const feet=stridePose(actor,row,t);
  actor.root.updateMatrixWorld(true);
  return {p:actor.root.position.clone(),feet:['left','right'].map((s,i)=>({planted:feet[i].planted,p:actor.joints[s+'Foot'].getWorldPosition(new T.Vector3())}))};
 };
 const h=1e-5,mid=sample(2).p;
 const vL=sample(2).p.sub(sample(2-h).p).divideScalar(h);
 const vR=sample(2+h).p.sub(mid).divideScalar(h);
 assert(vL.length()>.5&&vL.distanceTo(vR)<.005,'walk join keeps root velocity continuous');
 let prev=sample(1.99);
 for(let i=1;i<=40;i++){
  const now=sample(1.99+i*.005);
  now.feet.forEach((f,k)=>{
   if(f.planted&&prev.feet[k].planted)assert(f.p.distanceTo(prev.feet[k].p)<1e-6,'planted foot stays fixed across walk join');
  });
  prev=now;
 }
 console.log({walkJoinVelocityDelta:round(vL.distanceTo(vR),5)});
}

// 4. Walk quality and contacts hold for every registered character and for
// slow, fast and curved grounded walk paths.
{
 const checkWalk=(style,clip,label,{maxKnee=32,frames=120}={})=>{
  const actor=hafizChibi('default',style??null),reset=snapshotPose(actor);
  const row=planMotion({universe:'hafiz-v1',motionRig:'articulated',performance:[clip]}).get(clip);
  const scale=actor.root.scale.x,rest=.145*scale,prev=[null,null];
  let stanceKnee=0,minFoot=Infinity;
  for(let f=0;f<=frames;f++){
   const t=clip.start+(clip.end-clip.start)*f/frames;
   reset();const feet=stridePose(actor,row,t);actor.root.updateMatrixWorld(true);
   const j=actor.joints;
   for(const [i,s] of ['left','right'].entries()){
    const pos=j[s+'Foot'].getWorldPosition(new T.Vector3());
    const knee=Math.abs(deg(j[s+'Knee'].rotation.x));
    assert(Number.isFinite(pos.x)&&Number.isFinite(pos.y)&&Number.isFinite(pos.z),label+' finite foot');
    minFoot=Math.min(minFoot,pos.y-rest);
    assert(pos.y>=rest-1e-5,`${label} foot penetrates ground`);
    if(feet[i].planted){
     assert(Math.abs(pos.y-rest)<1e-5,`${label} planted foot height`);
     stanceKnee=Math.max(stanceKnee,knee);
     if(prev[i]?.planted)assert(pos.distanceTo(prev[i].pos)<1e-6,`${label} planted foot slip`);
    }
    prev[i]={planted:feet[i].planted,pos};
   }
  }
  assert(stanceKnee<maxKnee,`${label} stance knee ${round(stanceKnee,1)}`);
  actor.root.updateMatrixWorld(true);
  const end=actor.root.position;
  if(clip.to)assert(Math.hypot(end.x-clip.to[0],end.z-clip.to[2])<1e-5,`${label} ends at path target`);
  return {stanceKnee:round(stanceKnee,1),minFoot:round(minFoot,5)};
 };
 const characterResults=[];
 for(const [idx,style] of registry.entries()){
  characterResults.push(checkWalk(style,{actor:'hafiz',action:'walk',start:0,end:2,position:[0,0,0],to:[0,0,2],locomotion:'grounded'},`walk ${style.id}`));
 }
 const paths=[
  [{position:[0,0,0],to:[0,0,.8],start:0,end:2},'slow walk'],
  [{position:[0,0,0],to:[0,0,1.5],start:0,end:1},'fast walk'],
  [{position:[0,0,-2],to:[2,0,2],curve:[2,0,-2],start:0,end:3},'curved walk']
 ];
 const pathResults=paths.map(([base,label])=>{
  const r=checkWalk(null,{actor:'hafiz',action:'walk',locomotion:'grounded',...base},label,{maxKnee:36});
  return {label,...r};
 });
 console.log({characters:characterResults.length,worstKnee:max(characterResults.map(x=>x.stanceKnee)),paths:pathResults});
}
