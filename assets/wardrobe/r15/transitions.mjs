// Independent subframe regression on the two GLBs ready for packaging.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {AnimationMixer,LoopOnce,Vector3} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {clips,step,distance,joints} from './motion.mjs'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1})
const [dir]=process.argv.slice(2)
let drift=0,lowest=0,maxSpeed=0,maxAcceleration=0,checks=0
for(const actor of ['Sky','Rose']){
 const bytes=readFileSync(dir+'/models/'+actor+'.glb')
 const {scene,animations}=await new GLTFLoader().parseAsync(new Uint8Array(bytes).buffer,'')
 const mixer=new AnimationMixer(scene),root=scene.getObjectByName('Root')
 const feet=['L','R'].map(k=>scene.getObjectByName('Foot_'+k))
 const rest=feet.map(f=>f.getWorldPosition(new Vector3()))
 const pose=(name,t)=>{
  mixer.stopAllAction()
  mixer.clipAction(animations.find(a=>a.name===name)).setLoop(LoopOnce,1).play().clampWhenFinished=true
  mixer.setTime(t);scene.updateMatrixWorld(true)
  return joints.map(n=>scene.getObjectByName(n).matrix.clone())
 }
 const same=(a,b)=>a.forEach((m,i)=>m.elements.forEach((v,j)=>assert(Math.abs(v-b[i].elements[j])<1e-5)))
 same(pose('Duduk',2),pose('Berdiri',0))
 same(pose('Berdiri',2),pose('Duduk',0))
 same(pose('Kursi',0),pose('Kursi',5))
 for(const name of ['Jalan','Lari','Kursi','Rangkaian']){
  const duration=clips[name]
  pose(name,0)
  const start=root.position.z
  let prev=start,speed=0,flight=0,left=false,right=false
  for(let k=1;k<=Math.round(duration*120);k++){
   const t=k/120
   mixer.setTime(t);scene.updateMatrixWorld(true)
   const next=(root.position.z-prev)*120
   assert(next>=-1e-4)
   if(k%2)maxAcceleration=Math.max(maxAcceleration,Math.abs(next-speed)*60)
   maxSpeed=Math.max(maxSpeed,next);prev=root.position.z;speed=next
   const x=scene.getObjectByName('Pelvis').position.x
   left ||= x>.015;right ||= x<-.015
   let air=0
   for(const [i,f] of feet.entries()){
    const p=f.getWorldPosition(new Vector3()),q=step(name,t,i?-1:1)
    lowest=Math.min(lowest,p.y-rest[i].y)
    if(p.y>rest[i].y+.001)air++
    if(!q.y){
     drift=Math.max(drift,p.distanceTo(rest[i].clone().add(new Vector3(0,0,q.z+start))))
     checks++
    }
   }
   if(air===2)flight++
  }
  assert(Math.abs(prev-start-distance(name))<1e-5)
  if(distance(name))assert(left&&right)
  assert.equal(flight>0,['Rangkaian','Lari'].includes(name))
  console.log(actor,name,'metres',prev-start,'air samples',flight)
 }
}
console.log({checks,drift,lowest,maxSpeed,maxAcceleration})
assert(drift<.001&&lowest>-.001&&maxAcceleration<10)
