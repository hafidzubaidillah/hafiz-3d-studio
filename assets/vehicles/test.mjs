import {customScene} from '../../engine/custom.js'
import {execFileSync} from 'node:child_process'
import {PerspectiveCamera,Vector3,Box3} from 'three'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1})
for(const id of ['scoopy','ninja','avanza','supra','carry','laguna','satria','jalan']){
 const file=fileURLToPath(new URL(id+'.zip',import.meta.url))
 const read=name=>execFileSync('unzip',['-p',file,name],{maxBuffer:20e6})
 const q=JSON.parse(read('project.json')),zip={file(name){
  const b=new Uint8Array(read(name))
  return {name,unsafeOriginalName:name,_data:{uncompressedSize:b.byteLength},async:async()=>b.buffer}
 }}
 const stage=await customScene(q,zip),cam=new PerspectiveCamera(32,16/9,.01,100)
 const start=new Map(),moved=new Set()
 let size
 for(const t of id==="jalan"?Array.from({length:145},(_,j)=>j/24):[0,.55,1,2.5,3,4.3,5,5.99]){
  stage.draw(t,{render(scene){
   scene.updateMatrixWorld(true)
   const obj=scene.getObjectByName(q.models[0].id)
   assert(obj)
   if(id==='scoopy' && t===0){
    const pos=name=>obj.getObjectByName(name).getWorldPosition(new Vector3())
    const dimensions=new Box3().setFromObject(obj,true).getSize(new Vector3())
    console.log('Scoopy (metres)',dimensions.toArray(),pos('SeatTarget').y)
    assert(Math.abs(dimensions.z-1.869)<.002)
    assert(Math.abs(dimensions.x-.693)<.001)
    assert(Math.abs(pos('SeatTarget').y-.746)<.0001)
    assert(Math.abs(pos('Wheel_Front').distanceTo(pos('Wheel_Rear'))-1.251)<.0001)
    assert(Math.abs(pos('Wheel_Front').y-.2424)<.0001)
    for(const name of ['HandTarget','HandTarget001','PassengerTarget','FootTarget','FrontFender','Optic','LCD','Muffler','BrakeDisc','CVT'])assert(obj.getObjectByName(name),name)
   }
   if(id==='ninja' && !t){
    const pos=name=>obj.getObjectByName(name).getWorldPosition(new Vector3())
    const dimensions=new Box3().setFromObject(obj,true).getSize(new Vector3())
    console.log('Ninja ZX-25R (metres)',dimensions.toArray(),pos('SeatTarget').y)
    assert(Math.abs(dimensions.z-1.98)<.005)
    assert(Math.abs(dimensions.x-.75)<.005)
    assert(Math.abs(dimensions.y-1.11)<.005)
    assert(Math.abs(pos('SeatTarget').y-.785)<.0001)
    assert(Math.abs(pos('Wheel_Front').z-pos('Wheel_Rear').z+1.38)<.0001)
    assert(Math.abs(pos('Wheel_Front').y-.2929)<.0001)
    assert(Math.abs(pos('Wheel_Rear').y-.3059)<.0001)
    for(const name of ['HandTarget','HandTarget001','PassengerTarget','FootTarget','Fender','TFT','Silencer','Chain','Shock','Rotor','TailLamp'])assert(obj.getObjectByName(name),name)
   }
   if(id==='avanza' && !t){
    const dimensions=new Box3().setFromObject(obj,true).getSize(new Vector3())
    const pos=name=>obj.getObjectByName(name).getWorldPosition(new Vector3())
    const seats=[]
    obj.traverse(o=>{if(o.name.startsWith('SeatTarget'))seats.push(o)})
    console.log('Avanza incl. mirrors (m)',dimensions.toArray(),seats.length)
    assert.equal(seats.length,7)
    assert(Math.abs(dimensions.z-4.395)<.005)
    assert(Math.abs(dimensions.y-1.7)<.005)
    assert(Math.abs(pos('Wheel_Front1').z-pos('Wheel_Rear1').z+2.75)<.001)
    assert(Math.abs(pos('Wheel_Front1').y-.3202)<.001)
    assert(pos('SteeringWheel').x>0)
    for(const name of ['CVT','Infotainment','RearWindow','Gauge','RearAir','RearWiper'])assert(obj.getObjectByName(name),name)
   }
   if(id==='avanza' && t===4.3){
    assert(obj.getObjectByName('RearPlate').getWorldPosition(new Vector3()).y>1.6)
   }
   if(id==='jalan')q.models.forEach(({id},i)=>{
    const vehicle=scene.getObjectByName(id),u=t/6,d=8*u*u*(3-2*u)
    assert(Math.abs(vehicle.position.z-(4-d))<.00001)
    let wheels=0
    vehicle.traverse(w=>{
     if(!w.name.startsWith("Wheel_"))return
     wheels++
     const r=w.getWorldPosition(new Vector3()).y
     const a=-d/(2*r)
     assert(Math.abs(w.quaternion.x*Math.sin(a)+w.quaternion.w*Math.cos(a))>.99999,id+' '+w.name+' '+t)
    })
    assert.equal(wheels,i<2?2:4)
   })
   if(!t)size=new Box3().setFromObject(obj,true).getSize(new Vector3()).toArray().map(x=>x.toFixed(2))
   obj.traverse(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite))
    if(!t)start.set(o,o.quaternion.clone())
    if(o.quaternion.angleTo(start.get(o))>.15)moved.add(o.name)
   })
  }},cam)
 }
 if(q.models[0].clip==='Demo'){
  const count=p=>[...moved].filter(x=>x.startsWith(p)).length
  const bike=['scoopy','ninja'].includes(id)
  assert.equal(count('Wheel_'),bike?2:4)
  assert.equal(count('Steer_'),bike?1:2)
  if(id==='avanza')assert(moved.has('SteeringWheel'))
  assert.equal(count('Door_'),bike?0:id==='avanza'?4:2)
  assert.equal(count('Tailgate'),['carry','avanza'].includes(id)?1:0)
 }
 console.log(id,size.join(' x '),moved.size)
 stage.dispose()
}
