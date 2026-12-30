import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import '../tools/dom-stub.mjs';
register('./three-cdn-loader.mjs',import.meta.url);
const {buildObjects}=await import('../engine/geometry-builder.js');
const {applyR5}=await import('../engine/r5-assets.js');
const panel={type:'box',id:'panelbus0Body',size:[2.133,.874,5.162],position:[0,.84,0],color:'#b9c6cf',finish:'enamel',edgeRadius:.3};
test('R5 opt-in preserves older ZIP geometry and creates curved car mesh',()=>{
 const root=buildObjects([panel]),g=root.children[0].geometry;
 const n=g.attributes.position.count;applyR5(root,[panel],'Old episode');
 assert.equal(g.attributes.position.count,n);
 applyR5(root,[panel],'Emak Raja Jalanan R5');
 assert.equal(g.type,'BufferGeometry');assert.ok(g.attributes.position.count>1000);
 assert.ok(Array.from(g.attributes.position.array).every(Number.isFinite));
 assert.ok(g.boundingBox.max.x>1);
});
test('R5 foliage produces a finite detailed mesh',()=>{
 const s={type:'sphere',id:'leafR5_1',size:[2,2,2],color:'#387254',finish:'rubber'};
 const root=buildObjects([s]);applyR5(root,[s],'Emak Raja Jalanan R5');
 assert.ok(root.children[0].geometry.attributes.position.count>1000);
 assert.ok(root.children[0].material.map);
});
