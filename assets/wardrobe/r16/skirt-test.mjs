import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {actor} from './load.mjs'
import {rig} from '../r15/rig.mjs'

const model=readFileSync(process.argv[2]+'/models/Rose.glb')
const a=await actor(rig(model,'Sekolah','Rose'))
const skirt=a.root.getObjectByName('Sekolah_Bottom')
const pos=skirt.geometry.attributes.position
const hem=Array.from({length:pos.count},(_,i)=>i).filter(i=>pos.getY(i)<.095)
assert(hem.length>100,'missing ankle hem')
for(const [clip,t] of [['Netral',0],['Kursi',2.2]]){
 a.sample(t,clip)
 const points=hem.map(i=>skirt.getVertexPosition(i,new Vector3()).applyMatrix4(skirt.matrixWorld))
 assert(points.every(p=>p.y>.05&&p.y<.13),clip+' hem height')
 assert(points.every(p=>Math.abs(p.z)<.24),clip+' hem extends beyond shoes')
}
