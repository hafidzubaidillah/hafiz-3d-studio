import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {AnimationMixer,Vector3,Quaternion} from 'three'
import {source} from './local.mjs'
import {looks} from './source.mjs'
import {rig,inspect} from './rig.mjs'
import {clips,joints} from './motion.mjs'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:512,height:512})
const loader=new GLTFLoader(),v=new Vector3()
let base,neutral=0,stance=0,maxAngle=0,verts=0,transfer=0
for(const label of ['Sky','Rose']){
 const input=source(process.argv[2],label)
 const original=inspect(input)
 for(const [key] of looks){
  const bytes=rig(input,key,label)
  const {doc:g,array}=inspect(bytes)
  assert.deepEqual(g.skins[0].joints.map(i=>g.nodes[i].name),joints)
  for(const node of g.nodes.filter(x=>x.mesh!==undefined)){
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
  for(const [index,clip] of animations.entries()){
   mixer.stopAllAction()
   // Play Sky's tracks directly on Rose, then compare her native baked tracks.
   mixer.clipAction(base[index]).play()
   const last=bones.map(()=>new Quaternion())
   for(let k=0;k<=Math.round(clip.duration*30);k++){
    mixer.setTime(k/30);scene.updateMatrixWorld(true)
    for(const [i,bone] of bones.entries()){
     if(k)maxAngle=Math.max(maxAngle,last[i].angleTo(bone.quaternion))
     last[i].copy(bone.quaternion)
     assert(bone.matrixWorld.elements.every(Number.isFinite))
    }
    for(const [i,f] of feet.entries()){
     const p=f.getWorldPosition(v)
     if(clip.name!=='Langkah'||p.y<start[i].y+1e-6)stance=Math.max(stance,p.distanceTo(start[i]))
    }
    if(k%6===0)for(const o of objects)assert(Number.isFinite(o.getVertexPosition(1,v).length()))
   }
   for(const [i,t] of clip.tracks.entries()){
    assert.equal(t.name,base[index].tracks[i].name)
    for(const [j,n] of t.values.entries())transfer=Math.max(transfer,Math.abs(n-base[index].tracks[i].values[j]))
   }
  }
  console.log(label,key,'OK')
 }
}
console.log({neutral,stance,maxAngle,verts,transfer})
assert(neutral<1e-6&&stance<1e-4&&transfer<1e-5&&maxAngle<.15)
