import {register} from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
register('./three-cdn-loader.mjs',import.meta.url);
const {sourceLighting,validateSources,dimmer}=await import('../engine/source-light.js');
const lamp={position:[2,3,-1],power:18,range:6,keys:[[0,0],[2,1]]};
test('lamp timing is repeatable on seek and invalid fixtures fail preflight',()=>{
 const check=sources=>validateSources({shots:[{start:4,end:6,sources}]});
 check({lamps:[lamp]});
 for(const cfg of [{direction:[1,0,1]},{skyPower:-1},{lamps:Array(5).fill(lamp)},...[
  {range:0},{power:Infinity},{keys:[[1,0],[1,1]]},{keys:[[3,1]]},{color:'blue'}
 ].map(x=>({lamps:[{...lamp,...x}]}))])assert.throws(()=>check(cfg));
 assert.deepEqual([3,1,0].map(t=>dimmer(lamp.keys,t)),[1,.5,0]);
});
test('camera position cannot move sources and legacy lights recover even on error',()=>{
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(),sun=new T.DirectionalLight(),fill=new T.PointLight();
 const ambient=new T.HemisphereLight(),map=new T.Texture(),mat=new T.MeshStandardMaterial({envMap:map});
 scene.environment=map;
 scene.add(cam,ambient,sun,new T.Mesh(new T.BoxGeometry(),mat));cam.add(fill);
 const draw=sourceLighting(scene,sun);
 for(const x of [1,6]){
  cam.position.x=x;
  assert.throws(()=>draw({skyPower:0,lamps:[lamp]},'night',1,()=>{
   const [key,bulb]=scene.userData.directSources;
   assert.equal(key.intensity,0);assert.equal(bulb.intensity,9);
   assert.deepEqual(bulb.getWorldPosition(new T.Vector3()).toArray(),lamp.position);
   assert.equal(fill.visible,false);assert.equal(ambient.visible,false);
   assert.equal(scene.environment,null);assert.equal(mat.envMapIntensity,0);
   throw Error('draw interrupted');
  }),/draw interrupted/);
  assert.ok(fill.visible&&ambient.visible);assert.equal(scene.environment,map);
  assert.equal(mat.envMapIntensity,1);assert.equal(scene.userData.directSources,undefined);
  assert.equal(sun.intensity,1);assert.ok(scene.children.filter(o=>o.isPointLight).every(o=>!o.visible));
 }
});
