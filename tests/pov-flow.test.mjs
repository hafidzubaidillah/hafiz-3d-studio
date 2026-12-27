import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {applyPov,paintPov,validateDirection} from '../engine/opening.js';
import {applyPoseTargets,expressiveAct,validateActing} from '../engine/acting.js';

test('POV validates actor visibility, target type, lens and exclusive camera control',()=>{
 const pov={actor:'hafiz',object:'hp'};
 const check=over=>validateDirection({objects:[{id:'hp'}],cast:[{id:'nisa'}],shots:[{environment:'custom',cast:{nisa:{}},pov,...over}]});
 check({});check({pov:{actor:'nisa',subject:'hafiz'}});
 for(const invalid of [{orbit:{}},{hideCharacter:true},{cinematic:{camera:{}}},{pov:null},
  {pov:{...pov,fov:95}},{pov:{...pov,subject:'nisa'}},{pov:{actor:'hafiz',subject:'hafiz'}},
  {pov:{actor:'hafiz',object:'bad'}},{cast:{},pov:{actor:'hafiz',subject:'nisa'}}])
  assert.throws(()=>check(invalid));
});
test('POV follows actual head and held target, restores visibility even on render error',()=>{
 const head=new Group(),other=new Group(),hp=new Group(),objects=new Group(),camera=new PerspectiveCamera();
 const actors=new Map([['hafiz',{joints:{head}}],['nisa',{joints:{head:other}}]]);
 objects.add(hp);hp.name='hp';hp.position.set(.4,1.5,.6);head.position.y=2.2;other.position.set(1,2,3);
 for(const target of [{object:'hp'},{subject:'nisa'}]){
  const aim=applyPov({actor:'hafiz',...target},camera,actors,objects);
  assert.deepEqual(aim,(target.object?hp:other).position.toArray());
  assert.ok(camera.getWorldDirection(new Vector3()).distanceTo(new Vector3(...aim).sub(camera.position).normalize())<1e-6);
  head.position.x+=.1;hp.position.z+=.04;
 }
 assert.throws(()=>paintPov(head,()=>{assert.equal(head.visible,false);throw Error('render failed')}),/render failed/);
 assert.equal(head.visible,true);
});
test('flow crosses a middle pose without a stop and holds at direction changes',()=>{
 const head=new Group(),actors=new Map([['hafiz',{root:new Group(),joints:{head}}]]);
 const clip={start:0,end:3,action:'idle',poseEase:'flow',poseKeys:[0,.2,.4,.12].map((x,time)=>({time,pose:{head:[x,0,0]}}))};
 const owners=new Map([['hafiz',{clip,owner:'procedural',action:'idle'}]]);
 validateActing({performance:[clip]});
 const get=t=>{applyPoseTargets(actors,owners,t);return head.rotation.x};
 assert.ok(get(1.01)-get(.99)>.003);
 for(let n=0;n<=300;n++)assert.ok(get(n/100)>=0&&get(n/100)<=.4);
 assert.equal(get(2),.4);assert.equal(get(1),.2);
 assert.throws(()=>validateActing({performance:[{poseEase:'flow'}]}));
});
test('automatic shrug settles and repeated clips soften while explicit shrug remains available',()=>{
 const clip={actor:'hafiz',action:'idle',expression:'confused',start:3,end:6};
 const owners=new Map([['hafiz',{clip,owner:'procedural',action:'idle'}]]);
 function spread(t,clips=[]){
  const joints=Object.fromEntries(['spine','head','leftArm','rightArm'].map(k=>[k,new Group()]));
  expressiveAct(new Map([['hafiz',{joints,root:new Group()}]]),owners,t,[],null,{},clips);
  return joints.rightArm.rotation.z-joints.leftArm.rotation.z;
 }
 const first=spread(3.55);
 assert.ok(spread(5)<first);
 assert.ok(spread(3.55,[{...clip,start:0,end:3}])<first);
 clip.actingGesture='shrug';assert.ok(spread(3.55)>first);
});
