import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import '../tools/dom-stub.mjs';
import {expressiveAct,validateActing,actingBlocked} from '../engine/acting.js';
import {compileTracks,applyTracks,snapshotPose} from '../engine/animation-engine.js';
import {compileStory} from '../engine/story.js';
register('./three-cdn-loader.mjs',import.meta.url);
const {hafizChibi}=await import('../engine/hafiz-chibi.js');
const {registry}=await import('../engine/registry.js');
const assertFinite=a=>assert.ok(a.every(Number.isFinite));
test('expressive gestures are seek-safe, distinct and preserve root and feet on every registered rig',()=>{
 for(const style of registry){
  const a=hafizChibi('default',style),actors=new Map([['hafiz',a]]),reset=snapshotPose(a),styles=['explain','shrug','recoil','laugh','insist','think','celebrate','listen'];
  function frame(t,gesture,block=false,intensity=1){
   reset();a.pose(t,'idle','neutral');a.secondary(t,'idle');
   const clip={start:0,end:2,action:'idle',actingGesture:gesture,intensity,position:[0,0,0]},owners=new Map([['hafiz',{clip,owner:'procedural',action:'idle'}]]);
   expressiveAct(actors,owners,t,block?[{start:0,end:2,actor:'hafiz'}]:[]);
   a.root.updateMatrixWorld(true);
   const m=keys=>keys.flatMap(k=>a.joints[k].matrixWorld.toArray());
   return {feet:m(['root','pelvis','leftFoot','rightFoot']),upper:m(['spine','head','leftHand','rightHand'])};
  }
  const unique=new Set();
  for(const gesture of styles){
   for(let i=0;i<=20;i++){
    const t=i/10,result=frame(t,gesture),base=frame(t,gesture,false,0);
    assert.deepEqual(result.feet,base.feet);assertFinite(result.upper);
    assert.deepEqual(frame(t,gesture,true),base);
    assert.deepEqual(frame(t,gesture),result);
   }
   unique.add(JSON.stringify(frame(.74,gesture).upper));
  }
  assert.equal(unique.size,styles.length);
 }
});
test('dialogue adds an expressive performance even without a clip; gaze, protected owners and zero intensity are respected',()=>{
 const a=hafizChibi(),actors=new Map([['hafiz',a]]),reset=snapshotPose(a),shot={start:0,end:3,motion:'idle'};
 const cue={actor:'hafiz',start:0,end:2,text:'Lihat!'};const owners=new Map([['hafiz',{owner:'shot',action:'idle',clip:null}]]);
 reset();a.pose(.6,'idle','neutral');const before=a.joints.rightArm.rotation.x;
 expressiveAct(actors,owners,.6,[],cue,shot);assert.notEqual(a.joints.rightArm.rotation.x,before);
 assert.ok(actingBlocked('hafiz',{owner:'dance'},.5));assert.ok(actingBlocked('hafiz',{owner:'pivot'},.5));assert.ok(actingBlocked('hafiz',{action:'reach'},.5));
 assert.throws(()=>validateActing({acting:'bad'}));assert.throws(()=>validateActing({performance:[{actingGesture:'bad'}]}));
});
test('additive upper-body tracks are time-local and protected; absolute tracks win',()=>{
 const a=hafizChibi(),reset=snapshotPose(a),objects={traverse(){}},tr={target:'hafiz.head',property:'rotation',mode:'additive',keys:[{time:0,value:[0,0,0]},{time:.5,value:[.2,0,0]},{time:1,value:[0,0,0]}]},repeat={...tr,keys:tr.keys.map(k=>({...k,time:k.time+1}))};
 const tracks=compileTracks([tr,repeat],objects,a,2);
 for(const [t,x] of [[0,0],[.5,.2],[1,0],[1.5,.2],[2,0],[.5,.2]]){
  reset();a.joints.head.rotation.set(0,0,0);applyTracks(tracks,t);assert.equal(a.joints.head.rotation.x,x);
 }
 reset();a.joints.head.rotation.set(0,0,0);applyTracks(tracks,.5,()=>true);assert.equal(a.joints.head.rotation.x,0);
 for(const t of [[tr,tr],[{...tr,target:'hafiz.leftFoot'}],[{...tr,keys:[tr.keys[0],{time:.5,value:[1,0,0]},tr.keys[2]]}],[{...tr,keys:tr.keys.slice(0,2)}]])assert.throws(()=>compileTracks(t,objects,a,2));
 const abs={...tr,mode:'absolute',keys:[{time:0,value:[.35,0,0]}]};
 applyTracks(compileTracks([tr,abs],objects,a,2),.5);assert.equal(a.joints.head.rotation.x,.35);
 const s={id:'s',location:'l',duration:1,shots:[{start:0,end:1}],tracks:[tr]};
 const q=compileStory({format:'hafiz-story-v1',title:'Test',acting:'expressive',locations:[{id:'l',objects:[]}],scenes:[s,{...s,id:'s2'}]});
 assert.equal(q.acting,'expressive');assert.equal(q.tracks[1].keys[0].time,1);assert.equal(compileTracks(q.tracks,objects,a,2).length,2);
});
