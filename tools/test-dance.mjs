import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from 'three';
async function load(file){
 const code=(await readFile('engine/'+file+'.js','utf8')).replace('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',import.meta.resolve('three'));
 return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
}
const {hafizChibi}=await load('hafiz-chibi'),{registry}=await load('registry'),{dancePose,validateDance}=await load('dance');
const {makeBeat,detectBeat}=await load('rhythm');
const {snapshotPose}=await load('animation-engine');
let error=0,count=0,maxDelta=0;
for(const [i,c] of registry.entries()){
 const a=hafizChibi('default',i?c:null),reset=snapshotPose(a);
 for(const style of ['mix','step','kick','point','groove']){
  const clip={actor:'hafiz',action:'dance',style,bpm:120,mirror:i%2===1,start:0,end:8,position:[0,0,0]};
  const proj={performance:[clip],universe:'hafiz-v1',motionRig:'articulated'};
  validateDance(proj);
  const old=[null,null];
  for(let n=0;n<=240;n++){
   const t=n/30;
   reset();a.pose(t,'idle','happy');a.secondary(t,'dance');
   const feet=dancePose(a,clip,t);
   a.root.updateMatrixWorld(true);
   for(const [k,side] of ['left','right'].entries()){
    const f=a.joints[side+'Foot'],pos=f.getWorldPosition(new T.Vector3()).divideScalar(c.height);
    if(old[k])maxDelta=Math.max(maxDelta,old[k].distanceTo(pos));
    old[k]=pos;
    const {x,z,h}=feet[k];
    error=Math.max(error,pos.distanceTo(new T.Vector3(x,.145+h,z)));
    if(h<1e-6){assert(f.getWorldQuaternion(new T.Quaternion()).angleTo(new T.Quaternion())<1e-5);count++}
   }
  }
  assert.throws(()=>validateDance({...proj,performance:[{...clip,bpm:10}]}));
 }
}
console.log({error,count,maxDelta});assert(error<1e-5);assert(maxDelta<.18);
for(const bpm of [80,90,96,100,112,120,128,140,156,170]){
 const wave=makeBeat(bpm);
 const test=detectBeat({getChannelData:()=>wave,sampleRate:48000});
 assert.equal(test.bpm,bpm);assert(test.offset<.03)
}
assert.equal(detectBeat({getChannelData:()=>new Float32Array(240000),sampleRate:48000}),null);
console.log('10 tempos, silence, range checks OK');
