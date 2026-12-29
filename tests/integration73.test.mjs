import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire,register} from 'node:module';
import * as T from 'three';
import {NodeIO,getBounds} from '@gltf-transform/core';
import {bake,solveArm,surface} from '../tools/bake.mjs';
import {optimize} from '../tools/optimize-glb.mjs';
import {applyTracks} from '../engine/animation-engine.js';
register('./three-cdn-loader.mjs',import.meta.url);
const {separateFolds,createPanel}=await import('../engine/fabric.js');
const project=()=>JSON.parse(readFileSync('examples/integration73/project.json','utf8'));
test('Rapier bounce, Recast route, BVH footprint and motion cues survive baking',async()=>{
 const input=project(),p=await bake(input);
 assert.ok(input.bake&&!p.bake);
 const y=p.tracks.find(t=>t.target==='ball'&&t.property==='position').keys.map(k=>k.value[1]);
 assert.equal(y.length,181);assert.ok(Math.min(...y)>1.12);
 assert.ok(y.some((h,i)=>i&&h>y[i-1]+.05));
 assert.ok(p.performance.length>1);
 for(const a of p.performance){
  assert.ok(a.end-a.start>=.25);
  for(let i=0;i<=20;i++){
   const [x,,z]=a.position.map((v,k)=>v+(a.to[k]-v)*i/20);
   assert.ok(Math.abs(x)>.85||Math.abs(z-.25)>.75);
  }
 }
 assert.ok(p.tracks.find(t=>t.target==='hafiz.head').keys.some(k=>Math.abs(k.value[0])>.1));
});
test('crowd navigation handles two simultaneous actors on separate paths',async()=>{
 const p=project();delete p.bake.physics;
 p.cast=[{id:'papa',identity:'PAPA_003'}];
 p.bake.navigation.agents.push({actor:'papa',from:[3,0,3],to:[-3,0,3]});
 const baked=await bake(p);
 assert.deepEqual(baked.performance.filter(x=>x.actor==='papa').at(-1).to,[-3,0,3]);
});
test('IK reaches its target then releases existing gait, without leaking compatibility aliases',()=>{
 const target=[.06,-.15,.49],angles=solveArm(target);
 const [a,b]=angles.map(r=>new T.Quaternion().setFromEuler(new T.Euler(...r)));
 const hand=new T.Vector3(0,-.31,0).applyQuaternion(b).add(new T.Vector3(0,-.308,0)).applyQuaternion(a);
 assert.ok(hand.distanceTo(new T.Vector3(...target))<.01);
 const C=createRequire(import.meta.url)('three');
 assert.equal(C.Matrix4.prototype.getInverse,undefined);assert.equal(C.Math,undefined);
 const node=new T.Group();node.rotation.x=.21;
 const track={node,property:'rotation',reachWindow:true,keys:[1,2,3,4].map(time=>({time,value:angles[0]}))};
 applyTracks([track],0);assert.equal(node.rotation.x,.21);
 applyTracks([track],2);assert.ok(Math.abs(node.rotation.x-angles[0][0])<1e-6);
 assert.throws(()=>solveArm([2,0,0]));
});
test('self-contact separates non-neighbours and four corners remain pinned',()=>{
 const nodes=Array.from({length:5},(_,i)=>new T.Vector3(i%4,0,0));separateFolds(nodes,.04);
 assert.ok(nodes[0].distanceTo(nodes[4])>.039);
 const panel=createPanel({position:[0,2,0],start:0,end:3,width:1,height:1,color:'#eeeeee',wind:1,pin:'fourCorners'},3);
 panel.draw(1);const pos=panel.root.geometry.attributes.position;
 assert.equal(pos.getY(0),2);assert.equal(pos.getY(120),1);panel.dispose();
});
test('furniture assets roundtrip through meshoptimizer without missing textures',async()=>{
 for(const name of ['table','chair']){
  const data=readFileSync('assets/furniture/models/'+name+'.glb');
  const doc=await new NodeIO().readBinary(await optimize(data));
  assert.ok(doc.getRoot().listTextures()[0].getImage().length>1000);
  const {min,max}=getBounds(doc.getRoot().listScenes()[0]);
  assert.ok(max[1]-min[1]>.3);
 }
});

test('BVH uses triangle footprints instead of treating the corners of a cylinder as solid',()=>{
 const p={objects:[{type:'cylinder',id:'tank',position:[0,1,0],size:[2,2,2]}]};
 const height=surface(p,'tank');
 assert.equal(height(.1,.1),2);
 assert.equal(height(.94,.94),undefined);
});
