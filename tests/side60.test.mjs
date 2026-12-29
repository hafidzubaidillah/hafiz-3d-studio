import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import * as T from 'three';
import '../tools/dom-stub.mjs';
import {applyRig,validateDirection} from '../engine/opening.js';
import {planMotion,stridePose} from '../engine/locomotion.js';
register('./three-cdn-loader.mjs',import.meta.url);
const {hafizChibi}=await import('../engine/hafiz-chibi.js');
const plan=(...performance)=>planMotion({motionRig:'articulated',universe:'hafiz-v1',performance});
const clip={actor:'hafiz',action:'walk',locomotion:'grounded',gait:'natural',start:0,end:2,position:[0,0,0],to:[1.17,0,0],sidestep:'right'};
for(const dir of [-1,1])test('Lateral contacts and transfer '+dir,()=>{
 const c={...clip,to:[1.17*dir,0,0],sidestep:dir>0?'right':'left'};
 const r=plan(c).get(c),a=hafizChibi('default'),old=[];
 let low=0,high=0;
 for(let i=0;i<=240;i++){
  const feet=stridePose(a,r,i/120);
  a.root.updateMatrixWorld(true);
  const x=a.joints.pelvis.position.x;
  low=Math.min(x,low);high=Math.max(x,high);
  assert.ok(Math.abs(a.joints.root.rotation.y)<1e-8);
  assert.ok(feet.some(f=>f.planted));
  assert.ok(feet[1].wx-feet[0].wx>=.379);
  for(const [k,side] of ['left','right'].entries()){
   const p=a.joints[side+'Foot'].getWorldPosition(new T.Vector3());
   if(feet[k].planted){
    assert.ok(Math.abs(p.y-.145)<1e-6);
    if(old[k])assert.ok(p.distanceTo(old[k])<1e-6);
   }
   old[k]=feet[k].planted?p:null;
  }
 }
 assert.ok(low<-.04&&high>.04);
 assert.ok(Math.abs(a.joints.root.position.x-c.to[0])<1e-8);
 const seek=stridePose(a,r,.32);
 stridePose(a,r,1.94);
 assert.deepEqual(stridePose(a,r,.32),seek);
});
test('Sidestep constraints and joins',()=>{
 for(const change of [{end:.5},{backward:true},{curve:[0,0,1]},{sidestep:'up'},{action:'run'}])
  assert.throws(()=>plan({...clip,...change}),/sidestep/i);
 const b={...clip,start:2,end:4,position:clip.to,to:clip.position,sidestep:'left'};
 assert.equal(plan(clip,b).size,2);
 assert.throws(()=>plan(clip,{...b,sidestep:'right'}),/heading/);
});
test('Elevated follow reveals path and returns exactly to authored arrival',()=>{
 const root=new T.Group(), actors=new Map([['hafiz',{root}]]),cam=new T.PerspectiveCamera();
 const rig={mode:'follow',actor:'hafiz',eye:[.24,2.05,5.55],aim:1.56,trailRise:2.2,arrive:{at:4,duration:2,angle:-150}};
 const check=r=>validateDirection({shots:[{start:0,end:7,rig:r}]});
 check(rig);
 for(const change of [{mode:'track',arrive:undefined},{trailRise:-1},{trailRise:5},{trailRise:null}])
  assert.throws(()=>check({...rig,...change}));
 const aim=applyRig(rig,cam,actors,new Map(),1);
 assert.ok(cam.position.y>4&&aim[2]>1);
 applyRig(rig,cam,actors,new Map(),6);
 const end=cam.position.clone();
 applyRig({...rig,trailRise:0},cam,actors,new Map(),6);
 assert.ok(end.distanceTo(cam.position)<1e-9);
 for(let i=0;i<=180;i++){
  applyRig(rig,cam,actors,new Map(),4+i/90);cam.aspect=9/16;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  for(const y of [0,3.1])assert.ok(Math.abs(new T.Vector3(0,y,0).project(cam).y)<.96);
 }
});
