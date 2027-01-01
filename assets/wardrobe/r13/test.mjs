import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {AnimationMixer} from 'three'
import {wardrobe,looks} from './wardrobe.mjs'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:256,height:256})
for(const label of ['Sky','Rose']){
 const src=readFileSync(process.argv[2]+'/models/'+label+'.glb')
 const bytes=wardrobe(src,label,readFileSync(new URL('./tile.png',import.meta.url)))
 const original=JSON.parse(src.subarray(20,20+src.readUInt32LE(12)))
 const meta=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+new DataView(bytes.buffer).getUint32(12,true))))
 assert.equal(meta.images.length,original.images.length+1)
 const start=28+src.readUInt32LE(12)
 assert.deepEqual(src.subarray(start),Buffer.from(bytes.subarray(28+new DataView(bytes.buffer).getUint32(12,true),bytes.length-meta.buffers[0].byteLength+src.length-start)))
 const {scene,animations}=await new GLTFLoader().parseAsync(bytes.buffer,'')
 assert.equal(animations.length,looks.length+1)
 const sets=looks.map(([key])=>scene.getObjectByName('Set_'+key))
 const pivot=scene.getObjectByName("Hujan_Pivot")
 const head=scene.getObjectByName(label==="Sky"?"Head":"Head001")
 assert(pivot&&head)
 assert.equal(pivot.parent,sets[9])
 const mixer=new AnimationMixer(scene)
 for(const [k,clip] of animations.entries()){
  mixer.stopAllAction()
  mixer.clipAction(clip).play()
  assert.equal(clip.duration,k?6:24)
  for(let frame=0;frame<clip.duration*24;frame++){
   const t=frame/24
   mixer.setTime(t)
   const expected=k?k-1:Math.floor(t/1.6+1e-6)
   if(expected===9)assert(pivot.quaternion.equals(head.quaternion))
   assert.deepEqual(sets.filter(o=>o.scale.x>.5).map(o=>o.name),['Set_'+looks[expected][0]],clip.name+' '+frame)
  }
 }
 scene.traverse(o=>{
  if(!o.isMesh)return
  for(const attr of Object.values(o.geometry.attributes))assert(attr.array.every(Number.isFinite))
  assert(o.geometry.index.array.every(i=>i<o.geometry.attributes.position.count))
 })
 console.log(label,animations.length,'clips passed',bytes.length,'bytes')
}
