import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import * as T from 'three';
import {worldTime,validateDirection,orbitAt} from '../engine/opening.js';
import {poseAt,validatePerformance} from '../engine/performance.js';
import {validateActing} from '../engine/acting.js';
register('./three-cdn-loader.mjs',import.meta.url);
const {contactLayer}=await import('../engine/room-light.js');
const {chooseRenderer}=await import('../engine/cpu-renderer.js');
const demo=()=>JSON.parse(readFileSync('skills/hafiz-3d-director/examples/slow-563.json'));
const close=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b);
test('World clock is continuous at shot edges and ramps, with independent camera time',()=>{
 const p=demo();validateDirection(p);
 const s={...p.shots[0],start:12,end:18};
 assert.equal(worldTime({},14),14);
 const at=t=>worldTime(s,t);
 for(const x of [12,13.6,14.05,15.95,16.4,18]){
  const h=1e-6;
  close((at(x+h)-at(x))/h,(at(x)-at(x-h))/h,1e-5);
 }
 close(at(12),12);close(at(18),18);close(at(15),15);
 close(at(15.5)-at(14.5),.1);
 const a=at(14.3);at(17);assert.equal(at(14.3),a);
 s.slowMotion.rate=0;
 assert.equal(at(14.3),at(15.6));
 assert.notDeepEqual(orbitAt(s,14.3,[0,1,0]).eye,orbitAt(s,15.6,[0,1,0]).eye);
 for(const rate of [0,.01,.1,.5,.95]){
  s.slowMotion.rate=rate;s.slowMotion.at=.8;
  let prev=s.start;
  for(let i=0;i<=1200;i++){
   const cur=at(s.start+i/200);
   assert.ok(cur>=prev-1e-12&&cur<=18);prev=cur;
  }
 }
});
test('Manual jump arc meets floor at takeoff and landing and peaks during slow motion',()=>{
 const p=demo();validatePerformance(p);validateActing(p);
 const c=p.performance[1],y=t=>poseAt(c,t).position[1];
 close(y(2.48),0);close(y(3.52),0);close(y(worldTime(p.shots[0],3)),1.07);
 close(y(2.8),y(3.2));
 for(const change of [{land:1},{height:0},{takeoff:-1},{land:3}]){
  const q=demo();Object.assign(q.performance[1].jump,change);assert.throws(()=>validatePerformance(q),/Jump/);
 }
 for(const change of [{rate:1},{rate:-1},{ramp:0},{duration:1,ramp:.6},{at:0},{at:3.5},{at:.1,duration:5.6}]){
  const q=demo();Object.assign(q.shots[0].slowMotion,change);assert.throws(()=>validateDirection(q),/slow motion/);
 }
});
test('CPU contact shadow darkens the center and leaves corners clear',()=>{
 const ctx={createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(4*width*height)}),putImageData(){}};
 const r=chooseRenderer({getContext:name=>name==='2d'?ctx:null}),s=new T.Scene();
 r.setSize(64,64);
 s.background=new T.Color(0x808080);
 const cam=new T.OrthographicCamera(-1,1,1,-1,.1,5);cam.position.y=2;cam.up.set(0,0,-1);cam.lookAt(0,0,0);
 const foot=new T.Group();foot.position.set(0,.145,-.072);
 const draw=contactLayer(s),actors=new Map([['hafiz',{root:foot,joints:{leftFoot:foot,rightFoot:foot}}]]);
 draw(actors,0);r.render(s,cam);
 const pixel=(x,y)=>r.frame.data[4*(y*64+x)];
 assert.ok(pixel(32,32)<110);assert.equal(pixel(19,15),pixel(0,0));
 foot.position.y=1;draw(actors,0);r.render(s,cam);
 assert.equal(pixel(32,32),pixel(0,0));
});
