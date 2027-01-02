import {Vector3 as V,Quaternion as Q,Euler} from 'three'
import {solve,joints,clips as previous,controller as original} from '../r14/motion.mjs?v=14.0'
export {joints}
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>{x=clamp(x);return x*x*x*(10+x*(-15+6*x))}
const mix=(a,b,t)=>a+(b-a)*t
const PI=Math.PI
const turn=(x=0,y=0,z=0)=>new Q().setFromEuler(new Euler(x,y,z))
const paths={}
// Alternate support centres. Positive gaps between contact windows are flight.
function path(name,levels){
 const points=levels.map((r,i)=>({r,s:i%2?-1:1,t:.7,z:0}))
 for(let i=1;i<points.length;i++){
  const p=points[i-1],c=points[i],r=(p.r+c.r)/2
  c.t=p.t+mix(.54,.33,r)
  c.z=p.z+mix(.19,.295,r)
 }
 const last=points.at(-1)
 for(const [i,p] of points.entries()){
  const a=points[i-1]||p,b=points[i+1]||p
  p.on=i?p.t-(p.t-a.t)*mix(.56,.345,(p.r+a.r)/2):-1
  p.off=i<points.length-1?p.t+(b.t-p.t)*mix(.56,.345,(p.r+b.r)/2):Infinity
  p.speed=i&&i<points.length-1?(b.z-a.z)/(b.t-a.t):0
 }
 const stop=last.t+.7
 return paths[name]={points,stop,distance:last.z,duration:Math.ceil(stop*30)/30}
}
path('Jalan',Array(9).fill(0))
path('Lari',[0,.55,1,1,1,1,1,.55,0])
const suite=path('Rangkaian',[0,0,0,.35,.85,1,1,1,.85,.35,0,0,0])
suite.duration+=5
export const clips={...previous,Jalan:paths.Jalan.duration,Lari:paths.Lari.duration,Duduk:2,Berdiri:2,Kursi:5,Rangkaian:suite.duration}
export const distance=name=>paths[name]?.distance||0
export function gait(name,t){
 const path=paths[name]
 if(!path)return {z:0,phase:0,drive:0,run:0}
 const {points,stop}=path
 let i=0
 while(i<points.length-2&&t>points[i+1].t)i++
 const a=points[i],b=points[i+1],d=b.t-a.t,u=clamp((t-a.t)/d)
 // Hermite interpolation keeps forward velocity continuous across gait changes.
 const z=mix(a.z,b.z,u*u*(3-2*u))+d*u*(1-u)*((1-u)*a.speed-u*b.speed)
 // Ease the first and last weight exchanges, then match cadence on both
 // sides of each support centre without a discontinuity in angular velocity.
 const left=i?2*d/(b.t-points[i-1].t):.75
 const right=i+2<points.length?2*d/(points[i+2].t-a.t):.75
 const cycle=u*u*(3-2*u)+u*(1-u)*((1-u)*left-u*right)
 return {z,phase:(i+cycle)*PI,drive:ease(t/.7)*ease((stop-t)/.7),run:mix(a.r,b.r,ease(u))}
}
export function step(name,t,s){
 const path=paths[name]
 if(!path)return {z:0,y:0,pitch:0}
 const list=path.points.filter(p=>p.s===s)
 const first=path.points[0],end=path.points.at(-1)
 if(list[0]!==first)list.unshift({off:first.t-.26,r:0,z:0})
 if(list.at(-1)!==end)list.push({on:end.t+.26,r:0,z:end.z})
 for(let i=0;i<list.length;i++){
  const a=list[i]
  if(t<=a.off||i===list.length-1)return {z:a.z,y:0,pitch:0}
  const b=list[i+1]
  if(t<b.on){
   const u=(t-a.off)/(b.on-a.off),r=mix(a.r,b.r,u)
   const hump=Math.sin(PI*u)**2
   return {z:mix(a.z,b.z,mix(ease(u),u*u*(3-2*u),.76)),y:hump*(.046+.041*r)*(1+.125*r*Math.cos(PI*u)),
    pitch:hump*(.18+.46*r)*Math.cos(PI*u)}
  }
 }
}
export function seat(name,t){
 if(name==='Rangkaian')t-=suite.duration-5
 else if(name==='Berdiri')t+=3
 else if(!['Duduk','Kursi'].includes(name))return {depth:0,lean:0,contact:0}
 return {
  depth:ease((t-.25)/1.35)*(1-ease((t-3.38)/1.34)),
  lean:ease(t/.84)*(1-ease((t-1.1)/.9))+ease((t-3)/.73)*(1-ease((t-3.74)/1.26)),
  contact:ease((t-1.4)/.6)*(1-ease((t-3)/.6))}
}
export function controller(nodes){
 const old=original(nodes),bind=old.sample('Netral',0),B=bind.local
 function sample(name,t){
  if(previous[name])return old.sample(name,t)
  const {z,phase,drive,run}=gait(name,t),{depth,lean,contact}=seat(name,t)
  const sway=Math.cos(phase)*drive,twist=Math.sin(phase)*drive
  const root=new V(0,0,z-distance(name)/2)
  const hip=B.Pelvis.p.clone()
  hip.x+=sway*mix(.037,.018,run)+.009*lean
  // Move the hips forward over planted feet before rising.
  hip.z-=drive*(.036+.014*run)+.242*depth+.008*lean-.033*lean*depth
  hip.y-=.224*depth+drive*mix(.019+.013*Math.sin(phase)**2,.055-.022*Math.sin(phase)**2,run)
  const sides=[1,-1].map(s=>{
   const tag=s===1?'_L':'_R',th='Thigh'+tag,sh='Shin'+tag,ft='Foot'+tag
   const f=step(name,t,s),target=bind.world[ft].p.clone().add(new V(0,f.y,f.z-z))
   const d=target.clone().sub(B[th].p),length=B[sh].p.length()+B[ft].p.length()-.0008
   const limit=d.y+Math.sqrt(Math.max(0,length**2-(hip.x-d.x)**2-(hip.z-d.z)**2))
   // Smooth upper bound prevents extending a leg past its reachable radius.
   const gap=Math.max(0,.006-Math.abs(limit-hip.y))
   hip.y=Math.min(hip.y,limit)-gap*gap/.024
   return {s,tag,th,sh,ft,target,f}
  })
  const local={}
  function set(n,q,p=B[n].p){local[n]={p,q}}
  set('Root',new Q(),root);set('Pelvis',new Q(),hip)
  const seatTime=name==='Berdiri'?t+3:name==='Rangkaian'?t-suite.duration+5:t
  const breath=contact*Math.sin((seatTime-2)*PI)**2
  const pitch=drive*(.071+.148*run)+.49*lean+.046*depth-.024*breath
  set('Spine',turn(.51*pitch,.067*twist,-.034*sway))
  set('Chest',turn(.49*pitch,.105*twist,-.032*sway))
  set('Neck',turn(-.33*pitch,-.075*twist,.022*sway))
  set('Head',turn(-.39*pitch+.018*drive*Math.sin(2*phase-.5),-.085*twist,.031*sway))
  for(const {s,tag,th,sh,ft,target,f} of sides){
   const [a,b]=solve(hip.clone().add(B[th].p),B[sh].p,B[ft].p,target,new V(s*.045*depth,0,1))
   set(th,a);set(sh,a.clone().invert().multiply(b));set(ft,b.invert().multiply(turn(f.pitch)))
   const swing=s*drive*Math.sin(phase-.13*Math.sin(phase)**2)
   set('Clavicle'+tag,turn(0,.07*twist,s*.035*run))
   const arm='UpperArm'+tag,el='Forearm'+tag,hand='Hand'+tag
   set(arm,turn(-swing*(.36+.29*run)+.17*run-.64*lean-.33*depth-.14*contact,0,-s*(.21*drive+.49*contact+.08*lean)).multiply(B[arm].q))
   set(el,turn(-.12*drive-.79*run-.16*swing-.31*lean-.61*depth-.12*contact).multiply(B[el].q))
   set(hand,turn(.12*run+.39*depth+.065*s*drive*Math.cos(phase)).multiply(B[hand].q))
  }
  return {local}
 }
 return {sample}
}
