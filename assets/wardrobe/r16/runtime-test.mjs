import {customScene} from '../../../engine/custom.js'
import {execFileSync} from 'child_process'
import {PerspectiveCamera,Vector3} from 'three'
import assert from 'node:assert/strict'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1})
const read=f=>execFileSync('unzip',['-p',process.argv[2],f],{maxBuffer:20e6})
const q=JSON.parse(read('project.json')),zip={file(name){
 const b=new Uint8Array(read(name))
 return {name,unsafeOriginalName:name,_data:{uncompressedSize:b.byteLength},async:async()=>b.buffer}
}}
const stage=await customScene(q,zip),cam=new PerspectiveCamera(31,16/9,.01,100)
let z=[]
for(const t of [0,3.2,6.6,9,11.75]){
 stage.draw(t,{render(scene,camera){
  scene.updateMatrixWorld(true)
  const physical=[];scene.traverse(o=>{if(o.name.startsWith("Fabric_"))physical.push(o)})
  assert.equal(physical.length>0,q.clothVersion===16)
  for(const o of physical)assert(o.geometry.attributes.position.array.every(Number.isFinite))
  const rigs=[]
  scene.traverse(o=>{if(o.isBone&&o.name==='Root')rigs.push(o)})
  assert.equal(rigs.length,2)
  const coords=rigs.map(r=>r.getWorldPosition(new Vector3()).z)
  assert.equal(coords[0],coords[1]);z.push(coords[0])
 }},cam)
}
assert(Math.abs(z.at(-1)-z[0]-2.847)<1e-5);console.log('Custom scene matrices OK',z);stage.dispose()
