// Indexed structural and shear links, plus bending links across shared edges.
// Rejoin the two UV copies of the same seam. Keep distinct garment layers separate.
export function fabric(parts,count,rest){
 const edges=[],mates=new Map(),seams=new Map()
 function link(i,j,type){
  if(i===j)return
  const a=3*i,b=3*j
  edges.push(a,b,Math.hypot(rest[a]-rest[b],rest[a+1]-rest[b+1],rest[a+2]-rest[b+2]),type)
 }
 for(const {index,offset,size} of parts){
  const pair=(u,v,opp)=>{
   if(u===v)return
   const k=Math.min(u,v)*count+Math.max(u,v)
   if(mates.has(k))link(opp,mates.get(k),1)
   else {mates.set(k,opp);link(u,v,0)}
  }
  for(let k=0;k<index.length;k+=3){
   const i=index[k]+offset,j=index[k+1]+offset,l=index[k+2]+offset
   pair(i,j,l);pair(j,l,i);pair(l,i,j)
  }
  seams.clear()
  for(let i=offset;i<offset+size;i++){
   const key=[0,1,2].map(k=>Math.round(rest[i*3+k]*1e5)).join('/')
   if(seams.has(key))link(i,seams.get(key),2)
   else seams.set(key,i)
  }
 }
 const links=new Float32Array(edges),lengths=new Float32Array(edges.length/4)
 function update(target){
  for(let k=0;k<links.length;k+=4){
   const i=links[k],j=links[k+1],x=target[i]-target[j],y=target[i+1]-target[j+1],z=target[i+2]-target[j+2]
   const d=Math.sqrt(x*x+y*y+z*z),s=links[k+3]
   lengths[k>>2]=s===2?0:d+(links[k+2]-d)*(s===1?.18:.52)
  }
 }
 function solve(p,mass,bend){
  for(let k=0;k<links.length;k+=4){
   const i=links[k],j=links[k+1],x=p[i]-p[j],y=p[i+1]-p[j+1],z=p[i+2]-p[j+2]
   const d=Math.sqrt(x*x+y*y+z*z)
   if(d<1e-9)continue
   const u=mass[i/3],v=mass[j/3],s=links[k+3]
   const diff=(1-lengths[k>>2]/d)*(s===2?1:s===1?bend:.73)/(u+v)
   const a=u*diff,b=v*diff
   p[i]-=a*x;p[i+1]-=a*y;p[i+2]-=a*z
   p[j]+=b*x;p[j+1]+=b*y;p[j+2]+=b*z
  }
 }
 return {update,solve,links:links.length/4}
}

// Spatial hash for non-neighbour point contacts. Nearby rest vertices include
// stitches, trim, buttons and intentionally touching textile panels.
export function layers(count,rest){
 const head=new Int32Array(65536),next=new Int32Array(count)
 const bucket=(x,y,z)=>(x*73856093^y*19349663^z*83492791)&65535
 return p=>{
  const gap=.0035
  head.fill(-1)
  for(let i=0;i<p.length;i+=3){
   const x=Math.floor(p[i]/gap),y=Math.floor(p[i+1]/gap),z=Math.floor(p[i+2]/gap)
   for(let a=x-1;a<=x+1;a++)for(let b=y-1;b<=y+1;b++)for(let c=z-1;c<=z+1;c++){
    for(let j=head[bucket(a,b,c)];j>=0;j=next[j/3]){
     const dx=p[i]-p[j],dy=p[i+1]-p[j+1],dz=p[i+2]-p[j+2],q=dx*dx+dy*dy+dz*dz
     if(q>=gap*gap||q<1e-14)continue
     if((rest[i]-rest[j])**2+(rest[i+1]-rest[j+1])**2+(rest[i+2]-rest[j+2])**2<.000144)continue
     const t=.45*(gap/Math.sqrt(q)-1)
     p[i]+=t*dx;p[i+1]+=t*dy;p[i+2]+=t*dz
     p[j]-=t*dx;p[j+1]-=t*dy;p[j+2]-=t*dz
    }
   }
   const key=bucket(x,y,z)
   next[i/3]=head[key];head[key]=i
  }
 }
}
