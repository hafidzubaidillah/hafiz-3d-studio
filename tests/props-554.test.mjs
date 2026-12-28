import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
import {Vector3} from 'three';
import {compileTracks,applyTracks} from '../engine/animation-engine.js';
register('./three-cdn-loader.mjs',import.meta.url);
globalThis.location??={search:''};
globalThis.document??={createElement:()=>({getContext:()=>({measureText:()=>({width:10}),fillText(){}})})};
const {buildObjects}=await import('../engine/geometry-builder.js');
const {polishObjects}=await import('../engine/visual.js');
const example=JSON.parse(readFileSync(new URL('../skills/hafiz-3d-director/examples/clock-554.json',import.meta.url)));

test('Curved parts have finite geometry and retain finishes after polishing',()=>{
 const root=buildObjects(example.objects);
 polishObjects(root);
 const types=new Set();
 root.traverse(o=>{
  if(!o.isMesh)return;
  types.add(o.geometry.type);
  for(const attr of ['position','normal'])assert.ok(o.geometry.attributes[attr].array.every(Number.isFinite));
  if(o.userData.finish==='brass')assert.equal(o.material.metalness,.52);
  if(o.userData.finish==='enamel')assert.equal(o.material.roughness,.27);
 });
 for(const t of ['TorusGeometry','LatheGeometry','TubeGeometry'])assert.ok(types.has(t));
});
test('Malformed profiles, duplicate knots and invalid materials rejected',()=>{
 for(const o of [{type:'lathe',profile:[[-1,0],[1,1]]},{type:'tube',path:[[0,0,0],[0,0,0]],radius:.1},
 {type:'torus',majorRadius:.1,radius:.2},{type:'box',finish:'constructor'},
 {type:'tube',radius:.1,path:Array(33).fill([1,2,3])}])assert.throws(()=>buildObjects([o]));
});
test('Clock axle, hand timing and hammer clearance survive random seeks',()=>{
 const root=buildObjects(example.objects);
 const tracks=compileTracks(example.tracks,root,{joints:{}},5);
 const get=n=>root.getObjectByName('clock_'+n);
 const rims=get('left').parent.children.filter(o=>o.geometry?.type==='TorusGeometry'&&o.position.y===2.38);
 assert.equal(rims.length,2);
 const hammer=get('hammer').children[1],p=new Vector3();
 let nearest=Infinity;
 for(const t of [0,1.08,1.16,3.45,5,1.08,0]){
  applyTracks(tracks,t);root.updateMatrixWorld(true);
  assert.ok(Math.abs(get('second').rotation.z+(28+t)*Math.PI/30)<1e-6);
  assert.equal(get('left').position.y,2.38);
  for(const rim of rims){
   const vertices=hammer.geometry.attributes.position;
   for(let i=0;i<vertices.count;i++){
    p.fromBufferAttribute(vertices,i).applyMatrix4(hammer.matrixWorld);
    rim.worldToLocal(p);
    const {radius,tube}=rim.geometry.parameters;
    nearest=Math.min(nearest,Math.hypot(Math.hypot(p.x,p.y)-radius,p.z)-tube);
   }
  }
 }
 assert.ok(nearest>=0&&nearest<.01,'rim gap '+nearest);
});
