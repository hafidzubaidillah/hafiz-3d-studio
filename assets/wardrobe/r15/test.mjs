import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {AnimationMixer,Vector3,Quaternion,LoopOnce} from 'three'
import {source} from '../r14/local.mjs'
import {looks} from '../r14/source.mjs'
import {rig,inspect} from './rig.mjs'
import {clips,joints,step,distance,seat} from './motion.mjs'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:512,height:512})
const loader=new GLTFLoader(),v=new Vector3()
let base,peak=0,planted=0,flight=0,neutral=0,stance=0,maxAngle=0,verts=0,transfer=0
for(const label of ['Sky','Rose']){
 const input=source(process.argv[2],label)
 const original=inspect(input)
 for(const [key] of looks){
  const bytes=rig(input,key,label)
  const {doc:g,array}=inspect(bytes)
  assert.deepEqual(g.skins[0].joints.map(i=>g.nodes[i].name),joints)
  for(const node of g.nodes.filter(x=>x.mesh!==undefined)){
   if(node.name==='SeatGuide')continue
   const old=original.doc.nodes.find(x=>x.name===node.name)
   assert(old,node.name)
   for(const [i,p] of g.meshes[node.mesh].primitives.entries()){
    const before=original.doc.meshes[old.mesh].primitives[i]
    assert.equal(p.material,before.material)
    for(const [k,id] of Object.entries(before.attributes))assert.deepEqual(array(p.attributes[k]),original.array(id))
    assert.deepEqual(array(p.indices),original.array(before.indices))
    if(node.skin!==undefined){
     const ids=array(p.attributes.JOINTS_0),w=array(p.attributes.WEIGHTS_0)
     for(let k=0;k<w.length;k+=4){
      assert(Math.abs(w[k]+w[k+1]+w[k+2]+w[k+3]-1)<1e-6)
      assert(ids[k]<20&&ids[k+1]<20&&ids[k+2]<20)
     }
    }
   }
  }
  const {scene,animations}=await loader.parseAsync(bytes.buffer,'')
  assert.deepEqual(animations.map(a=>a.name),Object.keys(clips))
  const mixer=new AnimationMixer(scene),bones=joints.map(n=>scene.getObjectByName(n))
  const objects=[]
  scene.traverse(o=>{if(o.isSkinnedMesh)objects.push(o)})
  assert(objects.length>0&&bones.every(b=>b.isBone))
  scene.updateMatrixWorld(true)
  for(const o of objects){
   const a=o.geometry.attributes.position
   for(let i=0;i<a.count;i++){
    const rest=new Vector3().fromBufferAttribute(a,i)
    neutral=Math.max(neutral,o.getVertexPosition(i,v).distanceTo(rest));verts++
   }
  }
  const feet=['L','R'].map(s=>scene.getObjectByName('Foot_'+s))
  const start=feet.map(f=>f.getWorldPosition(new Vector3()))
  if(!base)base=animations
  const guide=scene.getObjectByName("SeatGuide")
  assert(guide&&guide.scale.y===0)
  for(const [index,clip] of animations.entries()){
   mixer.stopAllAction()
   // Compare shared bone channels and evaluate each set with its own cloth track.
   const moving=index>=6
   mixer.clipAction(clip).setLoop(LoopOnce,1).play().clampWhenFinished=true
   const rate=moving?60:30
   const last=bones.map(()=>new Quaternion())
   for(let k=0;k<=Math.round(clip.duration*rate);k++){
    const t=k/rate; mixer.setTime(t);scene.updateMatrixWorld(true)
    if(moving&&seat(clip.name,t).depth>.99){
     assert(guide.scale.y>.999)
     assert(Math.abs(bones[1].getWorldPosition(v).y-.286)<.003)
     for(const o of objects)if(o.morphTargetInfluences)assert(o.morphTargetInfluences[0]>.985)
    }
    for(const [i,bone] of bones.entries()){
     if(k){
      const delta=last[i].angleTo(bone.quaternion)
      if(moving)peak=Math.max(peak,delta)
      else maxAngle=Math.max(maxAngle,delta)
     }
     last[i].copy(bone.quaternion)
     assert(bone.matrixWorld.elements.every(Number.isFinite))
    }
    for(const [i,f] of feet.entries()){
     const p=f.getWorldPosition(v)
     if(moving){
      const f=step(clip.name,t,i?-1:1)
      const expected=start[i].clone().add(new Vector3(0,f.y,f.z-distance(clip.name)/2))
      assert(p.distanceTo(expected)<1e-5,clip.name+' '+t+' '+p.distanceTo(expected))
      if(!f.y){planted++;stance=Math.max(stance,p.distanceTo(expected))}
      if(!i&&f.y>0&&step(clip.name,t,-1).y>0){
       assert(['Lari','Rangkaian'].includes(clip.name));flight++
      }
     }else if(clip.name!=='Langkah'||p.y<start[i].y+1e-6)stance=Math.max(stance,p.distanceTo(start[i]))
    }
    if(k%6===0)for(const o of objects)assert(Number.isFinite(o.getVertexPosition(1,v).length()))
   }
   for(const [i,t] of clip.tracks.entries()){
    if(t.name.endsWith(".morphTargetInfluences"))continue
    assert.equal(t.name,base[index].tracks[i].name)
    for(const [j,n] of t.values.entries())transfer=Math.max(transfer,Math.abs(n-base[index].tracks[i].values[j]))
   }
  }
  console.log(label,key,'OK')
 }
}
console.log({peak,flight,planted,neutral,stance,maxAngle,verts,transfer})
assert(peak<.19&&flight>0&&planted>0&&neutral<1e-6&&stance<1e-4&&transfer<1e-5&&maxAngle<.15)
