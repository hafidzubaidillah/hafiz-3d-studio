import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import * as T from 'three';
import '../tools/dom-stub.mjs';
register('./three-cdn-loader.mjs',import.meta.url);
const {validateEffects,createEffects}=await import('../engine/effects.js');
const {hafizChibi}=await import('../engine/hafiz-chibi.js');
const pool={type:'water',start:0,end:6,size:3,position:[0,0,0],depth:2};
const fire={type:'fire',start:0,end:6,size:1,position:[0,0,0]};
const splash={type:'splash',start:2,end:3,size:1,position:[0,0,0]};
test('Wade, float, leave, preserve jumps and reproduce seeks on the Hafiz rig',()=>{
 const scene=new T.Scene(),a=hafizChibi('default'),actors=new Map([['hafiz',a]]);
 const fx=createEffects(scene,{duration:6,effects:[pool]});
 const owners=new Map([['hafiz',{owner:'stride',clip:{position:[0,0,0]}}]]);
 const sample=(x,t=2,y=0)=>{
  a.pose(0,'idle','happy');a.root.position.set(x,y,0);
  for(const side of ['left','right'])for(const key of ['Arm','Elbow','Leg','Knee'])a.joints[side+key].rotation.set(0,0,0);
  fx.immerse(t,actors,owners);fx.draw(t);
  return [a.root.position.y,a.joints.leftArm.rotation.z,scene.children[0].children.at(-1).count];
 };
 const deep=sample(0);assert.ok(deep[0]<-1.4&&deep[0]>-1.55&&deep[1]<-.5&&deep[2]===2);
 assert.deepEqual(sample(3),[0,0,0]);
 assert.ok(sample(2.5)[0]<0&&sample(2.5)[0]>-.6);
 assert.notDeepEqual(sample(0,4),deep);
 assert.deepEqual(sample(0),deep);
 assert.ok(Math.abs(sample(0,2,2)[0]-deep[0]-2)<1e-8);
 assert.ok(sample(0,6)[0]<-1.4);
 fx.dispose();assert.equal(scene.children.length,0);
});
test('Shallow water respects bottom and actor scale, bridges stay dry',()=>{
 const scene=new T.Scene(),a=hafizChibi('default'),actors=new Map([['hafiz',a]]);
 const fx=createEffects(scene,{duration:6,effects:[{...pool,depth:.35}]});
 a.root.scale.setScalar(.8);
 for(const y of [0,1,-.35]){
  a.root.position.set(0,y,0);fx.immerse(1,actors);
  assert.equal(a.root.position.y,y===1?1:-.35);
 }
});
test('Water contact extinguishes flame and light, remote splashes do not',()=>{
 for(const [source,hit] of [[splash,true],[{...pool,start:2},true],[{...splash,position:[3,0,0]},false],[{...splash,position:[0,3,0]},false]]){
  const scene=new T.Scene(),fx=createEffects(scene,{duration:6,effects:[fire,source]});
  const group=scene.children[0],lamp=group.children[0];
  fx.draw(1);const power=lamp.intensity;assert.ok(power>0);
  fx.draw(2.4);assert.equal(lamp.visible,!hit);assert.equal(group.children[1].visible,!hit);
  fx.draw(4);assert.equal(group.visible,!hit);
  fx.draw(1);assert.equal(lamp.intensity,power);assert.equal(group.visible,true);
  fx.dispose();assert.equal(scene.children.length,0);
 }
});
test('Water depth and effect cost are validated',()=>{
 for(const depth of [undefined,NaN,0,-1,21])assert.throws(()=>validateEffects({duration:6,effects:[{...pool,depth}]}));
 assert.throws(()=>validateEffects({duration:6,effects:Array(43).fill(pool)}));
});
