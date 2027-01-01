// R9-specific animation bake. Geometry, textures and the original archive stay intact.
import {Vector3 as V,Quaternion as Q} from 'three'
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
// Elapsed frames and R9 cloth poses. Seat each cuff, settle the shoulders,
// engage the bottom stop, pull up, then release with a separate hand path.
const beats=[[0,144],[5,141],[23,119],[36,104],[57,81],[75,62],[87,47],[93,46],[119,24],[124,23],[144,0]]
export function dressPose(t){
 const i=beats.findIndex(([at])=>at>=t)
 if(i<=0)return i===0?144:0
 const [a,x]=beats[i-1],[b,y]=beats[i],u=(t-a)/(b-a)
 const slope=k=>k===0||k===beats.length-1?0:2/((beats[k][0]-beats[k-1][0])/(beats[k][1]-beats[k-1][1])+(beats[k+1][0]-beats[k][0])/(beats[k+1][1]-beats[k][1]))
 return x+(y-x)*smooth(u)+(b-a)*u*(1-u)*((1-u)*slope(i-1)-u*slope(i))
}
export function bakeHoodie(bytes){
 const data=bytes.slice(),view=new DataView(data.buffer,data.byteOffset,data.byteLength)
 const n=view.getUint32(12,true),g=JSON.parse(new TextDecoder().decode(data.subarray(20,20+n)))
 function floats(i){
  const a=g.accessors[i],b=g.bufferViews[a.bufferView]
  if(a.sparse){
   const {indices,values,count}=a.sparse,offset=v=>data.byteOffset+28+n+g.bufferViews[v.bufferView].byteOffset+(v.byteOffset||0)
   const Index=indices.componentType===5121?Uint8Array:Uint16Array
   const ids=new Index(data.buffer,offset(indices),count),points=new Float32Array(data.buffer,offset(values),count*3)
   const out=new Float32Array(a.count*3)
   ids.forEach((id,k)=>out.set(points.subarray(k*3,k*3+3),id*3))
   return out
  }
  if(a.componentType!==5126||b.byteStride)throw Error('Unexpected R9 layout')
  return new Float32Array(data.buffer,data.byteOffset+28+n+(a.byteOffset||0)+b.byteOffset,a.count*(a.type==='VEC4'?4:a.type==='VEC3'?3:1))
 }
 function tracks(name){
  const anim=g.animations.find(a=>a.name===name)
  return anim.channels.map(({target,sampler})=>({node:g.nodes[target.node],out:floats(anim.samplers[sampler].output)}))
 }
 const all=tracks('Ganti'),off=tracks('LepasHoodie'),on=tracks('PakaiHoodie')
 const zip=g.meshes[all[7].node.mesh].primitives[3]
 const positions=floats(zip.attributes.POSITION),deltas=zip.targets.map(t=>floats(t.POSITION))
 if(positions.length!==795||deltas.length!==44||all[7].out.length!==289*44)throw Error('Expected Hoodie R9')
 // The two tooth strips precede the 55 vertices of the moving pull.
 function centroid(values){
  const v=new V(),p=new V()
  for(let j=210;j<265;j++)v.add(p.fromArray(values,j*3))
  return v.divideScalar(55)
 }
 const base=centroid(positions),offsets=deltas.map(centroid)
 const src=all.map(t=>t.out.slice())
 const parents=new Map()
 for(const node of g.nodes)for(const id of node.children||[])parents.set(g.nodes[id],node)
 const arms=[0,3].map(i=>{
  let shoulder=new V()
  for(let o=all[i].node;o;o=parents.get(o))if(o.translation)shoulder.add(new V(...o.translation))
  const upper=new V(...all[i+1].node.translation),lower=new V(...all[i+2].node.translation)
  return {i,shoulder,upper,lower,sign:i===0?1:-1}
 })
 for(let frame=0;frame<=288;frame++){
  const putting=frame>144,t=frame-144,u=putting?dressPose(t):frame
  const k=Math.floor(u),f=u-k
  const q=src.slice(0,7).map(a=>new Q().fromArray(a,4*k).slerp(new Q().fromArray(a,4*(k+1)),f))
  const slider=base.clone()
  for(let j=0;j<44;j++){
   const w=src[7][44*k+j]*(1-f)+src[7][44*(k+1)+j]*f
   all[7].out[44*frame+j]=w
   slider.addScaledVector(offsets[j],w)
  }
  const grip=smooth((u-12)/12)*smooth((58-u)/11)
  const original=q.map(a=>a.clone())
  if(grip>0)for(const {i,shoulder,upper,lower,sign} of arms){
   const rose=all[7].node.name.startsWith('Rose')
   const palm=rose?new V(sign*.042,-.023,-.004):new V(sign*.019,-.044,-.002)
   const low=smooth((u-34)/9)
   const clearance=(rose ? .044 : .043)+.010*smooth((u-23)/16)
   const goal=i===3?slider.clone().add(new V(-.008,.014*low,clearance)):
     new V(.069,.538,.223)
   const axis=goal.sub(shoulder),l=upper.length(),m=lower.length()+palm.length()
   const d=Math.min(axis.length(),l+m-.0001)
   axis.normalize()
   const pole=new V(sign*.92,-.86,-.48)
   pole.addScaledVector(axis,-axis.dot(pole)).normalize()
   const along=(l*l-m*m+d*d)/(2*d)
   const elbow=pole.multiplyScalar(Math.sqrt(Math.max(0,l*l-along*along))).addScaledVector(axis,along)
   const fore=axis.multiplyScalar(d).sub(elbow)
   const a=new Q().setFromUnitVectors(upper.clone().normalize(),elbow.normalize())
   const b=new Q().setFromUnitVectors(lower.clone().normalize(),fore.normalize())
   q[i].slerp(a,grip)
   q[i+1].slerp(a.clone().invert().multiply(b),grip)
   q[i+2].slerp(new Q().setFromUnitVectors(palm.normalize(),lower.clone().normalize()),grip)
  }
  if(frame<144&&grip>0){
   const mesh=g.meshes[all[7].node.mesh]
   const pose=mesh.extras.targetNames.indexOf('Pose'+String(frame).padStart(3,'0'))
   if(pose>=0)for(const {i,upper,lower} of arms){
    const elbow=r=>upper.clone().applyQuaternion(r[i])
    const wrist=r=>lower.clone().applyQuaternion(r[i+1]).applyQuaternion(r[i]).add(elbow(r))
    const de=elbow(q).sub(elbow(original)),dw=wrist(q).sub(wrist(original))
    // R9 sleeve grids terminate each fleece/rib primitive. Match the
    // centreline used by create.py, preserving seam duplicates and folds.
    for(const [piece,rows] of [[0,33],[1,6]]){
     const id=mesh.primitives[piece].targets[pose].POSITION
     const a=g.accessors[id],first=a.count-(i===0?2:1)*rows*25
     const sp=a.sparse,offset=v=>data.byteOffset+28+n+g.bufferViews[v.bufferView].byteOffset+(v.byteOffset||0)
     const ids=sp?new Uint16Array(data.buffer,offset(sp.indices),sp.count):null
     const values=sp?new Float32Array(data.buffer,offset(sp.values),sp.count*3):floats(id)
     for(let row=0;row<rows;row++){
      const v=(piece?.9:0)+(piece?.1:.9)*row/(rows-1),bend=smooth((v-.48)/.24)
      const delta=de.clone().multiplyScalar(v/.6).lerp(de.clone().lerp(dw,(v-.6)/.4),bend)
      const start=first+row*25
      const index=ids?ids.indexOf(start):start
      if(index<0||(ids&&ids[index+24]!==start+24))throw Error('Unknown sleeve topology')
      for(let j=index;j<index+25;j++)for(let axis=0;axis<3;axis++)values[j*3+axis]+=delta.getComponent(axis)
     }
     for(let c=0;c<3;c++){
      let lo=sp?0:Infinity,hi=sp?0:-Infinity
      for(let j=c;j<values.length;j+=3){lo=Math.min(lo,values[j]);hi=Math.max(hi,values[j])}
      a.min[c]=lo;a.max[c]=hi
     }
    }
   }
  }
  if(putting){
   const turn=smooth((t-3)/14)*smooth((67-t)/15)
   q[5].multiply(new Q().setFromAxisAngle(new V(0,1,0),turn*.29))
   q[2].multiply(new Q().setFromAxisAngle(new V(0,1,0),-turn*.21))
   const look=smooth((t-2)/20)*smooth((144-t)/21)
   q[6].multiply(new Q().setFromAxisAngle(new V(0,1,0),look*.14*Math.sin((t-49)/20)))
   q[6].multiply(new Q().setFromAxisAngle(new V(1,0,0),look*.082*Math.exp(-(((t-89)/22)**2))))
  }
  q.forEach((v,i)=>v.normalize().toArray(all[i].out,4*frame))
 }
 for(const [i,{out}] of all.entries()){
  const stride=i===7?44:4
  off[i].out.set(out.subarray(0,145*stride))
  on[i].out.set(out.subarray(144*stride))
 }
 const json=new TextEncoder().encode(JSON.stringify(g))
 const length=Math.ceil(json.length/4)*4,result=new Uint8Array(data.length+length-n)
 result.set(data.subarray(0,20));result.fill(32,20,20+length);result.set(json,20)
 result.set(data.subarray(20+n),20+length)
 const header=new DataView(result.buffer)
 header.setUint32(8,result.length,true);header.setUint32(12,length,true)
 return result
}
