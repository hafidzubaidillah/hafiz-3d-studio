import {register} from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
register('./three-cdn-loader.mjs',import.meta.url);
const {sourceLighting}=await import('../engine/source-light.js');
const {createEffects}=await import('../engine/effects.js');
const water={type:'water',position:[0,0,0],size:3,depth:2,start:0,end:5};
const fire={type:'fire',position:[6,1,-2],size:2,start:0,end:5};
test('Animated surfaces are deterministic on seek and change with daylight and contact',()=>{
 const scene=new T.Scene(),fx=createEffects(scene,{duration:5,effects:[water,fire]});
 const pool=scene.children[0].children[0],tongue=scene.children[1].children[1];
 const sample=(t,period='noon')=>{
  fx.draw(t,period);
  return [pool.material.map.image.data.slice(),pool.geometry.attributes.position.array.slice(),tongue.material.map.image.data.slice()];
 };
 const a=sample(.75),b=sample(1.11);
 for(const [i,bytes] of a.entries())assert.notDeepEqual(bytes,b[i]);
 assert.deepEqual(a,sample(.75));
 assert.notDeepEqual(a[0],sample(.75,'night')[0]);
 const root=new T.Group();
 fx.immerse(.75,new Map([['hafiz',{root,joints:{}}]]));
 const wake=sample(.75);assert.notDeepEqual(a[0],wake[0]);assert.notDeepEqual(a[1],wake[1]);
 let freed=0;
 for(const m of [pool,tongue])m.material.map.addEventListener('dispose',()=>freed++);
 fx.dispose();assert.equal(freed,2);
});
test('Direct lighting keeps flame in world space until extinguished',()=>{
 const scene=new T.Scene(),sun=new T.DirectionalLight();scene.add(sun);
 const fx=createEffects(scene,{duration:5,effects:[fire,{...fire,type:'splash',start:2}]});
 const draw=sourceLighting(scene,sun),bulb=scene.getObjectByName('Fire').children[0];
 for(const t of [1,3,1]){
  fx.draw(t);
  draw({},'night',t,()=>{
   const lights=scene.userData.directSources;
   assert.equal(lights.length,t===1?2:1);
   if(t===1){
    assert.ok(bulb.visible&&lights[1].intensity>0);
    assert.deepEqual(lights[1].position.toArray(),[6,2.06,-2]);
   }
  });
  assert.equal(scene.userData.directSources,undefined);
 }
 fx.dispose();
});
