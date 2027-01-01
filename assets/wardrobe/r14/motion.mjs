import {Vector3 as V,Quaternion as Q,Euler,Matrix4} from 'three'
export const clips={Netral:1,Napas:4,Sapa:3,Raih:3,Langkah:1.4,Tekuk:3}
const sides=['L','R']
export const joints=['Root','Pelvis','Spine','Chest','Neck','Head',...sides.flatMap(s=>['Clavicle','UpperArm','Forearm','Hand','Thigh','Shin','Foot'].map(n=>n+'_'+s))]
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
const rot=(x=0,y=0,z=0)=>new Q().setFromEuler(new Euler(x,y,z))
const aim=(a,b)=>new Q().setFromUnitVectors(a.clone().normalize(),b.clone().normalize())

// Analytic two-link solve. The pole selects elbow or knee direction.
// Distances outside the workspace clamp to the nearest reachable radius.
export function solve(origin,first,second,target,pole){
 const a=first.length(),b=second.length(),line=target.clone().sub(origin)
 const d=Math.max(Math.abs(a-b)+1e-6,Math.min(a+b-1e-6,line.length()))
 const axis=line.lengthSq()?line.normalize():new V(0,-1,0)
 const up=pole.clone().addScaledVector(axis,-pole.dot(axis))
 if(up.lengthSq()<1e-10)up.crossVectors(axis,Math.abs(axis.x)<.8?new V(1,0,0):new V(0,1,0))
 const h=(a*a-b*b+d*d)/(2*d)
 const mid=axis.clone().multiplyScalar(h).addScaledVector(up.normalize(),Math.sqrt(Math.max(0,a*a-h*h)))
 const end=axis.multiplyScalar(d)
 return [aim(first,mid),aim(second,end.sub(mid))]
}
export function controller(nodes){
 const bind={},parent={}
 for(const n of nodes){
  if(!joints.includes(n.name))continue
  bind[n.name]={p:new V(...(n.translation||[0,0,0])),q:new Q(...(n.rotation||[0,0,0,1])).normalize()}
  for(const i of n.children||[])parent[nodes[i].name]=n.name
 }
 function sample(clip,time){
  const u=time/clips[clip],phase=u*Math.PI*2,beat=Math.sin(phase),arc=Math.sin(phase/2)**2
  const move=smooth(u/.32)*smooth((1-u)/.32)
  const wave=clip==='Sapa'?move:0,reach=clip==='Raih'?move:0,walk=clip==='Langkah'?1:0
  const bend=clip==='Tekuk'?arc:0,breath=clip==='Napas'?arc:0
  const local={},world={}
  function set(n,q=bind[n].q,p=bind[n].p){
   const prev=world[parent[n]]
   local[n]={q,p}
   world[n]=prev?{p:p.clone().applyQuaternion(prev.q).add(prev.p),q:prev.q.clone().multiply(q)}:{p:p.clone(),q:q.clone()}
  }
  const at=n=>world[n].p
  set('Root')
  const hip=bind.Pelvis.p.clone()
  hip.y-=.067*bend+.009*walk*(1+beat*beat)+.003*(wave+reach)
  hip.x+=.022*walk*beat-.009*wave
  hip.z-=.038*bend
  set('Pelvis',rot(0,.047*walk*beat,0),hip)
  set('Spine',rot(.101*bend+.036*reach,-.061*walk*beat,.016*wave))
  set('Chest',rot(.123*bend+.052*reach-.029*breath,-.06*walk*beat-.104*reach,.041*wave))
  set('Neck',rot(-.085*bend,.1*wave))
  set('Head',rot(-.11*bend+.045*reach+.023*breath+.049*wave*Math.sin(phase*2),.14*wave-.17*reach,.07*wave))
  for(const side of sides){
   const s=side==='L'?1:-1, n=k=>k+'_'+side
   const A=n('UpperArm'),F=n('Forearm'),H=n('Hand'),C=n('Clavicle')
   const T=n('Thigh'),K=n('Shin'),E=n('Foot')
   const w=s<0?wave:0,r=s>0?reach:0
   set(C,rot(0,-s*(.12*r+.055*w),s*.135*w))
   const normal=rot(-.29*bend-.21*walk*beat*s,-.03*s*breath,.024*s*breath)
   set(A,normal.multiply(bind[A].q))
   set(F,rot(-.15*bend-.10*walk*(1+s*beat)).multiply(bind[F].q))
   set(H)
   if(w+r>0){
    const target=w?new V(-.366+.012*Math.sin(phase*3),.90+.007*Math.cos(phase*3),.158):new V(.129,.721,.273)
    const [qa,qf]=solve(at(A),bind[F].p,bind[H].p,target,new V(s*.92,-.76,-.3))
    const upper=world[C].q.clone().invert().multiply(qa)
    const lower=qa.clone().invert().multiply(qf)
    set(A,local[A].q.clone().slerp(upper,w+r))
    set(F,local[F].q.clone().slerp(lower,w+r))
    // Rotate from the raised forearm, avoiding a flip at the vertical wrist pose.
    const palm=new V(.019*s,-.044,0)
    const desired=w?new V(.39*Math.sin(phase*3),1,.15):new V(.04,.04,1)
    const hand=aim(palm.applyQuaternion(qf),desired).multiply(qf)
    set(H,bind[H].q.clone().slerp(qf.invert().multiply(hand),w+r))
   }
   set(T);set(K);set(E)
   if(walk||bend||wave||reach){
    const lift=Math.max(0,-s*beat)**2*walk
    const target=bind.Pelvis.p.clone().add(bind[T].p).add(bind[K].p).add(bind[E].p)
    target.y+=.068*lift;target.z+=.054*lift
    const [qt,qk]=solve(at(T),bind[K].p,bind[E].p,target,new V(0,0,1))
    set(T,world.Pelvis.q.clone().invert().multiply(qt))
    set(K,qt.clone().invert().multiply(qk));set(E,qk.clone().invert())
   }
  }
  return {local,world}
 }
 const rest=sample('Netral',0).world
 const inverses=joints.flatMap(n=>new Matrix4().compose(rest[n].p,rest[n].q,new V(1,1,1)).invert().toArray())
 return {sample,inverses}
}
