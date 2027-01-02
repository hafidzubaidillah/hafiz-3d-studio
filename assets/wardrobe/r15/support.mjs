import {BoxGeometry} from 'three'
import {clips,distance} from './motion.mjs?v=15.1'

// A removable seat reference, outside the skeleton. Its top is 218 mm above ground.
export function support(g,add){
 const box=new BoxGeometry(.45,.218,.312).toNonIndexed()
 box.translate(0,.109,0);box.computeBoundingBox()
 const pos=box.attributes.position,norm=box.attributes.normal
 const POSITION=add(pos.array,'VEC3',pos.count,{min:box.boundingBox.min.toArray(),max:box.boundingBox.max.toArray()})
 const NORMAL=add(norm.array,'VEC3',norm.count)
 box.dispose()
 const material=g.materials.push({name:'SeatSurface',pbrMetallicRoughness:{
  baseColorFactor:[.095,.32,.34,1],metallicFactor:0,roughnessFactor:.8}})-1
 const mesh=g.meshes.push({name:'SeatGuide',primitives:[{attributes:{POSITION,NORMAL},material}]})-1
 const index=g.nodes.push({name:'SeatGuide',mesh,scale:[0,0,0]})-1
 g.scenes[0].nodes.push(index)
 return function animate(name,times,track){
  if(!['Duduk','Berdiri','Kursi','Rangkaian'].includes(name))return
  const z=distance(name)/2-.274
  track('SeatGuide','translation',times.flatMap(()=>[0,0,z]))
  track('SeatGuide','scale',times.flatMap(t=>{
   const u=name==='Rangkaian'?Math.max(0,Math.min(1,(t-clips[name]+5.9)/.85)):1
   return u>0?[1,u*u*(3-2*u),1]:[0,0,0]
  }))
 }
}
