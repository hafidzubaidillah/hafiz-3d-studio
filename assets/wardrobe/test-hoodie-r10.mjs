import fs from 'node:fs'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as T from 'three'
import {bakeHoodie,dressPose} from './hoodie-r10.mjs'
import assert from 'node:assert/strict'
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:256,height:256})
for(const name of ['Sky','Rose']){
 const file=new Uint8Array(fs.readFileSync(process.argv[2]+'/models/'+name+'.glb'))
 for(const [i,data] of [file,bakeHoodie(file)].entries()){
  const g=await new GLTFLoader().parseAsync(data.buffer,'')
  const mixer=new T.AnimationMixer(g.scene)
  mixer.clipAction(g.animations[0]).play()
  let hand,zip
  g.scene.traverse(o=>{
   if(o.isMesh&&o.name.startsWith('Part_HandR'))hand=o
   if(o.isMesh&&o.material.name.endsWith('Hoodie Zip'))zip=o
  })

  const gap=[]
  for(let t=0;t<288;t++){
   const u=t<=144?t:i?dressPose(t-144):288-t
   if(u<24||u>47)continue
   mixer.setTime(t/24);g.scene.updateMatrixWorld(true)
   const center=new T.Vector3(),v=new T.Vector3()
   for(let j=210;j<265;j++)center.add(zip.getVertexPosition(j,v))
   center.divideScalar(55).applyMatrix4(zip.matrixWorld)


   const p=hand.worldToLocal(center),geo=hand.geometry,tri=new T.Triangle()
   let min=Infinity
   for(let j=0;j<geo.index.count;j+=3){
    tri.setFromAttributeAndIndices(geo.attributes.position,...geo.index.array.subarray(j,j+3))
    min=Math.min(min,tri.closestPointToPoint(p,v).distanceTo(p))
   }
   gap.push(min*1000)
  }
  console.log(name,i?'R10':'R9',gap.length,'samples, max mm',Math.max(...gap))
  if(i){
   assert.equal(gap.length,57)
   assert.ok(Math.max(...gap)<5)
   for(const clip of g.animations){
    assert.equal(clip.duration,clip.name==='Ganti'?12:6)
    for(const track of clip.tracks)assert.ok(track.values.every(Number.isFinite))
   }
   const [full,off,on]=g.animations
   for(const [j,track] of full.tracks.entries()){
    const values=track.values,stride=track.getValueSize()
    assert.deepEqual(values.slice(0,145*stride),off.tracks[j].values)
    assert.deepEqual(values.slice(144*stride),on.tracks[j].values)
    for(let k=0;k<stride;k++)assert.ok(Math.abs(values[k]-values[288*stride+k])<1e-5)
   }
  }
 }
}
