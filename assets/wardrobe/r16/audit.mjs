import {actor} from './load.mjs'
import {source} from '../r14/local.mjs'
import {looks} from '../r14/source.mjs'
import {rig} from '../r15/rig.mjs'
import {cloth} from './cloth.mjs'
import {faces} from './contact.mjs'
import {output} from './guard.mjs'
import assert from 'node:assert/strict'
const [dir,only]=process.argv.slice(2)
for(const name of ['Sky','Rose']){
 const base=source(dir,name)
 for(const [key] of looks){
  if(only&&!only.split(',').includes(key))continue
  const a=await actor(rig(base,key,name)),c=cloth(a.root)
  let residual=0,cuts=0,worst=0,tri=0,max=0
  const frames=[0,1.25,1.283,1.316,3.2,3.233,3.266,5.4,7.45,8,8.5,9,10.45,11.7]
  for(const t of frames){
   a.sample(t)
   const stat=c.simulate(t,{render:false})
   cuts+=stat.cut;worst=Math.max(worst,stat.cut)
   const out=c.parts.map(part=>output(part,c.p))
   const size=out.reduce((x,o)=>x+o.pos.length,0),pos=new Float32Array(size)
   let offset=0
   const data=out.map(o=>{
    pos.set(o.pos,offset*3)
    const entry={index:o.ix,offset};offset+=o.pos.length/3;tri+=o.ix.length/3
    return entry
   })
   assert(pos.every(Number.isFinite))
   const r=faces(data,offset)(pos,c.solids,0)
   if(r)console.log('HIT',name,key,t,r)
   residual+=r
   for(let i=0;i<c.p.length;i++)max=Math.max(max,Math.abs(c.p[i]-c.goal[i]))
  }
  console.log(name,key,c.count,tri,cuts,worst,residual,Math.round(max*1000))
  assert.equal(residual,0)
 }
}
