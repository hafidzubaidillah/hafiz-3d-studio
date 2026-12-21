// Run from repo root with Node 20+ and three@0.160.0 installed locally.
// node tools/export-cast.mjs output/models
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
const out=process.argv[2]||'output/models';
await fs.mkdir(out,{recursive:true});
async function localModule(file){
 const code=(await fs.readFile(file,'utf8')).replace('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',import.meta.resolve('three'));
 return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
}
const {hafizChibi}=await localModule('engine/hafiz-chibi.js');
const {registry}=await localModule('engine/registry.js');
globalThis.FileReader??=class {
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
};
function inspect(root){
 root.updateMatrixWorld(true);
 let skins=0;
 root.traverse(m=>{
  if(!m.isSkinnedMesh)return;
  skins++;assert.equal(m.skeleton.bones.length,15);
  const a=m.geometry.attributes;
  let blended=0;
  for(let i=0;i<a.position.count;i++){
   const w=new T.Vector4().fromBufferAttribute(a.skinWeight,i);
   const idx=new T.Vector4().fromBufferAttribute(a.skinIndex,i);
   assert(Math.abs(w.x+w.y+w.z+w.w-1)<1e-5);
   assert(idx.toArray().every(k=>k>=0&&k<15));
   if(w.x*w.y>0)blended++;
   const p=m.getVertexPosition(i,new T.Vector3());
   assert(p.toArray().every(Number.isFinite));
  }
  assert(blended>0);
 });
 assert.equal(skins,5);
 assert.deepEqual(Object.keys(root.getObjectByName('expression').morphTargetDictionary),['frown','smile']);
}
function clipFor(a,index){
 const tracks=[],times=[],frames=new Map();
 const nodes=[...a.skeleton.bones,...['leftEye','rightEye'].map(id=>a.root.getObjectByName(id))];
 for(let i=0;i<=90;i++){
  const t=i/30,phase=Math.min(1,Math.max(0,(t-.24*(index%3))/2.5))*2*Math.PI,w=(1-Math.cos(phase))*.5;
  times.push(t);
  a.pose(t,'idle','neutral');
  a.joints.rightArm.rotation.set(-.24*w,0,.14+1.22*w);
  a.joints.rightElbow.rotation.set(-.31*w,0,w*(.59+.22*Math.sin(phase*4)));
  a.joints.rightHand.rotation.z=.24*w*Math.sin(phase*4-.6);
  a.joints.leftArm.rotation.set(-.055*w,0,-.14);
  a.joints.head.rotation.set(.045*Math.sin(phase),.09*w,.064*w);
  a.secondary(t,'idle');
  a.skeleton.bones[1].rotation.set(0,-.04*w,0);
  a.skeleton.bones[1].position.y=.006*Math.sin(phase);
  for(const node of nodes){
   const prop=node.name.endsWith('Eye')?'scale':'quaternion';
   const key=node.name+'.'+prop;
   if(!frames.has(key))frames.set(key,[]);
   frames.get(key).push(...node[prop].toArray());
  }
  if(!frames.has('spine.position'))frames.set('spine.position',[]);
  frames.get('spine.position').push(...a.skeleton.bones[1].position.toArray());
 }
 for(const [key,values] of frames){
  const C=key.endsWith('.quaternion')?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
  const size=C===T.QuaternionKeyframeTrack?4:3;
  values.splice(-size,size,...values.slice(0,size));
  tracks.push(new C(key,times,values));
 }
 tracks.push(new T.NumberKeyframeTrack('expression.morphTargetInfluences',[0,1,2,3],[0,0,0,.95,0,.95,0,0]));
 return new T.AnimationClip('Salam',3,tracks);
}
for(const [i,c] of registry.entries()){
 const make=outfit=>hafizChibi(outfit,i?c:null);
 for(const outfit of ['default','school','sport','sleep']){
  const test=make(outfit);
  for(const angle of [0,.85,1.55]){
   test.joints.leftKnee.rotation.x=test.joints.rightKnee.rotation.x=angle;
   test.joints.leftElbow.rotation.x=test.joints.rightElbow.rotation.x=-angle;
   inspect(test.root);
  }
 }
 const clip=clipFor(make('default'),i),a=make('default');
 a.face('neutral',0,1);a.root.updateMatrixWorld(true);
 const bytes=await new GLTFExporter().parseAsync(a.root,{binary:true,trs:true,animations:[clip]});
 const gltf=await new GLTFLoader().parseAsync(bytes,'');
 assert.equal(gltf.animations[0].name,'Salam');
 const mixer=new T.AnimationMixer(gltf.scene);
 mixer.clipAction(gltf.animations[0]).play();
 for(const t of [0,.75,1.5,2.25,3]){
  mixer.setTime(t);inspect(gltf.scene);
  assert(Math.abs(gltf.scene.getObjectByName('rightArm').rotation.z-(.14+.61*(1-Math.cos(2*Math.PI*Math.min(1,Math.max(0,(t-.24*(i%3))/2.5))))))<.01);
 }
 await fs.writeFile(path.join(out,c.id+'.glb'),new Uint8Array(bytes));
 console.log('OK',c.id,bytes.byteLength);
}
