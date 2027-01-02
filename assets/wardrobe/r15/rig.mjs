import {support} from './support.mjs?v=15.1'
import {rig as base,inspect} from '../r14/rig.mjs?v=14.0'
import {clips as previous} from '../r14/motion.mjs?v=14.0'
import {drape} from "./drape.mjs?v=15.2"
import {controller,seat,joints,clips} from './motion.mjs?v=15.1'
export {inspect}
export function rig(bytes,key,label){
 const input=base(bytes,key,label)
 const {doc:g,raw,array}=inspect(input),driver=controller(g.nodes),chunks=[raw]
 let size=raw.length
 function add(values,type,count,extra={}){
  const a=new Float32Array(values)
  const bufferView=g.bufferViews.push({buffer:0,byteOffset:size,byteLength:a.byteLength})-1
  size+=a.byteLength;chunks.push(new Uint8Array(a.buffer))
  return g.accessors.push({componentType:5126,bufferView,type,count,...extra})-1
 }
 const animateSeat=support(g,add)
 const lowers=g.nodes.filter(n=>n.skin!==undefined&&/Bottom|Skirt|Chino/.test(n.name))
 const skirt=key==='Ibadah'||(label==='Rose'&&['Sekolah','Santai','Kemeja','Batik','Jas','Lebaran','Varsity','Hoodie'].includes(key))
 for(const n of lowers){
  const mesh=g.meshes[n.mesh]
  mesh.weights=[0];mesh.extras={targetNames:['SeatedFold']}
  for(const pr of mesh.primitives){
   const {delta,min,max}=drape(array(pr.attributes.POSITION),skirt,key==='Sekolah'&&label==='Rose')
   pr.targets=[{POSITION:add(delta,'VEC3',delta.length/3,{min,max})}]
  }
 }
 for(const [name,duration] of Object.entries(clips)){
  if(previous[name])continue
  const frames=Math.round(duration*60)
  const times=Array.from({length:frames+1},(_,i)=>duration*i/frames)
  const samples=times.map(t=>driver.sample(name,t).local)
  const input=add(times,'SCALAR',times.length,{min:[0],max:[Math.fround(duration)]})
  const channels=[],samplers=[]
  function track(j,path,values){
   const output=add(values,path==='rotation'?'VEC4':'VEC3',times.length)
   channels.push({target:{node:g.nodes.findIndex(n=>n.name===j),path},sampler:samplers.push({input,output,interpolation:'LINEAR'})-1})
  }
  for(const j of ['Root','Pelvis'])track(j,'translation',samples.flatMap(s=>s[j].p.toArray()))
  for(const j of joints)track(j,'rotation',samples.flatMap(s=>s[j].q.toArray()))
  animateSeat(name,times,track)
  if(lowers.length){
   const output=add(times.map(t=>seat(name,t).depth),'SCALAR',times.length)
   const sampler=samplers.push({input,output,interpolation:'LINEAR'})-1
   for(const n of lowers)channels.push({target:{node:g.nodes.indexOf(n),path:'weights'},sampler})
  }
  g.animations.push({name,channels,samplers})
 }
 g.buffers[0].byteLength=size
 g.asset.generator='HAFIZ Studio R15.1'
 const data=new TextEncoder().encode(JSON.stringify(g)),n=Math.ceil(data.length/4)*4
 const out=new Uint8Array(28+n+size),v=new DataView(out.buffer)
 out.set(bytes.subarray(0,20));out.fill(32,20,20+n);out.set(data,20)
 v.setUint32(8,out.length,true);v.setUint32(12,n,true);v.setUint32(20+n,size,true);v.setUint32(24+n,0x004e4942,true)
 let pos=28+n
 for(const b of chunks){out.set(b,pos);pos+=Math.ceil(b.length/4)*4}
 return out
}
