// At tight joints the constraints may conflict. Partition only the remaining
// triangles against the envelope, interpolating UVs at each cut. Outside pieces
// stay outside when subsequently split by another collider. No body masks.
const tolerance=.00008
function trim(poly,a,out){
 // Choose a plane that accepts the largest minimum distance first.
 let best=-Infinity,k=-1
 for(let i=0;i<a.length;i+=4){
  let lo=Infinity,hi=-Infinity
  for(const v of poly){
   const d=a[i]*v[0]+a[i+1]*v[1]+a[i+2]*v[2]-a[i+3]-tolerance
   lo=Math.min(lo,d);hi=Math.max(hi,d)
  }
  if(lo>=-1e-9){out.push(poly);return}
  if(hi>1e-8&&lo>best){best=lo;k=i}
 }
 if(k<0)return
 const plus=[],minus=[]
 let p=poly.at(-1)
 const dist=v=>a[k]*v[0]+a[k+1]*v[1]+a[k+2]*v[2]-a[k+3]-tolerance
 let dp=dist(p)
 for(const v of poly){
  const dv=dist(v)
  if((dp>0)!==(dv>0)){
   const t=dp/(dp-dv),cut=p.map((x,i)=>x+(v[i]-x)*t)
   plus.push(cut);minus.push(cut)
  }
  if(dv>0)plus.push(v);else minus.push(v)
  p=v;dp=dv
 }
 if(plus.length>=3)out.push(plus)
 if(minus.length>=3)trim(minus,a,out)
}
export function guard(parts,p,candidates){
 let start=0,cut=0,generated=0
 for(const part of parts){
  const {index,offset,uv}=part
  const extra=[],kept=[]
  const at=u=>{
   const id=index[u],k=(offset+id)*3
   return [p[k],p[k+1],p[k+2],uv[2*id],uv[2*id+1]]
  }
  for(let t=0;t<index.length;t+=3){
   const planes=candidates.get(start+t)
   if(!planes)continue
   let polys=[[at(t),at(t+1),at(t+2)]]
   for(const a of planes){
    const out=[]
    for(const poly of polys)trim(poly,a,out)
    polys=out
   }
   kept.push(t);cut++
   for(const poly of polys)for(let k=2;k<poly.length;k++){
    extra.push(...poly[0],...poly[k-1],...poly[k]);generated++
   }
  }
  part.cuts=kept;part.extra=extra
  start+=index.length
 }
 return {cut,generated}
}
export function output(part,p){
 const {offset,size,cuts,extra,index}=part
 const pos=new Float32Array(size*3+extra.length/5*3),uv=new Float32Array(pos.length/3*2)
 const ix=new Uint32Array(index.length-3*cuts.length+extra.length/5)
 pos.set(p.subarray(3*offset,3*(offset+size)))
 uv.set(part.uv)
 let j=0,start=0
 for(const i of cuts){
  ix.set(index.subarray(start,i),j);j+=i-start;start=i+3
 }
 ix.set(index.subarray(start),j);j+=index.length-start
 for(let k=0;k<extra.length;k+=5){
  const i=size+k/5
  pos[3*i]=extra[k];pos[3*i+1]=extra[k+1];pos[3*i+2]=extra[k+2]
  uv[2*i]=extra[k+3];uv[2*i+1]=extra[k+4]
  ix[j++]=i
 }
 return {pos,uv,ix}
}
