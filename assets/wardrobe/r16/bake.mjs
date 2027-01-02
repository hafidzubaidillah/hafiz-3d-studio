// Bake topology-changing, contact-safe geometry for Blender. No armature edits.
import {actor} from './load.mjs'
import {cloth} from './cloth.mjs'
import {faces} from './contact.mjs'
import {output} from './guard.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const [folder,out,selection]=process.argv.slice(2)
mkdirSync(out,{recursive:true})
const proj=JSON.parse(readFileSync(folder+'/project.json'))
const cast=await Promise.all(proj.models.map(async model=>{
 const a=await actor(readFileSync(folder+'/'+model.file))
 return {a,c:cloth(a.root),label:model.file.split('/').pop().split('.')[0],model}
}))
let tested=0,cuts=0,fragments=0
const frames=selection?selection.split(',').map(Number):Array.from({length:Math.ceil(proj.duration*24)},(_,i)=>i)
for(const k of frames){
 for(const {a,c,label,model} of cast){
  a.sample(k/24,model.clip)
  const stats=c.simulate(k/24,{render:false,wind:proj.clothWind||0})
  const data=c.parts.map(o=>output(o,c.p))
  const pos=new Float32Array(data.reduce((n,o)=>n+o.pos.length,0))
  const uv=new Float32Array(pos.length/3*2),ix=new Uint32Array(data.reduce((n,o)=>n+o.ix.length,0))
  let offset=0,start=0
  const parts=data.map(({pos:p,uv:v,ix:f})=>{
   pos.set(p,offset*3);uv.set(v,offset*2)
   for(const i of f)ix[start++]=i+offset
   const entry={index:f,offset};offset+=p.length/3;return entry
  })
  const hits=faces(parts,offset)(pos,c.solids,0)
  if(hits||!pos.every(Number.isFinite))throw Error(label+' frame '+k+' unsafe '+hits)
  cuts+=stats.cut;fragments+=stats.generated;tested+=ix.length/3
  const meta=new Uint32Array([offset,ix.length,...parts.map(part=>part.index.length/3)])
  writeFileSync(out+'/'+label+k+'.bin',Buffer.concat([meta,pos,uv,ix].map(v=>Buffer.from(v.buffer))))
  if(k===frames[0])writeFileSync(out+'/'+label+'.json',JSON.stringify(c.parts.map(x=>[x.source.material.name,x.source.name])))
 }
 if(k%24===0)console.log(k,{tested,cuts,fragments})
}
console.log('PASS',{tested,cuts,fragments})
