import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {actor} from './load.mjs'
import {inspect} from '../r15/rig.mjs'
import {cloth} from './cloth.mjs'
import {expressions,schedule} from './expression.mjs'

// Pass the two unpacked GLBs exported with Demo selected for both actors.
assert.equal(process.argv.length,4)
for(const path of process.argv.slice(2)){
 const bytes=readFileSync(path),{doc:g}=inspect(bytes)
 const a=await actor(bytes)
 const portraits=a.root.getObjectByName('Head').children.filter(o=>/^Face_/.test(o.name))
 assert(portraits.length>6)
 const rose=g.images.some(im=>im.name==='female-neutral')
 for(const mood of expressions){
  const timeline=schedule(mood,12,rose)
  assert.equal(schedule(mood,12,rose,false).length,1)
  if(['Tidur','Tertawa','Menangis','Kedip'].includes(mood))assert.equal(timeline.length,1)
  if(mood==='Senyum')assert(timeline.some(([,pose])=>pose.endsWith('_Closed')))
 }
 for(const clip of g.animations){
  const duration=g.accessors[clip.samplers[0].input].max[0]
  const track=schedule('Demo',duration,rose)
  for(const [j,[t,pose]] of track.entries()){
   const next=track[j+1]?.[0]??duration
   assert(t<next)
   a.sample((t+next)/2,clip.name)
   assert.deepEqual(portraits.filter(o=>o.scale.x===1).map(o=>o.name),['Face_'+pose])
  }
  for(const i of [0,1,2,3,4,5,6,3,0]){
   a.sample(duration*(i+.5)/7,clip.name)
   const active=portraits.filter(o=>o.scale.x===1)
   assert.equal(active.length,1,clip.name)
   if(i>0&&i<6)assert.equal(active[0].name,'Face_'+expressions[i])
   else assert.equal(active[0].name,'Face_Senyum')
  }
 }
 const sim=cloth(a.root)
 for(const t of [0,.8,1.3,2,2.6,3.2,3.7]){
  a.sample(t,'Napas');sim.simulate(t,{wind:0})
  assert(sim.solids.every(s=>s.plane.every(Number.isFinite)))
  assert(sim.p.every(Number.isFinite))
 }
 console.log(path,g.animations.length,'clips OK')
}
