import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {actor} from './load.mjs'
import {cloth} from './cloth.mjs'
import {hijab,shades} from './hijab.mjs'
import {rig,inspect} from '../r15/rig.mjs'
import {faces} from './contact.mjs'
const raw=readFileSync(process.argv[2]+'/models/Rose.glb')
const sets='Sekolah Raglan Santai Kemeja Batik Jas Ibadah Lebaran Varsity Hujan Tim Dapur Patroli Hoodie Tidur'.split(' ')
for(const [i,key] of sets.entries()){
 const bytes=rig(raw,key,'Rose')
 assert.equal(hijab(bytes,''),bytes)
 const out=hijab(bytes,Object.values(shades)[i%5])
 const before=inspect(bytes),after=inspect(out)
 assert.deepEqual(after.doc.animations,before.doc.animations)
 assert.deepEqual(after.doc.images,before.doc.images)
 assert(after.raw.subarray(0,before.raw.length).every((x,j)=>x===before.raw[j]))
 const a=await actor(out)
 assert(a.root.getObjectByName('Hijab_Wrap'))
 a.root.traverse(o=>{if(o.isMesh)assert(!/^(Poni|Samping|Belakang|bebas|Part_Ear|Lining)/.test(o.name))})
 const sim=cloth(a.root)
 for(const t of ['Ibadah','Sekolah','Hujan'].includes(key)?[0,1.2,3.1,3.14,8.55,10.4]:[0]){
  a.sample(t)
  sim.simulate(t,{wind:.55})
  assert(sim.p.every(Number.isFinite))
  let n=0
  const parts=sim.parts.map(({mesh:m})=>{
   const g=m.geometry,entry={offset:n,index:g.index.array}
   n+=g.attributes.position.count
   assert.equal(g.attributes.uv.count,g.attributes.position.count)
   assert(g.attributes.normal.array.every(Number.isFinite))
   return entry
  })
  const pos=new Float32Array(n*3)
  sim.parts.forEach(({mesh},k)=>pos.set(mesh.geometry.attributes.position.array,parts[k].offset*3))
  assert.equal(faces(parts,n)(pos,sim.solids,0),0)
 }
 console.log(key,sim.count)
 sim.dispose()
}
