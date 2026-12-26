import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import '../tools/dom-stub.mjs';
import {planMotion,stridePose,motionDynamics} from '../engine/locomotion.js';
import {snapshotPose} from '../engine/animation-engine.js';
import {registry} from '../engine/registry.js';
register('./three-cdn-loader.mjs',import.meta.url);
const {hafizChibi}=await import('../engine/hafiz-chibi.js');
const plot=(points,actions,dt=2)=>[...planMotion({universe:'hafiz-v1',motionRig:'articulated',motionTransitions:'continuous',performance:points.slice(1).map((to,i)=>({actor:'hafiz',action:actions[i],position:points[i],to,start:i*dt,end:(i+1)*dt,locomotion:'grounded',gait:'natural'}))}).values()];
test('Dynamic pitch accelerates and brakes; turn banks mirror and scale with speed',()=>{
 const [straight]=plot([[0,0,0],[0,0,5]],['run']);
 assert.ok(motionDynamics(straight,.3).pitch>.16);
 assert.ok(motionDynamics(straight,1.8).pitch<-.05);
 const a=plot([[0,0,-3],[0,0,0],[3,0,0]],['run','run']);
 const b=plot([[0,0,-3],[0,0,0],[-3,0,0]],['run','run']);
 const slow=plot([[0,0,-3],[0,0,0],[3,0,0]],['walk','walk'],3);
 const x=motionDynamics(a[0],2),y=motionDynamics(b[0],2);
 assert.ok(x.bank<-.08&&y.bank>.08);
 assert.ok(Math.abs(x.bank+y.bank)<1e-10);
 assert.ok(Math.abs(x.lateral)>Math.abs(motionDynamics(slow[0],3).lateral));
 assert.deepEqual(x,motionDynamics(a[1],2));
 console.log({accelerate:motionDynamics(straight,.3).pitch,brake:motionDynamics(straight,1.8).pitch,rightBank:x.bank,leftBank:y.bank});
});
test('Motion mechanics keep contact and endpoints while upper-body pose deterministically seeks',()=>{
 const rows=plot([[0,0,-3],[0,0,0],[3,0,0],[3,0,3]],['walk','run','walk']);
 let slip=0,ground=Infinity,pitch=0,roll=0;
 for(const style of registry){
  const a=hafizChibi('default',style),reset=snapshotPose(a);
  const sample=t=>{
   reset();a.face('neutral',0,t);
   const row=rows[Math.min(rows.length-1,Math.floor(t/2))];
   const feet=stridePose(a,row,t);a.root.updateMatrixWorld(true);
   return {feet,ankles:['left','right'].map(s=>a.joints[s+'Foot'].getWorldPosition(a.root.position.clone())),spine:a.joints.spine.rotation.toArray(),head:a.joints.head.rotation.toArray(),root:a.root.position.toArray()};
  };
  let prev;
  for(let i=0;i<=720;i++){
   const f=sample(i/120);
   for(let j=0;j<2;j++){
    assert.ok(f.ankles[j].toArray().every(Number.isFinite));
    ground=Math.min(ground,f.ankles[j].y-.145*style.height);
    if(prev?.feet[j].planted&&f.feet[j].planted)slip=Math.max(slip,f.ankles[j].distanceTo(prev.ankles[j]));
   }
   pitch=Math.max(pitch,Math.abs(f.spine[0]));roll=Math.max(roll,Math.abs(f.spine[2]));
   assert.ok(f.spine.slice(0,3).every(Number.isFinite));prev=f;
  }
  assert.deepEqual(sample(0).root,[0,0,-3]);
  assert.deepEqual(sample(6).root,[3,0,3]);
  const f=sample(1.87);sample(5.4);assert.deepEqual(sample(1.87),f);
 }
 console.log({slip,ground,pitch,roll});
 assert.ok(slip<1e-6&&ground>=-1e-5&&pitch<.36&&roll<.3);
});
