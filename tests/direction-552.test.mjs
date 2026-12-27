import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3,BoxGeometry,Mesh} from 'three';
import {compileStory} from '../engine/story.js';
import {applyRig,applyPov,validateDirection} from '../engine/opening.js';
function setup(){
 const root=new Group(),head=new Group(),objects=new Group(),camera=new PerspectiveCamera(45,9/16);
 head.position.y=2;root.add(head);
 const actors=new Map([['hafiz',{root,joints:{head}}]]);
 const rig={mode:'track',actor:'hafiz',eye:[0,1.5,5]};
 return {root,head,objects,camera,actors,rig};
}
test('marks generate continuous grounded legs without mutating input',()=>{
 const s={duration:4,blocking:[{actor:'hafiz',marks:[[0,0,0],[2,2,0],[4,2,3]]}]};
 const [a,b]=compileStory(s).performance;
 assert.deepEqual(a.to,b.position);assert.equal(a.end,b.start);assert.equal(b.locomotion,'grounded');
 assert.equal(s.performance,undefined);
 s.blocking[0].marks[1][0]=.1;assert.throws(()=>compileStory(s));
});
test('wall retracts camera with clearance even for nested props',()=>{
 const {objects,actors,camera,rig}=setup(),wall=new Group();
 wall.name='wall';wall.position.z=3;wall.add(new Mesh(new BoxGeometry(6,6,.2)));objects.add(wall);
 applyRig({...rig,blocks:['wall']},camera,actors,objects,0);
 assert.ok(Math.abs(camera.position.z-2.78)<1e-5);
});
test('wait holds then frames subject on portrait and landscape',()=>{
 const {objects,actors,camera,rig}=setup();
 for(const aspect of [9/16,16/9]){
  camera.aspect=aspect;
  const sample=t=>{applyRig({...rig,waitAt:[1,1.5,0],wait:.5,blend:.5,frameX:.1},camera,actors,objects,t);camera.updateMatrixWorld();return new Vector3(0,1.5,0).project(camera).x};
  assert.equal(sample(.1),sample(.5));assert.ok(Math.abs(sample(1)-.2)<1e-6);
  const mid=sample(.75);sample(1);assert.equal(mid,sample(.75));
 }
});
test('POV glance settles exactly on prop and is seek independent',()=>{
 const {objects,actors,camera}=setup(),hp=new Group();hp.name='hp';hp.position.set(0,1,1);objects.add(hp);
 const sample=t=>{applyPov({actor:'hafiz',object:'hp',glance:{from:[0,2.035,4],delay:.1,duration:.5}},camera,actors,objects,t);return camera.getWorldDirection(new Vector3())};
 assert.ok(Math.abs(sample(0).y)<1e-6);
 const mid=sample(.36);assert.ok(sample(1).y<mid.y&&mid.y<0);assert.deepEqual(sample(.36),mid);
});
test('invisible targets, mixed controls, invalid times and missing blockers fail',()=>{
 const {rig}=setup();
 for(const override of [{rig:{...rig,blocks:['missing']}},{rig:{...rig,mode:'shoulder',subject:'papa'}},{rig:{...rig,waitAt:[1,0,0],wait:.6,blend:.5}},{orbit:{}},{pov:{}},{hideCharacter:true}])
 assert.throws(()=>validateDirection({shots:[{start:0,end:1,rig,...override}]}));
});
