import {test} from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import * as T from 'three';
register('./three-cdn-loader.mjs',import.meta.url);
const {markSurfaces,finishSurfaces}=await import('../engine/surfaces.js');
const {uvCoord}=await import('../engine/cpu-renderer.js');
test('repeat coordinates wrap across negative tiles without stretching',()=>{
 assert.equal(uvCoord(-.25,T.RepeatWrapping),.75);
 assert.equal(uvCoord(4.25,T.RepeatWrapping),.25);
 assert.equal(uvCoord(1.25,T.MirroredRepeatWrapping),.75);
 assert.equal(uvCoord(1.25,T.ClampToEdgeWrapping),1);
});
test('local patches stay on support and preserve child order',()=>{
 const root=new T.Group(),group=new T.Group(),child=new T.Mesh();root.add(group);group.add(child);
 const patch={at:[0,0,.2],width:1,depth:.5};
 markSurfaces(root,[{type:'group',children:[{type:'sphere'}],contactShadows:[patch,patch]}]);
 assert.equal(group.children[0],child);
 const [,a,b]=group.children;
 assert.equal(a.material.map,b.material.map);
 assert.equal(a.material.depthWrite,false);
 group.position.x=3;
 assert.deepEqual(a.getWorldPosition(new T.Vector3()).toArray(),[3,.002,.2]);
 assert.equal(a.material.map.image.data[3],0);
});
test('invalid shadow dimensions and excessive patch counts fail',()=>{
 for(const patch of [[{at:[0,0,0],width:0,depth:1}],Array(13).fill({}),[{}]]){
  const root=new T.Group();root.add(new T.Group());
  assert.throws(()=>markSurfaces(root,[{type:'group',children:[],contactShadows:patch}]));
 }
});
test('studio reflection preserves authored finish and toggles off',()=>{
 globalThis.document={createElement:()=>({getContext:()=>({createLinearGradient:()=>({addColorStop(){}}),fillRect(){}})})};
 const root=new T.Group(),mat=new T.MeshStandardMaterial({roughness:.31,metalness:.5});
 const o=new T.Mesh(new T.SphereGeometry(),mat);root.add(o);
 o.userData={surface:'plain',finish:'brass'};
 finishSurfaces(root,true);
 assert.ok(mat.envMap.isCubeTexture);assert.equal(mat.roughness,.31);assert.equal(mat.metalness,.5);
 finishSurfaces(root,false);assert.equal(mat.envMap,null);
});
