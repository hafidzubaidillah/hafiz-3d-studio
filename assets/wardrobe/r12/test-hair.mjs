import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {hair} from './hair.mjs'
function parse(data){
 const size=data.readUInt32LE(12)
 assert.equal(data.readUInt32LE(8),data.length)
 return [JSON.parse(data.subarray(20,20+size)),data.subarray(28+size)]
}
for(const label of ['Sky','Rose']){
 const src=readFileSync(process.argv[2]+'/models/'+label+'.glb')
 const [before,original]=parse(src)
 const [after,bin]=parse(Buffer.from(hair(src,label)))
 assert.deepEqual(before.animations,after.animations)
 assert.deepEqual(before.nodes,after.nodes)
 assert.deepEqual(before.images,after.images)
 const expected=Buffer.from(original)
 let count=0
 for(const node of after.nodes){
  if(!/^(Poni|Samping|Belakang|Atas|Dasar|bebas|Lining)[_.]/.test(node.name)||node.mesh==null)continue
  const attr=after.meshes[node.mesh].primitives[0].attributes
  for(const id of [attr.POSITION,attr.NORMAL]){
   const a=after.accessors[id],offset=after.bufferViews[a.bufferView].byteOffset+(a.byteOffset||0)
   const end=offset+12*a.count
   if(id===attr.POSITION&&!original.subarray(offset,end).equals(bin.subarray(offset,end)))count++
   for(let j=offset;j<end;j+=12){
    const v=[0,4,8].map(k=>bin.readFloatLE(j+k))
    if(id===attr.NORMAL)assert(Math.abs(Math.hypot(...v)-1)<.001)
    else assert(v.every((x,k)=>Number.isFinite(x)&&x>=a.min[k]&&x<=a.max[k]))
   }
   bin.copy(expected,offset,offset,end)
  }
 }
 assert(count>=30)
 assert(expected.equals(bin),'Only hair vertex positions and normals may change in binary payload')
 console.log(label,count,'hair meshes changed, textures and animation preserved')
}
