import {register} from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import '../tools/dom-stub.mjs';
register('./three-cdn-loader.mjs',import.meta.url);
const {livingSets}=await import('../engine/scenery.js');
const {finishSurfaces}=await import('../engine/surfaces.js');
const {sourceLighting}=await import('../engine/source-light.js');
const {createEffects}=await import('../engine/effects.js');
test('Material toggle restores authored roughness maps and shares procedural maps',()=>{
 const group=new T.Group(),orig=new T.Texture();
 for(let i=0;i<3;i++){
  const m=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());
  if(i===2)m.material.roughnessMap=orig;
  m.userData.surface='wood';group.add(m);
 }
 const [a,b,c]=group.children.map(o=>o.material);
 finishSurfaces(group,true);
 assert.ok(a.roughnessMap?.isDataTexture);assert.equal(a.roughnessMap,b.roughnessMap);
 assert.equal(c.roughnessMap,orig);finishSurfaces(group,false);
 assert.equal(a.roughnessMap,null);assert.equal(c.roughnessMap,orig);
});
test('Automatic shop lights switch with time, survive source filtering and leave no lights behind',()=>{
 const scene=new T.Scene(),sun=new T.DirectionalLight();scene.add(sun);
 const paint=sourceLighting(scene,sun),initial=scene.children.slice();
 const set=livingSets(scene,{objects:[]},new T.Group());
 const shot={environment:'custom',location:'warung',scenery:'warung',dressing:'balanced'};
 const frame=day=>set.frame(shot,0,true,false,day);
 assert.equal(frame('noon').userData.lamps.length,0);
 const root=frame('night');assert.equal(root.userData.lamps.length,3);
 paint({},'night',0,()=>assert.equal(scene.userData.directSources.length,4));
 assert.equal(frame('night'),root);
 frame('noon');assert.equal(root.parent,null);
 set.dispose();assert.deepEqual(scene.children,initial);
});
test('Shallow water refracts without reflections and seeks reproducibly',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera();
 const fx=createEffects(scene,{duration:3,effects:[{type:'water',start:0,end:3,size:2,depth:.36,reflection:0,position:[0,0,0]}]});
 function read(x){
  camera.position.set(x,2,3);fx.draw(1);fx.reflect(camera);
  return scene.children[0].children[0].material.map.image.data.slice();
 }
 const a=read(0);assert.notDeepEqual(read(2),a);assert.deepEqual(read(0),a);fx.dispose();
});
