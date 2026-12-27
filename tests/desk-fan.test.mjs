import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import {Vector3} from 'three';
import {compileTracks,applyTracks} from '../engine/animation-engine.js';
register('./three-cdn-loader.mjs',import.meta.url);
globalThis.location??={search:""};
globalThis.document??={createElement:()=>({getContext:()=>({measureText:()=>({width:10}),fillText(){}})})};
const {buildObjects}=await import('../engine/geometry-builder.js');
const project=JSON.parse(readFileSync(new URL('../skills/hafiz-3d-director/examples/desk-fan.json',import.meta.url)));

test('desk fan rotor clears the guard, fixed base and local axes survive reverse seeks',()=>{
 const root=buildObjects(project.objects,undefined);
 const tracks=compileTracks(project.tracks,root,{joints:{}},project.duration);
 const get=id=>root.getObjectByName('fan_'+id);
 const rotor=get('rotor'),guard=get('guard'),base=get('base');
 assert.equal(guard.parent,get('tilt'));assert.equal(rotor.parent,guard.parent);
 const sample=t=>{
  applyTracks(tracks,t);root.updateMatrixWorld(true);
  assert.deepEqual(guard.rotation.toArray().slice(0,3),[0,0,0]);
  assert.deepEqual(base.position.toArray(),[0,0,0]);
  assert.equal(base.rotation.y,0);
  return rotor.matrixWorld.toArray();
 };
 const frames=Array.from({length:101},(_,i)=>sample(i/20));
 // In guard coordinates the front/back wires are 2.36 cm from the hub.
 // Leave margin for wire thickness. The demo uses six units per metre.
 const v=new Vector3();
 for(const id of ['blade1','blade2','blade3']){
  const blade=get(id).children[0],vertices=blade.geometry.attributes.position;
  for(let i=0;i<vertices.count;i++){
   v.fromBufferAttribute(vertices,i).applyMatrix4(blade.matrix).applyMatrix4(blade.parent.matrix);
   assert.ok(Math.hypot(v.x,v.y)<16.5*.06);
   assert.ok(Math.abs(v.z)<2.25*.06);
  }
 }
 for(let i=100;i>=0;i--)assert.deepEqual(sample(i/20),frames[i]);
 assert.notDeepEqual(frames[0],frames[50]);
 sample(2);assert.ok(get('key2').position.y<get('key1').position.y);
 sample(5);assert.ok(get('key0').position.y<get('key2').position.y);
});
