import {register} from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
globalThis.location={search:""};
register('./three-cdn-loader.mjs',import.meta.url);
const {leafGeometry,crownGeometry}=await import('../engine/foliage.js');
const {livingSets}=await import('../engine/scenery.js');
const {buildObjects,disposeObjects}=await import('../engine/geometry-builder.js');

test('leaf blades have finite normals on both sides, root pivot and tapered tips',()=>{
 for(const low of [false,true]){
  const g=leafGeometry(low);
  for(const shape of [g,crownGeometry(low)]){
   for(const attr of Object.values(shape.attributes))assert.ok(attr.array.every(Number.isFinite));
  }
  const {position:p,normal:n}=g.attributes;
  for(let i=0;i<p.count/2;i++){
   const v=new T.Vector3().fromBufferAttribute(n,i);
   assert.ok(v.dot(new T.Vector3().fromBufferAttribute(n,i+p.count/2))<-.99);
  }
  assert.ok(Math.abs(p.getX(p.count/2-1))<.005);
  assert.equal(p.getY(0),0);assert.equal(p.getZ(0),0);
 }
 const root=buildObjects([{type:'leaf',size:[.4,1,.3],color:'#99ab55'}]);
 assert.ok(root.children[0].material.vertexColors);disposeObjects(root);
 assert.throws(()=>buildObjects([{type:'leaf',size:[1,-1,1]}]));
});

test('potted plants sway without moving their roots and replay identically',()=>{
 const sets=livingSets(new T.Scene(),{},new T.Group());
 const frame=t=>sets.frame({scenery:'classroom'},t,true,true,'noon');
 const leaves=frame(0).children.find(o=>o.isInstancedMesh&&o.material.vertexColors);
 const start=leaves.instanceMatrix.array.slice();
 frame(.82);
 assert.notDeepEqual(leaves.instanceMatrix.array,start);
 for(let i=12;i<start.length;i+=16)assert.deepEqual(leaves.instanceMatrix.array.slice(i,i+3),start.slice(i,i+3));
 frame(0);assert.deepEqual(leaves.instanceMatrix.array,start);sets.dispose();
});
