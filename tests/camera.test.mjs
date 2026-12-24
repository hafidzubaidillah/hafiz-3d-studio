import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import * as T from 'three';
register('./three-cdn-loader.mjs',import.meta.url);
const {cameraDirector}=await import('../engine/camera-director.js');

// Chibi proportions: the head joint is the neck pivot, the skull sits mostly above it.
function scene(pillarX){
 const actor={root:new T.Group(),joints:{head:new T.Group()}};
 actor.joints.head.position.y=2.19;
 const skull=new T.Mesh(new T.BoxGeometry(1.86,1.76,1.72));skull.position.y=.23;
 actor.joints.head.add(skull);actor.root.add(actor.joints.head);
 const world=new T.Group(),pillar=new T.Mesh(new T.BoxGeometry(.32,4,.32));
 pillar.position.set(pillarX,2,1.6);world.add(pillar);
 actor.root.updateMatrixWorld(true);world.updateMatrixWorld(true);
 return {actor,world,skull,pillar};
}
function shoot(pillarX,aspect,cinematic){
 const {actor,world,skull,pillar}=scene(pillarX),lens=cameraDirector();
 const cam=new T.PerspectiveCamera(38,aspect,.1,100),shot={start:0,end:3,cinematic};
 const draw=()=>{
  cam.position.set(0,2.3,6);cam.lookAt(0,1.6,0);
  lens.capture(cam,new Map([['hafiz',actor]]),world,null,[0,1.6,0],shot);
 };
 lens.prepare(shot,cam,draw);draw();
 assert.ok(lens.apply(shot,1.5,cam),'camera path must exist');
 cam.updateMatrixWorld();
 return {cam,skull,pillar};
}
const cases=[];
for(const aspect of [16/9,9/16])for(const cinematic of [{},{subject:'hafiz',size:'medium'},{subject:'hafiz',size:'close'}])
 for(const x of [-.65,-.5,0,.5,.65])cases.push([x,aspect,cinematic]);

test('whole head stays inside the frame',()=>{
 for(const [x,aspect,cinematic] of cases){
  const {cam,skull}=shoot(x,aspect,cinematic),b=new T.Box3().setFromObject(skull);
  for(let i=0;i<8;i++){
   const p=new T.Vector3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(cam);
   assert.ok(Math.abs(p.x)<=1&&Math.abs(p.y)<=1,`cropped: pillar ${x}, aspect ${aspect.toFixed(2)}, ${JSON.stringify(cinematic)}`);
  }
 }
});
test('a pillar covering one side of the face is avoided',()=>{
 for(const [x,aspect,cinematic] of cases){
  const {cam,pillar}=shoot(x,aspect,cinematic),ray=new T.Raycaster();
  for(const dx of [-.75,-.4,0,.4,.75])for(const dy of [-.5,0,.5]){
   const to=new T.Vector3(dx,2.42+dy,.3).sub(cam.position);
   ray.set(cam.position,to.clone().normalize());ray.far=to.length();
   assert.equal(ray.intersectObject(pillar).length,0,`blocked: pillar ${x}, ${JSON.stringify(cinematic)}`);
  }
 }
});


test('moving actor and object remain framed in both aspect ratios',()=>{
 for(const aspect of [16/9,9/16]){
  const {actor,world,skull}=scene(0),lens=cameraDirector();
  const sign=new T.Mesh(new T.BoxGeometry(1.2,.8,.2));sign.name='sign';sign.position.set(2,2,0);world.add(sign);
  const cam=new T.PerspectiveCamera(38,aspect,.1,100),shot={start:0,end:3,cinematic:{subjects:['hafiz','object:sign'],size:'medium'}};
  const draw=t=>{actor.root.position.x=-2+t*.7;actor.root.updateMatrixWorld(true);world.updateMatrixWorld(true);cam.position.set(0,2.3,6);cam.lookAt(0,1.6,0);lens.capture(cam,new Map([['hafiz',actor]]),world,null,[0,1.6,0],shot);};
  lens.prepare(shot,cam,draw);
  for(let i=0;i<90;i++){const t=i/30;draw(t);assert.ok(lens.apply(shot,t,cam));cam.updateMatrixWorld();for(const obj of [skull,sign]){const b=new T.Box3().setFromObject(obj);for(let k=0;k<8;k++){const p=new T.Vector3(k&1?b.max.x:b.min.x,k&2?b.max.y:b.min.y,k&4?b.max.z:b.min.z).project(cam);assert.ok(Math.abs(p.x)<=1&&Math.abs(p.y)<=1&&Math.abs(p.z)<=1,'subject outside frame');}}}
 }
});
