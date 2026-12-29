import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import * as T from 'three';
register('./three-cdn-loader.mjs',import.meta.url);
const {reflectionPass}=await import('../engine/water-reflection.js');
const {createEffects,validateEffects}=await import('../engine/effects.js');
const water={type:'water',position:[0,0,0],size:2,depth:1,start:0,end:4};
function setup(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.01,100);
 camera.position.set(0,2,2);
 const cube=new T.Mesh(new T.BoxGeometry(.5,.5,.5),new T.MeshBasicMaterial({color:0xff0000}));
 cube.position.set(0,2,0);scene.add(cube);
 return {scene,camera,cube};
}
test('Mirrored projection hits exact pool coordinates and clips underwater geometry',()=>{
 const {scene,camera,cube}=setup(),capture=reflectionPass();
 const at=(x,y)=>capture(scene,camera,[0,0,0],2,80).pixels[4*(80*y+x)];
 // Ray from (0,-2,2) to (0,2,0) crosses y=0 at (0,0,1).
 assert.equal(at(40,20),255);assert.equal(at(40,60),0);
 camera.position.x=2;assert.equal(at(60,20),255);assert.equal(at(40,20),0);
 cube.position.set(1,-.5,1);assert.ok(!capture(scene,camera,[0,0,0],2,80).pixels.some((x,i)=>i%4===0&&x>0));
 camera.position.y=-1;assert.equal(capture(scene,camera,[0,0,0],2,80),null);
});
test('Changing camera or seeking does not accumulate reflections or mutate the scene',()=>{
 const {scene,camera,cube}=setup();
 const fx=createEffects(scene,{duration:4,effects:[water,{...water,reflection:0}]});
 const surface=scene.children[1].children[0],read=()=>surface.material.map.image.data.slice();
 fx.draw(1);const plain=read();fx.reflect(camera);const first=read();
 assert.notDeepEqual(first,plain);fx.reflect(camera);assert.deepEqual(first,read());
 camera.position.x=2;fx.reflect(camera);assert.notDeepEqual(first,read());
 camera.position.x=0;fx.draw(3);fx.reflect(camera);fx.draw(1);fx.reflect(camera);assert.deepEqual(first,read());
 camera.position.y=-1;fx.reflect(camera);assert.deepEqual(plain,read());
 assert.ok(scene.children.every(o=>o.visible));assert.equal(cube.position.y,2);fx.dispose();
});
test('Reflection is optional, bounded and only applies to water',()=>{
 for(const reflection of [NaN,-1,2,null,true])assert.throws(()=>validateEffects({duration:4,effects:[{...water,reflection}]}));
 assert.throws(()=>validateEffects({duration:4,effects:[{...water,type:'puddle',reflection:.4}]}));
 const scene=new T.Scene(),fx=createEffects(scene,{duration:4,effects:[{...water,reflection:0}]});
 fx.draw(1);fx.reflect(null);fx.dispose();
});
