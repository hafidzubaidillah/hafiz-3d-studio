import assert from 'node:assert/strict'
import {actor} from './load.mjs'
import {cloth} from './cloth.mjs'
import {faces} from './contact.mjs'
import {readFileSync} from 'node:fs'

const [folder]=process.argv.slice(2)
for(const label of ['Sky','Rose']){
 const a=await actor(readFileSync(folder+'/models/'+label+'.glb')),sim=cloth(a.root)
 const sample=(t,wind,reset=false)=>{
  a.sample(t);sim.simulate(t,{wind,reset})
  let n=0
  const parts=sim.parts.map(({mesh:m})=>{
   const g=m.geometry,entry={offset:n,index:g.index.array}
   n+=g.attributes.position.count
   assert.equal(g.attributes.uv.count,g.attributes.position.count)
   assert(g.attributes.normal.array.every(Number.isFinite))
   return entry
  })
  const pos=new Float32Array(n*3)
  sim.parts.forEach(({mesh},i)=>pos.set(mesh.geometry.attributes.position.array,parts[i].offset*3))
  assert(pos.every(Number.isFinite))
  assert.equal(faces(parts,n)(pos,sim.solids,0),0)
  return sim.p.slice()
 }
 for(const start of [1.2,3.15,8.55,10.4]){
  const still=sample(start,0,true)
  let gust
  for(const dir of [-1,1]){
   for(let i=0;i<4;i++)gust=sample(start+i/30,dir,i===0)
  }
  let ref; for(let i=0;i<4;i++)ref=sample(start+i/30,0,i===0)
  let sum=0,max=0
  for(let j=0;j<ref.length;j++){
   const delta=Math.abs(gust[j]-ref[j])
   sum+=delta**2;max=Math.max(max,delta)
  }
  assert(sum>0&&max<.25)
  assert.deepEqual(still,sample(start,0,true))
  console.log(label,start,'RMS mm',1000*Math.sqrt(sum/ref.length))
 }
 sim.dispose()
 assert(sim.parts.every(({source,mesh})=>source.visible&&!mesh.parent))
}
