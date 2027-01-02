import {guard,output} from './guard.mjs?v=16.0'
import {BufferGeometry,BufferAttribute,Mesh,Matrix4,Vector3,Float32BufferAttribute,DynamicDrawUsage} from 'three'
import {body,project,faces} from './contact.mjs?v=16.0'
import {fabric,layers} from './fabric.mjs?v=16.0'

const clamp=x=>Math.min(1,Math.max(0,x))
const ramp=x=>clamp(x)**2*(3-2*clamp(x))
// Read the same LBS and seated shape keys as the legacy renderer without
// changing skin matrices or duplicating a skin transform on the output.
function targets(parts,goal,inv){
 const m=new Matrix4(),bones=new Map()
 for(const {source:o,offset,size} of parts){
  const s=o.skeleton,g=o.geometry,attr=g.attributes
  if(!bones.has(s)){
   const palette=s.bones.map((b,k)=>m.multiplyMatrices(inv,b.matrixWorld).multiply(s.boneInverses[k]).elements.slice())
   bones.set(s,palette)
  }
  const palette=bones.get(s),p=attr.position.array,ids=attr.skinIndex.array,w=attr.skinWeight.array
  const morph=g.morphAttributes.position?.[0]?.array,f=o.morphTargetInfluences?.[0]||0
  for(let i=0;i<size;i++){
   const k=i*3,j=k+offset*3
   let x=p[k],y=p[k+1],z=p[k+2]
   if(morph&&f){x+=morph[k]*f;y+=morph[k+1]*f;z+=morph[k+2]*f}
   let a=0,b=0,c=0
   for(let u=i*4;u<i*4+4;u++){
    if(!w[u])continue
    const e=palette[ids[u]]
    a+=(x*e[0]+y*e[4]+z*e[8]+e[12])*w[u]
    b+=(x*e[1]+y*e[5]+z*e[9]+e[13])*w[u]
    c+=(x*e[2]+y*e[6]+z*e[10]+e[14])*w[u]
   }
   goal[j]=a;goal[j+1]=b;goal[j+2]=c
  }
 }
}
export function cloth(root){
 const parts=[],collision=body(root),guide=root.getObjectByName('SeatGuide')
 let count=0
 root.traverse(o=>{
  if(!o.isSkinnedMesh||/Shoes/.test(o.name))return
  const g=o.geometry,size=g.attributes.position.count
  if(!g.index||size+count>100000)throw Error('Invalid R16 textile geometry')
  parts.push({index:g.index.array,source:o,offset:count,size,uv:g.attributes.uv?.array??new Float32Array(size*2)})
  count+=size
 })
 if(!count||!guide)throw Error('Missing R16 rig')
 const buf=()=>new Float32Array(count*3)
 const rest=buf(),goal=buf(),p=buf(),old=buf(),last=buf(),velocity=buf(),flow=buf()
 const mass=new Float32Array(count),tether=new Float32Array(count)
 const inv=new Matrix4(),seat=new Vector3()
 for(const part of parts){
  const {source:o,offset,size}=part,g=o.geometry.clone()
  rest.set(o.geometry.attributes.position.array,offset*3)
  delete g.attributes.skinIndex;delete g.attributes.skinWeight;g.morphAttributes={}
  g.setAttribute('position',new Float32BufferAttribute(size*3,3).setUsage(DynamicDrawUsage))
  const mesh=new Mesh(g,o.material)
  mesh.name='Fabric_'+o.name;mesh.frustumCulled=false
  mesh.castShadow=mesh.receiveShadow=true
  part.mesh=mesh;root.add(mesh);o.visible=false
  const skirt=/Skirt/.test(o.name)||(/Bottom/.test(o.name)&&(/Ibadah/.test(o.name)||root.getObjectByName('female')&&/Sekolah|Santai|Kemeja|Batik|Jas|Lebaran|Varsity/.test(o.name)))
  const lower=/Bottom|Chino|Skirt/.test(o.name),apron=/Apron/.test(o.name)
  const stiff=/Jas|Hujan|Hoodie|Varsity|Patroli/.test(o.name)
  for(let i=offset;i<offset+size;i++){
   const x=Math.abs(rest[3*i]),y=rest[3*i+1]
   let loose=lower?ramp((.517-y)/.21)*(skirt?1:.46):apron?ramp((.6-y)/.22):.58*ramp((.775-y)/.24)
   if(/_Hood(_|$)/.test(o.name))loose=.2
   if(!lower&&!apron&&x>.21)loose*=.6
   mass[i]=.025+loose*(stiff?.68:1)
   tether[i]=.001+.036*mass[i]
  }
 }
 const sweep=faces(parts,count),net=fabric(parts,count,rest),separate=layers(count,rest)
 let time=null
 function simulate(t,{wind=0,reset=false,render=true}={}){
  root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert()
  collision.update()
  targets(parts,goal,inv)
  const elapsed=t-time,fresh=reset||time===null||elapsed<0||elapsed>.12
  const dt=fresh?1/30:Math.min(.05,Math.max(1/120,elapsed))
  time=t
  if(fresh){velocity.fill(0);flow.fill(0);last.set(goal);p.set(goal)}
  old.set(p)
  net.update(goal)
  const drag=Math.exp(-dt*9)
  for(let k=0;k<count;k++){
   const i=k*3,w=mass[k]
   const breeze=wind*(.65+.35*Math.sin(t*6+rest[i+1]*9+rest[i]*5))
   for(let u=i;u<i+3;u++){
    const delta=goal[u]-last[u],speed=delta/dt
    // Transport pins with the animated guide, let inertia lag loose hems.
    const acceleration=(u===i?breeze*13:u===i+1?-9.81:breeze*3)*w
    const rel=velocity[u]*drag+(flow[u]-speed)*w*.24+acceleration*dt
    p[u]+=delta+rel*dt
    flow[u]=speed
   }
  }
  guide.getWorldPosition(seat).applyMatrix4(inv)
  const height=guide.scale.y*.218
  for(let pass=0;pass<3;pass++){
   net.solve(p,mass,.16)
   for(let k=0;k<count;k++){
    const i=k*3,x=p[i]-goal[i],y=p[i+1]-goal[i+1],z=p[i+2]-goal[i+2]
    const q=x*x+y*y+z*z,r=tether[k]
    const keep=Math.min(.41+.54*mass[k],q>r*r?r/Math.sqrt(q):1)
    p[i]=goal[i]+x*keep;p[i+1]=goal[i+1]+y*keep;p[i+2]=goal[i+2]+z*keep
    if(height>0&&Math.abs(p[i]-seat.x)<.225&&Math.abs(p[i+2]-seat.z)<.156&&p[i+1]<height){
     const lift=height-p[i+1],front=seat.z+.156-p[i+2]
     if(lift<front)p[i+1]=height+.001
     else p[i+2]=seat.z+.157
    }
    if(p[i+1]<.002)p[i+1]=.002
   }
   if(pass===2)separate(p)
   project(p,collision.solids,.0025)
  }
  sweep(p,collision.solids,.0008,true)
  const candidates=new Map()
  sweep(p,collision.solids,.00016,false,candidates)
  const stats=guard(parts,p,candidates)
  for(let i=0;i<p.length;i++)velocity[i]=fresh?0:Math.max(-.55,Math.min(.55,(p[i]-old[i]-goal[i]+last[i])/dt))
  last.set(goal)
  if(render)for(const part of parts){
   const {pos,uv,ix}=output(part,p),mesh=part.mesh
   let g=mesh.geometry
   if(!g.attributes.uv||g.attributes.position.array.length!==pos.length||g.index.array.length!==ix.length){
    g.dispose()
    mesh.geometry=g=new BufferGeometry()
    g.setAttribute('position',new BufferAttribute(pos,3).setUsage(DynamicDrawUsage))
    g.setAttribute('uv',new BufferAttribute(uv,2))
    g.setIndex(new BufferAttribute(ix,1))
   }else{
    g.attributes.position.array.set(pos);g.attributes.position.needsUpdate=true
    g.attributes.uv.array.set(uv);g.attributes.uv.needsUpdate=true
    g.index.array.set(ix);g.index.needsUpdate=true
   }
   g.computeVertexNormals()
  }
  return stats
 }
 function dispose(){
  for(const {source,mesh} of parts){source.visible=true;mesh.removeFromParent();mesh.geometry.dispose()}
 }
 return {sweep,simulate,dispose,parts,count,p,goal,solids:collision.solids,links:net.links}
}
