import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {cameraJoin,bridgeRig,smoother,validateDirection,applyRig} from '../engine/opening.js';
function setup(){
 const shots=[[0,2,[0,2,4]],[2,4,[4,3,0]]].map(([start,end,eye],i)=>({start,end,rig:{actor:'hafiz',mode:'track',eye,fov:i?60:40}}));
 shots[1].cameraBlend=1;
 const actors=new Map([['hafiz',{root:new Group()}]]);
 const c=new PerspectiveCamera(),world=new Group();
 function at(t){
  const s=shots[+(t>=2)],join=cameraJoin(shots,s,t);
  if(join)bridgeRig(join,c,actors,world,t);else applyRig(s.rig,c,actors,world,t-s.start);
  return [...c.position.toArray(),...c.quaternion.toArray(),c.fov];
 }
 return {shots,at};
}
test('C2 easing, bounded and stationary at endpoints',()=>{
 assert.equal(smoother(-1),0);assert.equal(smoother(2),1);assert.equal(smoother(.5),.5);
 for(let i=0;i<120;i++)assert.ok(smoother(i/120)<=smoother((i+1)/120));
 assert.ok(smoother(.001)<1.1e-8&&1-smoother(.999)<1.1e-8);
});
test('cut and endpoints remain continuous and reproducible at random seek times',()=>{
 const {shots,at}=setup();validateDirection({shots});
 for(const t of [1.5,2,2.5]){
  const a=at(t-1e-7),b=at(t+1e-7);
  assert.ok(a.every((x,i)=>Math.abs(x-b[i])<.00001));
 }
 const m=at(2);assert.equal(m.at(-1),50);at(3.9);at(0);assert.deepEqual(at(2),m);
 for(let i=0;i<=120;i++){const [x,y,z]=at(1.5+i/120);assert.ok(Math.abs(Math.hypot(x,z)-4)<1e-8)}
});
test('short arc crosses yaw wrap without passing through actor',()=>{
 const {shots,at}=setup();shots[0].rig.eye=[.1,2,-4];shots[1].rig.eye=[-.1,2,-4];
 assert.ok(at(2)[2]<-3.99);
});
test('POV uses a live dissolve and only inside the selected window',()=>{
 const {shots}=setup();delete shots[1].rig;shots[1].pov={actor:'hafiz',object:'hp'};
 assert.equal(cameraJoin(shots,shots[0],1.9).mix,true);
 assert.equal(cameraJoin(shots,shots[1],2).u,.5);
 assert.equal(cameraJoin(shots,shots[1],2.51),undefined);
});
test('invalid durations and incompatible locations rejected',()=>{
 const {shots}=setup();
 for(const cameraBlend of [-1,0,3,NaN,'1'])assert.throws(()=>validateDirection({shots:[shots[0],{...shots[1],cameraBlend}]}));
 shots[1].location='other';assert.throws(()=>validateDirection({shots}));
});
test('shoulder reveals keep the actor in view until the camera approaches the reverse angle',()=>{
 const shots=[{start:0,end:2,rig:{actor:'hafiz',mode:'track',eye:[-4.1,1.9,2.25],fov:49,frameX:-.06}},
 {start:2,end:4,cameraBlend:1.39,rig:{actor:'hafiz',mode:'shoulder',eye:[1.72,2.68,2.65],subject:'papa',fov:55,frameX:.16}}];
 const root=new Group(),head=new Group();root.position.z=2;head.position.set(.25,2.1,6.85);
 const actors=new Map([['hafiz',{root}],['papa',{root:new Group(),joints:{head}}]]);
 const camera=new PerspectiveCamera(45,9/16);
 for(let i=0;i<=120;i++){
  bridgeRig({a:shots[0],b:shots[1],u:smoother(i/120)},camera,actors,new Group(),2);
  camera.updateMatrixWorld();
  const subjects=[new Vector3(0,2,2),head.position.clone()];
  assert.ok(subjects.some(v=>{v.project(camera);return Math.abs(v.x)<.94&&Math.abs(v.y)<.94&&Math.abs(v.z)<1}));
 }
});
