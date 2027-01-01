import fs from 'node:fs'
import assert from 'node:assert/strict'
import {portrait} from './portrait.mjs'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:2048,height:2048})
for(const name of ['Sky','Rose']){
 const source=fs.readFileSync(process.argv[2]+'/models/'+name+'.glb')
 const png=fs.readFileSync(new URL(name+'.png',import.meta.url))
 const result=portrait(source,name,png)
 const loader=new GLTFLoader()
 const a=await loader.parseAsync(new Uint8Array(source).buffer,'')
 const b=await loader.parseAsync(result.buffer,'')
 assert.deepEqual(a.animations.map(c=>c.name),['Ganti','LepasHoodie','PakaiHoodie'])
 for(const [j,clip] of a.animations.entries()){
  assert.equal(clip.duration,b.animations[j].duration)
  for(const [k,track] of clip.tracks.entries()){
   const dest=b.animations[j].tracks[k]
   assert.deepEqual(dest.times,track.times)
   assert.deepEqual(dest.values,track.values)
  }
 }
 let changes=0
 b.scene.traverse(o=>{
  if(!o.isMesh||!o.name.startsWith('Poni'))return
  const {position,normal}=o.geometry.attributes
  assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite))
  assert.notDeepEqual(position.array,a.scene.getObjectByName(o.name).geometry.attributes.position.array)
  changes++
 })
 assert.equal(changes,name==='Sky'?14:9)
 console.log(name,changes,'fringe meshes changed; animation tracks identical')
}
