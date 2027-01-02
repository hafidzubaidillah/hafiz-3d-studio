import assert from 'node:assert/strict'
import {AnimationMixer,Vector3} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {switchTo,evaluate} from './blend.mjs'
import {joints} from './motion.mjs'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1})
let count=0,drift=0
for(const label of ['Sky','Rose']){
 const data=readFileSync(process.argv[2]+'/models/'+label+'.glb')
 const {scene:root,animations:clips}=await new GLTFLoader().parseAsync(new Uint8Array(data).buffer,'')
 const bones=joints.map(n=>root.getObjectByName(n)),guide=root.getObjectByName('SeatGuide')
 const actor={bones,root,clips,mixer:new AnimationMixer(root)}
 const feet=['L','R'].map(s=>root.getObjectByName('Foot_'+s))
 const ankle=f=>f.getWorldPosition(new Vector3()).sub(bones[0].getWorldPosition(new Vector3()))
 const rest=feet.map(ankle)
 const pose=()=>{
  root.updateMatrixWorld(true)
  const out=bones.slice(1).flatMap(b=>b.matrix.toArray())
  out.push(guide.scale.y)
  root.traverse(o=>{if(o.morphTargetInfluences)out.push(...o.morphTargetInfluences)})
  return out
 }
 const equal=(a,b)=>assert(a.every((x,i)=>Math.abs(x-b[i])<1e-5))
 for(const a of clips)for(const b of clips){
  if(a===b)continue
  switchTo(actor,a.name,false)
  evaluate(actor,a.name==='Kursi'?2.5:a.duration*.6,1)
  const before=pose()
  switchTo(actor,b.name)
  evaluate(actor,0,0)
  equal(before,pose())
  for(let i=1;i<=30;i++){
   evaluate(actor,.45*i/30,i/30)
   assert(pose().every(Number.isFinite))
   if(a.name==='Kursi'&&b.name==='Netral')feet.forEach((f,k)=>{drift=Math.max(drift,ankle(f).distanceTo(rest[k]))})
  }
  const after=pose()
  switchTo(actor,b.name,false)
  evaluate(actor,.45,1)
  equal(after,pose())
  count++
 }
 switchTo(actor,'Berdiri')
 evaluate(actor,.26,.53)
 const midway=pose()
 switchTo(actor,'Raih')
 evaluate(actor,0,0)
 equal(midway,pose())
}
console.log({count,drift})
assert(count===264&&drift<.00001)
