import {Quaternion} from 'three'
import {solve} from '../r14/motion.mjs?v=14.0'

// Work in pelvis space so the preview's tracking transform never enters IK.
function offsets(thigh,shin,foot){
 const a=shin.position.clone().applyQuaternion(thigh.quaternion)
 const q=thigh.quaternion.clone().multiply(shin.quaternion)
 const b=foot.position.clone().applyQuaternion(q)
 return {a,b,q,end:a.clone().add(b),sole:q.clone().multiply(foot.quaternion)}
}
function legBlend(actor,side){
 const [thigh,shin,foot]=['Thigh','Shin','Foot'].map(name=>actor.root.getObjectByName(name+'_'+side))
 const from=offsets(thigh,shin,foot)
 return w=>{
  const to=offsets(thigh,shin,foot)
  const goal=to.end.lerp(from.end,w),sole=to.sole.slerp(from.sole,w)
  return ()=>{
   const {a,b,q}=offsets(thigh,shin,foot)
   const [upper,lower]=solve(a.clone().setScalar(0),shin.position,foot.position,goal,a)
   const align=(v,axis,r)=>new Quaternion().setFromUnitVectors(v.normalize(),axis.clone().applyQuaternion(r).normalize())
   const knee=align(b,foot.position,lower).multiply(q)
   thigh.quaternion.premultiply(align(a,shin.position,upper))
   shin.quaternion.copy(thigh.quaternion).invert().multiply(knee)
   foot.quaternion.copy(knee).invert().multiply(sole)
  }
 }
}
// Capture the visible pose before replacing a clip, including an interrupted fade.
// Root travel is cancelled by the tracking camera. Store the seat relative to it.
export function capture(actor){
 const guide=actor.root.getObjectByName('SeatGuide')
 const startZ=actor.bones[0].position.z
 const feet=["L","R"].map(s=>legBlend(actor,s))
 const bones=actor.bones.slice(1).map(node=>({node,p:node.position.clone(),q:node.quaternion.clone()}))
 const shapes=[]
 actor.root.traverse(o=>{
  if(o.morphTargetInfluences)shapes.push([o,o.morphTargetInfluences.slice()])
 })
 const seat=guide.position.z-startZ,height=guide.scale.y
 return progress=>{
  const t=Math.min(1,Math.max(0,progress)),w=1-t*t*t*(10+t*(-15+6*t))
  if(w===0)return
  const solveLegs=w===1?[]:feet.map(leg=>leg(w))
  for(const {node,p,q} of bones){
   node.position.lerp(p,w)
   node.quaternion.slerp(q,w)
  }
  for(const apply of solveLegs)apply()
  for(const [o,values] of shapes)values.forEach((v,i)=>{
   o.morphTargetInfluences[i]+=w*(v-o.morphTargetInfluences[i])
  })
  const endZ=actor.bones[0].position.z
  if(height>0)guide.position.z=endZ+(guide.scale.y>0?(1-w)*(guide.position.z-endZ)+w*seat:seat)
  const y=guide.scale.y*(1-w)+height*w
  guide.scale.set(y?1:0,y,y?1:0)
 }
}

// Three's mixer skips constant tracks. Restore the unblended sample before
// advancing so corrections cannot accumulate on an unchanging joint.
export function restore(actor){
 actor.undo?.()
 actor.undo=null
}
export function switchTo(actor,name,fade=true){
 const start=fade?capture(actor):null
 restore(actor)
 actor.mixer.stopAllAction()
 actor.mixer.clipAction(actor.clips.find(c=>c.name===name)).reset().play()
 actor.fade=start
}
export function evaluate(actor,time,progress){
 restore(actor)
 actor.mixer.setTime(time)
 if(progress>=1)actor.fade=null
 if(!actor.fade)return
 const target=capture(actor)
 const guide=actor.root.getObjectByName('SeatGuide')
 const p=guide.position.clone(),scale=guide.scale.clone()
 actor.undo=()=>{target(0);guide.position.copy(p);guide.scale.copy(scale)}
 actor.fade(progress)
}
