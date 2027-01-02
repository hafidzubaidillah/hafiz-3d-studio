import {tailor,looks} from './looks.mjs?v=13.3'
export {looks}
// R12 contains a neutral shirt under the hoodie. Preserve the rig and head.
// Only use this on the two exact source characters.
export function wardrobe(bytes,label,tile){
 const view=new DataView(bytes.buffer,bytes.byteOffset),n=view.getUint32(12,true)
 const g=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+n)))
 const root=g.nodes[g.scenes[0].nodes[0]],rose=label==='Rose'
 const hoodie=g.nodes.findIndex(o=>o.name===label+'_Hoodie')
 if(hoodie<0||!root.children.includes(hoodie))throw Error('Expected R12 '+label)
 const chunks=[bytes.subarray(28+n)]
 let size=chunks[0].length
 function push(arr){
  const id=g.bufferViews.push({buffer:0,byteOffset:size,byteLength:arr.byteLength})-1
  chunks.push(new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength))
  size+=Math.ceil(arr.byteLength/4)*4
  return id
 }
 function acc(arr,type,dim,extra={}){
  return g.accessors.push({bufferView:push(arr),componentType:arr instanceof Uint16Array?5123:5126,count:arr.length/dim,type,...extra})-1
 }
 const image=g.images.push({name:'Kawung',bufferView:push(tile),mimeType:'image/png'})-1
 const texture=g.textures.push({source:image})-1
 const fabric=g.materials.find(m=>m.name.endsWith('Hoodie Fleece'))
 const palette=new Map()
 for(const m of g.materials){
  if(/^(Forearm|UpperArm|Thigh|Shin|Neck)/.test(m.name))m.pbrMetallicRoughness.baseColorFactor=[1,.708,.521,1]
 }
 const originalBottom=root.children.filter(i=>/^(Chino|Skirt)/.test(g.nodes[i].name))
 for(const o of g.nodes){
  if(o.name.startsWith("Part_Torso"))o.scale=[.86,.95,.85]
  if(o.name.startsWith("Part_Pelvis"))o.scale=[.9,.93,.9]
  if(o.name.startsWith("Part_Thigh"))o.scale=[.93,1,.94]
 }
 root.children=root.children.filter(i=>g.nodes[i].name.startsWith('Root'))
 // R12 has a separate sleeve/hand rig. Keep its initial relaxed pose.
 const nodes=[]
 let hoodNode
 for(const [id,[key]] of looks.entries()){
  const group={name:'Set_'+key,children:[],scale:id?[0,0,0]:[1,1,1]}
  const index=g.nodes.push(group)-1
  nodes.push(index);root.children.push(index)
  if(key==='Hoodie')group.children.push(hoodie,...originalBottom)
  const parts=new Map()
  
  tailor(id,rose,(part,color,geo,rgb)=>{
   if(id===13&&part==="Bottom")return
   if(!palette.has(color)){
    const mat=structuredClone(fabric)
    mat.name='Cloth_'+color
    const p=mat.pbrMetallicRoughness
    p.baseColorFactor=[...rgb,1]
    if(color==='kawung')p.baseColorTexture={index:texture}
    if(color==='f7be61'){p.metallicFactor=.47;p.roughnessFactor=.38}
    palette.set(color,g.materials.push(mat)-1)
   }
   if(!parts.has(part))parts.set(part,[])
   const {position,normal,uv}=geo.attributes
   const {min,max}=geo.boundingBox
   const attributes={POSITION:acc(position.array,'VEC3',3,{min:min.toArray(),max:max.toArray()}),
    NORMAL:acc(normal.array,'VEC3',3),TEXCOORD_0:acc(uv.array,'VEC2',2)}
   if(geo.index.array.BYTES_PER_ELEMENT!==2)throw Error('Split large garment')
   parts.get(part).push({attributes,indices:acc(geo.index.array,'SCALAR',1),material:palette.get(color)})
  })
  for(const [part,primitives] of parts){
   const name=key+'_'+part,mesh=g.meshes.push({name,primitives})-1
   const child=g.nodes.push({mesh,name,extras:{garment:part}})-1
   if(part==='Hood'){
    // Rotate the hood around the same pivot as the head, within Set_Hujan.
    hoodNode=g.nodes.push({name:'Hujan_Pivot',translation:[0,.914,.018],children:[child]})-1
    g.nodes[child].translation=[0,-.914,-.018]
    group.children.push(hoodNode)
   }else group.children.push(child)
  }
 }
 // One active group at each key. STEP avoids overlapping garments between sets.
 g.animations=[]
 function clip(name,order,seconds){
  const times=[...order.keys(),order.length].map(i=>i*seconds)
  const input=acc(new Float32Array(times),'SCALAR',1,{min:[0],max:[times.at(-1)]})
  const channels=[],samplers=[]
  function track(node,path,values,type,dim,interpolation){
   const output=acc(new Float32Array(values),type,dim)
   channels.push({target:{node,path},sampler:samplers.push({input,output,interpolation})-1})
  }
  nodes.forEach((node,j)=>track(node,'scale',[...order,order[0]].flatMap(i=>Array(3).fill(i===j?1:0)),'VEC3',3,'STEP'))
  const head=g.nodes.findIndex(o=>/^Head(\.001)?$/.test(o.name))
  const rotation=times.flatMap((t,i)=>{
   const a=.095*Math.sin(i/order.length*2*Math.PI)
   return [0,Math.sin(a),0,Math.cos(a)]
  })
  track(head,'rotation',rotation,'VEC4',4,'LINEAR')
  if(order.includes(9))track(hoodNode,'rotation',rotation,'VEC4',4,'LINEAR')
  g.animations.push({name,samplers,channels})
 }
 clip('Katalog',looks.map((_,i)=>i),1.6)
 looks.forEach(([key],i)=>clip(key,[i,i,i,i],1.5))
 g.buffers[0].byteLength=size
 const json=new TextEncoder().encode(JSON.stringify(g)),len=Math.ceil(json.length/4)*4
 const out=new Uint8Array(28+len+size),h=new DataView(out.buffer)
 out.set(bytes.subarray(0,20));out.fill(32,20,20+len);out.set(json,20)
 h.setUint32(8,out.length,true);h.setUint32(12,len,true)
 h.setUint32(20+len,size,true);h.setUint32(24+len,0x004e4942,true)
 let offset=28+len
 for(const chunk of chunks){out.set(chunk,offset);offset+=Math.ceil(chunk.length/4)*4}
 return out
}
