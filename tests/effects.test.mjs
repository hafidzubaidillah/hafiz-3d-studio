import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import * as T from 'three';
import '../tools/dom-stub.mjs';
import {compileStory} from '../engine/story.js';
import {validateActing} from '../engine/acting.js';
register('./three-cdn-loader.mjs',import.meta.url);
const {validateEffects,createEffects}=await import('../engine/effects.js');
const {hafizChibi}=await import('../engine/hafiz-chibi.js');
const e={start:.1,end:1.8,type:'splash',position:[1,0,0]};
test('effects seek exactly and release resources',()=>{
 const scene=new T.Scene(),effects=['splash','rain','ripple','puddle','steam','dust','sparkle'].map(type=>({...e,type}));
 const fx=createEffects(scene,{duration:2,effects});
 const sample=t=>{fx.draw(t);return scene.children.map(o=>Array.from(o.instanceMatrix.array))};
 const a=sample(.83);assert.equal(a.length,7);assert.ok(a.flat().every(Number.isFinite));
 assert.notDeepEqual(a,sample(1.1));assert.deepEqual(a,sample(.83));
 fx.draw(1.8);assert.ok(scene.children.every(o=>!o.visible));
 fx.dispose();assert.equal(scene.children.length,0);
});
test('effect intervals compile per scene and reject invalid settings',()=>{
 const scene={location:'l',duration:2,shots:[{start:0,end:2}],effects:[e]};
 const p=compileStory({title:'water',format:'hafiz-story-v1',locations:[{id:'l',objects:[]}],scenes:[{...scene,id:'a'},{...scene,id:'b'}]});
 assert.equal(p.effects[1].start,2.1);validateEffects(p);
 for(const v of [{count:257},{position:[NaN,0,1]},{color:'blue'},{type:'constructor'},{start:-1},{end:3},{size:0}]){
  assert.throws(()=>validateEffects({duration:2,effects:[{...e,...v}]}));
 }
 assert.throws(()=>validateEffects({duration:2,effects:Array(17).fill({...e,count:256})}));
});
test('face accents work independently of body transforms and speech',()=>{
 const a=hafizChibi(),clip={start:0,end:1,faceIntensity:1};
 for(const expr of ['sad','happy','surprised','confused','angry','panic','smirk','laugh']){
  a.pose(.4,'idle',expr);const q=a.joints.head.quaternion.clone();
  a.speak(.32);a.accent(.4,clip);assert.ok(q.equals(a.joints.head.quaternion));
 }
 assert.throws(()=>validateActing({performance:[{faceIntensity:1.1}]}));
});
