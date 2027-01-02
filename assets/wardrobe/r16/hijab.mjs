import {BufferGeometry,Float32BufferAttribute,Color} from 'three'
import {inspect} from '../r15/rig.mjs?v=15.2'
const {sin,cos,PI,abs}=Math
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
export const shades={Mawar:'#bd6e80',Sage:'#87aaa0',Gading:'#f8e9cf',Nila:'#48537e',Hitam:'#292838'}

export function hijab(bytes,hex){
 if(!hex)return bytes
 if(!/^#[a-f0-9]{6}$/i.test(hex))throw Error('Invalid hijab color')
 const {doc:g,raw}=inspect(bytes),root=g.nodes[g.scenes[0].nodes[0]]
 const head=g.nodes.find(n=>n.name==='Head')
 if(root.name!=='female'||!head)throw Error('Expected Rose R16')
 // The original outfit source stays intact. Omit hair and ears from the scene.
 function omit(i){const n=g.nodes[i];delete n.mesh;for(const j of n.children||[])omit(j)}
 for(const i of head.children)if(/^Hair_|^Part_Ear/.test(g.nodes[i].name))omit(i)
 const chunks=[raw]
 let size=raw.length
 function add(values,dim,type,extra={}){
  const view=g.bufferViews.push({buffer:0,byteOffset:size,byteLength:values.byteLength})-1
  chunks.push(new Uint8Array(values.buffer,values.byteOffset,values.byteLength))
  size+=Math.ceil(values.byteLength/4)*4
  return g.accessors.push({bufferView:view,componentType:type,count:values.length/dim,type:dim===1?'SCALAR':'VEC'+dim,...extra})-1
 }
 const fabric=g.materials.find(m=>m.name.endsWith('Hoodie Fleece'))
 const color=new Color(hex)
 function panel(name,cols,rows,point,shade=1,rigid=false){
  const v=[],uv=[],ix=[],ids=[],ws=[]
  const joint=name=>g.skins[0].joints.findIndex(i=>g.nodes[i].name===name)
  const h=joint('Head'),c=joint('Chest')
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,t=j/rows,[x,y,z]=point(u,t)
   v.push(x,y,z);uv.push(u*24,t*10)
   const blend=smooth((y-.738)/.214)
   ids.push(h,c,0,0);ws.push(blend,1-blend,0,0)
   if(i&&j){
    const d=j*(cols+1)+i,b=d-cols-1
    ix.push(b-1,b,d,b-1,d,d-1)
   }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(v,3))
  geo.setIndex(ix);geo.computeBoundingBox();geo.computeVertexNormals()
  const normals=geo.attributes.normal
  for(let i=0;i<normals.count;i++)if(!normals.getX(i)&&!normals.getY(i)&&!normals.getZ(i))normals.setXYZ(i,0,0,-1)
  const {min,max}=geo.boundingBox
  const attributes={POSITION:add(geo.attributes.position.array,3,5126,{min:min.toArray(),max:max.toArray()}),
   NORMAL:add(geo.attributes.normal.array,3,5126),TEXCOORD_0:add(new Float32Array(uv),2,5126)}
  if(!rigid){
   attributes.JOINTS_0=add(new Uint8Array(ids),4,5121)
   attributes.WEIGHTS_0=add(new Float32Array(ws),4,5126)
  }
  const mat=structuredClone(fabric)
  mat.name=name;mat.doubleSided=true
  mat.pbrMetallicRoughness.baseColorFactor=[...color.clone().multiplyScalar(shade).toArray().map(x=>Math.min(1,x)),1]
  const material=g.materials.push(mat)-1
  const mesh=g.meshes.push({name,primitives:[{attributes,indices:add(new Uint16Array(ix),1,5123),material}]})-1
  const node=rigid?{name,mesh,translation:[0,-.914,-.018]}:{name,mesh,skin:0}
  ;(rigid?head:root).children.push(g.nodes.push(node)-1)
 }
 // Cross sections from the oval face opening to the back of the crown.
 const rings=[
  [.209,.22,.398,-.012],[.252,.231,.447,-.029],[.278,.253,.502,-.046],
  [.243,.287,.564,-.06],[.123,.309,.612,-.076],[-.014,.318,.623,-.087],
  [-.153,.305,.601,-.092],[-.248,.268,.55,-.073],[-.306,.193,.471,-.014],
  [-.341,.108,.389,.084],[-.353,0,.252,.252]
 ]
 function veil(u,t,edge=0){
  const a=2*PI*u,b=cos(a),s=sin(a),i=Math.min(9,Math.floor(t)),v=t-i
  const [depth,r,high,low]=rings[i].map((x,k)=>{
   const y=rings[i+1][k],p=rings[Math.max(0,i-1)][k],q=rings[Math.min(i+2,10)][k]
   return x+(y-x)*smooth(v)+.5*v*(1-v)*((y-p)*(1-v)-(q-x)*v)
  })
  const curve=x=>Math.sign(x)*abs(x)**.89
  const gather=.006*sin(14*a+t*.62)*smooth(-b)*smooth((10-t)/2)
  const z=depth+(.038*b-.043*s*s)*(1-smooth(t/4))+.017*smooth(b)*sin(PI*Math.min(1,t/3))
  return [(r+edge+gather)*curve(s),.914+(high+low)/2+((high-low)/2+edge+gather)*curve(b),.018+z]
 }
 panel('Hijab_Wrap',112,68,(u,v)=>veil(u,10*v),1,true)
 panel('Hijab_Inner',112,7,(u,v)=>veil(u,.74*v,-.017*(1-v)+.002),.59,true)
 panel('Hijab_Binding',112,6,(u,v)=>veil(u,.8+.26*v,.004+.003*sin(PI*v)),.87,true)
 // A bias fold over the chest, with the lower panel driven by the torso.
 function drape(u,t,offset=0){
  const a=2*PI*u,front=cos(a),side=sin(a)
  const hem=.53+.126*side**2-.025*side+.017*sin(3*a)
  const top=1.048-.162*smooth(front)
  const y=hem+(top-hem)*t
  const neck=smooth((y-.776)/.259)
  const wave=.012*sin(11*a+3*t)+.005*cos(18*a-4*t)+.008*sin(5*a+9*t)
  const fold=.018*sin(43*(y+.084*side+.032*side**2))*smooth(front)*smooth((.973-y)/.12)
  const w=wave*(1-.54*t)+offset
  const x=(.264+.017*neck+.084*(1-smooth((y-.71)/.215))+w)*side
  const z=.024+(.206+.054*neck+w+fold+.013*(1-t)+.018*side**2)*front
  return [x,y,z]
 }
 panel('Hijab_Drape',96,38,(u,v)=>drape(u,v))
 panel('Hijab_Hem',96,3,(u,v)=>drape(u,.008+.021*v,.004),.61)
 g.buffers[0].byteLength=size
 const json=new TextEncoder().encode(JSON.stringify(g)),len=Math.ceil(json.length/4)*4
 const out=new Uint8Array(28+len+size),dv=new DataView(out.buffer)
 out.set(bytes.subarray(0,20));out.fill(32,20,20+len);out.set(json,20)
 dv.setUint32(8,out.length,true);dv.setUint32(12,len,true)
 dv.setUint32(20+len,size,true);dv.setUint32(24+len,0x004e4942,true)
 let off=28+len
 for(const chunk of chunks){out.set(chunk,off);off+=Math.ceil(chunk.length/4)*4}
 return out
}
