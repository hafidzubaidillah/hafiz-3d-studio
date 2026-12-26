import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import '../tools/dom-stub.mjs';
import {registry,castProfile,checkRoster} from '../engine/registry.js';
import {validateCast} from '../engine/cast.js';
import {validateActing,applyPoseTargets} from '../engine/acting.js';
import {snapshotPose} from '../engine/animation-engine.js';
import {compileStory} from '../engine/story.js';
register('./three-cdn-loader.mjs',import.meta.url);
const {hafizChibi}=await import('../engine/hafiz-chibi.js');
const base={universe:'hafiz-v1',motionRig:'articulated',shots:[]};
const guest={id:'seller',npc:{cut:'hijab',scarf:'#128074'},wardrobe:{style:'apron',top:'#ffeeaa'}};
test('independent NPC profiles and registry identity lock',()=>{
 const cast=Array.from({length:30},(_,i)=>({...guest,id:'guest_'+i}));
 checkRoster(validateCast({...base,cast}));
 assert.equal(new Set(cast.map(c=>castProfile(c).id)).size,30);
 assert.throws(()=>validateCast({...base,cast:[...cast,guest]}));
 for(const bad of [{...guest,identity:'HAFIZ_001'},{...guest,npc:{cut:'x'}},{...guest,npc:{cut:'crop',height:2}},{...guest,wardrobe:{style:'shirt',skin:'#112233'}},{...guest,outfit:'sport'}])
  assert.throws(()=>checkRoster({...base,cast:[bad]}));
 const wardrobe={style:'hoodie',top:'#306060'};
 assert.deepEqual(compileStory({...base,wardrobe,title:'Test',format:'hafiz-story-v1',locations:[{id:'home',objects:[]}],scenes:[{id:'a',duration:1,location:'home',shots:[{start:0,end:1}]}]}).wardrobe,wardrobe);
});
test('four wardrobe styles preserve the hero rig and all registered identities',()=>{
 const before=JSON.stringify(registry);
 for(const profile of [null,...registry.slice(1),castProfile(guest)]){
  const original=hafizChibi('default',profile);
  for(const style of ['blazer','apron','shirt','hoodie']){
   const a=hafizChibi('default',profile,{style,top:'#889900',pants:'#102030',shoes:'#554433'});
   assert.equal(a.root.userData.identity,original.root.userData.identity);
   assert.deepEqual(Object.keys(a.joints),Object.keys(original.joints));
   assert.equal(a.root.getObjectByName('shirt').material.color.getHexString(),'889900');
   a.pose(.3,'walk','happy');a.root.updateMatrixWorld(true);
   for(const j of Object.values(a.joints))assert.ok(j.matrixWorld.elements.every(Number.isFinite));
  }
 }
 assert.equal(JSON.stringify(registry),before);
});
test('sparse pose anchors at waist, fades, preserves feet and respects hand ownership',()=>{
 const a=hafizChibi(),reset=snapshotPose(a),actors=new Map([['hafiz',a]]);
 const clip={action:'idle',start:0,end:2,pose:{rightArm:[-1,0,1.2],spine:[.24,.1,0]}};
 const owners=new Map([['hafiz',{clip,action:'idle',owner:'procedural'}]]);
 validateActing({performance:[clip]});
 for(const pose of [{leftFoot:[0,0,0]},{head:[1,0,0]},{spine:[.6,0,0]},{}])assert.throws(()=>validateActing({performance:[{...clip,pose}]}));
 for(const t of [0,.5,2,.5]){
  reset();a.root.updateMatrixWorld(true);const foot=a.joints.leftFoot.matrixWorld.clone();
  applyPoseTargets(actors,owners,t);a.root.updateMatrixWorld(true);
  assert.ok(a.joints.leftFoot.matrixWorld.equals(foot));
  assert.equal(a.joints.rightArm.rotation.x,t===.5?-1:0);
 }
 reset();applyPoseTargets(actors,owners,.5,[{actor:'hafiz',start:0,end:1}]);assert.equal(a.joints.rightArm.rotation.x,0);
});
