import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {AnimationMixer,LoopOnce} from 'three'
import {readFileSync} from 'node:fs'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1})
export async function actor(bytes){
 const glb=await new GLTFLoader().parseAsync(new Uint8Array(bytes).buffer,'')
 const root=glb.scene,mixer=new AnimationMixer(root)
 let active
 return {root,sample(t,name='Rangkaian'){
  if(active!==name){
   mixer.stopAllAction()
   mixer.clipAction(glb.animations.find(c=>c.name===name)).setLoop(LoopOnce,1).play().clampWhenFinished=true
   active=name
  }
  mixer.setTime(t);root.updateMatrixWorld(true)
 }}
}
