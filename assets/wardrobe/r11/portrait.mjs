// Sky/Rose R10 only. Keep rig, clips, R7 face placement and individual hair meshes.
import {BufferGeometry,BufferAttribute} from 'three'
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
export function portrait(input,label,png){
 const bytes=new Uint8Array(input),dv=new DataView(bytes.buffer),n=dv.getUint32(12,true)
 const g=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+n)))
 const rose=label==='Rose'
 if(!g.nodes.some(o=>o.name===label+'_Hoodie')||new DataView(png.buffer,png.byteOffset).getUint32(0)!==0x89504e47)throw Error('Invalid portrait input')
 const face=g.images.find(im=>im.name===(rose?'female':'male')+'-neutral')
 const start=bytes.length-28-n
 face.bufferView=g.bufferViews.push({buffer:0,byteOffset:start,byteLength:png.length})-1
 face.mimeType='image/png'
 for(const mat of g.materials){
  const p=mat.pbrMetallicRoughness
  if(/^(Ear|Oval|Foot)/.test(mat.name))p.baseColorFactor=[1,.708,.521,1]
  if(/^(Night|Soft black|Graphite|Obsidian)/.test(mat.name)){
   p.roughnessFactor=.42
   mat.extensions.KHR_materials_specular.specularFactor=.46
   if(p.baseColorTexture)p.baseColorFactor=[.58,.63,.76,1]
  }
 }
 function array(id,dim,Type=Float32Array){
  const a=g.accessors[id],v=g.bufferViews[a.bufferView]
  if(v.byteStride||a.sparse)throw Error('Unexpected R10 layout')
  return new Type(bytes.buffer,28+n+(v.byteOffset||0)+(a.byteOffset||0),a.count*dim)
 }
 for(const o of g.nodes){
  const hit=/^(Poni|Samping|Belakang)[_.](\d+)$/.exec(o.name)
  if(!hit||(!rose&&hit[1]!=='Poni'))continue
  const fringe=hit[1]==='Poni',i=Number(hit[2])
  const p=g.meshes[o.mesh].primitives[0],a=p.attributes
  const pos=array(a.POSITION,3),norm=array(a.NORMAL,3),uv=array(a.TEXCOORD_0,2)
  const access=g.accessors[a.POSITION]
  let tip=0
  for(let j=0;j<pos.length;j+=3)if(pos[j+1]<pos[tip+1])tip=j
  const tx=pos[tip],tz=pos[tip+2]
  for(let j=0;j<pos.length;j+=3){
   const v=uv[2*j/3+1],w=1-smooth(v/(fringe?.32:.25))
   const side=Math.sign(tx)
   if(fringe){
    const length=rose?[.020,.011,.019,.005,.009,.008,.016,.009,.019][i]:
      [.031,.019,.029,.013,.019,-.006,.013,.008,0,.018,.019,.013,.006,0][i]
    pos[j]+=(rose?(i<4?-.014:.012):(i<9?-.038:.033))*w
    pos[j+1]-=length*w
    pos[j+2]+=(.009+.007*Math.cos(i*2.1))*w
    if(rose){
     const narrow=.40*(1-smooth(v/.115))
     pos[j]+=(tx-pos[j]+(i<4?-.014:.012)*w)*narrow
     pos[j+2]+=(tz-pos[j+2]+.013)*narrow
    }
   }else{
    const taper=(1-smooth(v/.135))*.25
    pos[j]+=(tx-pos[j])*taper-side*.006*w
    pos[j+2]+=(tz-pos[j+2])*taper+.009*w
    pos[j+1]-=(.009+.004*Math.sin(i*2.7)+.002*side)*w
   }
  }
  const geom=new BufferGeometry()
  geom.setAttribute('position',new BufferAttribute(pos,3))
  geom.setIndex(new BufferAttribute(array(p.indices,1,g.accessors[p.indices].componentType===5125?Uint32Array:Uint16Array),1))
  geom.computeVertexNormals()
  const computed=geom.getAttribute('normal').array
  for(let j=0;j<pos.length;j+=3){
   const w=1-smooth((uv[j*2/3+1]-.32)/.12)
   if(!w||Math.hypot(...computed.subarray(j,j+3))<.5)continue
   for(let k=j;k<j+3;k++)norm[k]+=(computed[k]-norm[k])*w
   const len=Math.hypot(norm[j],norm[j+1],norm[j+2])
   for(let k=j;k<j+3;k++)norm[k]/=len
  }
  geom.computeBoundingBox()
  access.min=geom.boundingBox.min.toArray()
  access.max=geom.boundingBox.max.toArray()
 }
 const size=Math.ceil((start+png.length)/4)*4
 g.buffers[0].byteLength=size
 const json=new TextEncoder().encode(JSON.stringify(g)),length=Math.ceil(json.length/4)*4
 const out=new Uint8Array(28+length+size),header=new DataView(out.buffer)
 out.set(bytes.subarray(0,20));out.fill(32,20,20+length);out.set(json,20)
 out.set(bytes.subarray(20+n),20+length);out.set(png,28+length+start)
 header.setUint32(8,out.length,true);header.setUint32(12,length,true);header.setUint32(20+length,size,true)
 return out
}
