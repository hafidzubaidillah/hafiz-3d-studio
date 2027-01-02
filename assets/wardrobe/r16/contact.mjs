// Convex outer bounds from support planes of the *actual* body geometry.
// Store planes in bind space, transform normals by inverse transpose each step.
import {Matrix3,Matrix4,Vector3} from 'three'
const axes=[]
for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++){
 const k=x*x+y*y+z*z
 if(k&&k<=5&&k!==4)axes.push(new Vector3(x,y,z).normalize())
}
axes.sort((a,b)=>a.manhattanLength()-b.manhattanLength())
function hull(mesh){
 const pos=mesh.geometry.attributes.position
 const v=new Vector3()
 const faces=axes.map(n=>{
  let d=-Infinity
  for(let i=0;i<pos.count;i++)d=Math.max(d,n.dot(v.fromBufferAttribute(pos,i)))
  return d
 })
 if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
 const box=mesh.geometry.boundingBox.clone(),m=new Matrix4(),normal=new Matrix3(),offset=new Vector3()
 const plane=new Float64Array(axes.length*4)
 return {mesh,plane,box,update(inv){
  m.multiplyMatrices(inv,mesh.matrixWorld)
  box.copy(mesh.geometry.boundingBox).applyMatrix4(m).expandByScalar(.006)
  normal.getNormalMatrix(m);offset.setFromMatrixPosition(m)
  for(let k=0;k<axes.length;k++){
   v.copy(axes[k]).applyMatrix3(normal)
   const a=1/v.length(),i=k*4
   plane[i]=v.x*a;plane[i+1]=v.y*a;plane[i+2]=v.z*a;plane[i+3]=(faces[k]+offset.dot(v))*a
  }
 }}
}
export function body(root){
 const solids=[]
 root.traverse(m=>{
  if(m.isMesh&&!m.isSkinnedMesh&&[m.name,m.parent.name].some(n=>n.startsWith('Part_')))solids.push(hull(m))
 })
 if(solids.length<16)throw Error('Missing body surfaces')
 const inv=new Matrix4()
 return {solids,update(){
  inv.copy(root.matrixWorld).invert()
  for(const s of solids)s.update(inv)
 }}
}
// Outside any one support plane guarantees separation from the entire body part.
export function project(p,solids,gap,query=false){
 let hits=0
 for(const h of solids){
  const {min:l,max:r}=h.box,a=h.plane
  vertex:for(let i=0;i<p.length;i+=3){
   const y=p[i+1]
   if(y<l.y||y>r.y)continue
   const x=p[i],z=p[i+2]
   if(x<l.x||x>r.x||z<l.z||z>r.z)continue
   let near=-Infinity,face=0
   for(let k=0;k<a.length;k+=4){
    const d=x*a[k]+y*a[k+1]+z*a[k+2]-a[k+3]
    if(d>=gap)continue vertex
    if(d>near){face=k;near=d}
   }
   hits++
   if(!query){
    const shift=gap-near+.00001
    p[i]+=a[face]*shift;p[i+1]+=a[face+1]*shift;p[i+2]+=a[face+2]*shift
   }
  }
 }
 return hits
}

// Conservative triangle test. A single common exterior half-space suffices
// for the complete face, including the interior between the sampled vertices.
export function faces(parts,count){
 const tri=new Uint32Array(parts.reduce((n,p)=>n+p.index.length,0))
 let n=0
 for(const part of parts)for(const k of part.index)tri[n++]=3*(k+part.offset)
 const mark=new Uint8Array(3*count)
 return function sweep(p,solids,margin,fix=false,collect=null){
  let hits=0
  for(const h of solids){
   const {min:l,max:r}=h.box,a=h.plane
   for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2]
    mark[i]=(x<l.x?1:x>r.x?2:0)|(y<l.y?4:y>r.y?8:0)|(z<l.z?16:z>r.z?32:0)
   }
   face:for(let t=0;t<n;t+=3){
    const i=tri[t],j=tri[t+1],k=tri[t+2]
    if(mark[i]&mark[j]&mark[k])continue
    const x=p[i],y=p[i+1],z=p[i+2],u=p[j],v=p[j+1],w=p[j+2],b=p[k],c=p[k+1],d=p[k+2]
    let best=-Infinity,f=0
    for(let q=0;q<a.length;q+=4){
     const X=a[q],Y=a[q+1],Z=a[q+2],D=a[q+3]
     const value=Math.min(X*x+Y*y+Z*z,X*u+Y*v+Z*w,X*b+Y*c+Z*d)-D
     if(value>=margin)continue face
     if(value>best){best=value;f=q}
    }
    hits++
    if(collect){let list=collect.get(t);if(!list)collect.set(t,list=[]);list.push(h.plane)}
    if(!fix)continue
    for(let r=t;r<t+3;r++){
     const id=tri[r],s=a[f+3]-p[id]*a[f]-p[id+1]*a[f+1]-p[id+2]*a[f+2]+margin+.00015
     if(s>0&&s<.012){p[id]+=s*a[f];p[id+1]+=s*a[f+1];p[id+2]+=s*a[f+2]}
    }
   }
  }
  return hits
 }
}
