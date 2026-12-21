// Plan contiguous straight paths once. Evaluate in project time, without a playback cursor.
const {sin,cos,PI,hypot,atan2,acos,sqrt,min,max}=Math;
const ease=x=>(x=max(0,min(1,x)),x*x*(3-2*x));
const mix=(a,b,t)=>a+(b-a)*t;
export function planMotion(p){
 const plans=new Map(),last=new Map();
 for(const c of [...(p.performance??[])].sort((a,b)=>a.start-b.start)){
  if(c.locomotion===undefined&&c.gesture===undefined)continue;
  const v=c.position,w=c.to,D=w&&hypot(w[0]-v[0],w[2]-v[2]),dt=c.end-c.start;
  if(p.universe!=='hafiz-v1'||p.motionRig!=='articulated'||c.locomotion!=='grounded'||
   !['walk','run'].includes(c.action)||!D||v[1]!==w[1]||D>6*dt||dt<.25||
   c.yaw!==undefined||c.yawEnd!==undefined||(c.gesture!==undefined&&c.gesture!=='wave'))
    throw Error('Grounded walk/run needs a level path, automatic yaw, ≥0.25s and ≤6 units/s');
  const yaw=atan2(w[0]-v[0],w[2]-v[2]),prev=last.get(c.actor);
  const linked=prev&&prev.c.end===c.start&&prev.c.to.every((x,i)=>x===v[i])&&cos(yaw-prev.yaw)>1-1e-12;
  const row={c,D,dt,yaw,speed:D/dt,run:+(c.action==='run'),start:linked?prev.start+prev.D:0,
   origin:linked?prev.origin:v,steps:linked?prev.steps:[]};
  if(linked){prev.next=row;row.prev=prev}
  row.steps.push(row);
  plans.set(c,row);last.set(c.actor,row);
 }
 return plans;
}
// Hermite interpolation with harmonic-mean velocities at internal joins.
export function distanceAt(r,t){
 const u=max(0,min(1,(t-r.c.start)/r.dt));
 const speed=b=>b?2*r.speed*b.speed/(r.speed+b.speed):0;
 return r.start+r.D*ease(u)+r.dt*u*(1-u)*((1-u)*speed(r.prev)-u*speed(r.next));
}
export function stridePose(a,r,t){
 const j=a.joints,scale=a.root.scale.x,hip=j.pelvis,body=j.spine;
 const d=distanceAt(r,t),total=r.steps.at(-1).start+r.steps.at(-1).D;
 // The two feet start and finish together. Interior contacts straddle each step boundary.
 if(r.scale!==scale){
  let n=0;
  for(const b of r.steps){
   b.n=n;b.count=max(1,Math.ceil(b.D/(scale*(b.run?.68:.49))));
   b.scale=scale;n+=b.count;
  }
 }
 const phase=r.n+(d-r.start)*r.count/r.D,k=Math.floor(phase),u=phase-k;
 const at=i=>{
  if(i<0)return 0;
  const b=i<r.n?r.prev:i>=r.n+r.count?r.next:r;
  return b?b.start+(i-b.n+.5)*b.D/b.count:total;
 };
 const fade=ease(min(d,total-d)/min(.48,total*.5));
 let run=r.run;
 if(r.prev)run=mix((r.prev.run+r.run)/2,run,ease((t-r.c.start)/min(.32,r.dt*.5)));
 if(r.next)run=mix((r.next.run+r.run)/2,run,ease((r.c.end-t)/min(.32,r.dt*.5)));
 const stride=sin(PI*phase),sway=-stride*fade*(.065-.038*run),twist=.105*fade*cos(PI*phase);
 const x=cos(r.yaw),z=sin(r.yaw);
 j.root.position.set(r.origin[0]+z*d,r.origin[1],r.origin[2]+x*d);
 j.root.rotation.set(0,r.yaw,0);
 let y=.006*(1-fade)-fade*(.04+.048*run+(.029+.028*run)*cos(2*PI*phase));
 const feet=[-1,1].map((s,i)=>{
  const planted=i===k%2,world=planted?at(k):mix(at(k-1),at(k+1),ease(u));
  const h=planted?0:fade*(.122+.114*run)*sin(PI*u)**2;
  const fx=s*.19-sway,fz=(world-d)/scale;
  const X=fx*cos(twist)-fz*sin(twist)-s*.19,Z=fx*sin(twist)+fz*cos(twist);
  y=min(y,h-.78+sqrt(max(0,.786**2-X*X-Z*Z)));
  return {X,Z,h,world,planted};
 });
 hip.position.set(sway,y,0);hip.rotation.set(0,twist,0);
 for(const [i,side] of ['left','right'].entries()){
  const {X,Z,h}=feet[i],down=.78+y-h,s=i?1:-1;
  const bend=acos(max(-1,min(1,(X*X+Z*Z+down*down-.403**2-.383**2)/(2*.403*.383))));
  const leg=j[side+'Leg'],knee=j[side+'Knee'],foot=j[side+'Foot'];
  leg.rotation.set(-atan2(Z,hypot(X,down))-atan2(.383*sin(bend),.403+.383*cos(bend)),0,atan2(X,down),'ZXY');
  knee.rotation.set(bend,0,0);
  foot.quaternion.copy(hip.quaternion).multiply(leg.quaternion).multiply(knee.quaternion).invert();
  foot.rotateX(h*(1.9*cos(PI*u)-.5));
  const wave=!i&&r.c.gesture==='wave'?ease(min(t-r.c.start,r.c.end-t)/.36):0;
  const swing=-s*cos(PI*phase-.18);
  j[side+'Arm'].rotation.set(mix(fade*(swing*(.42+.28*run)+.16+.31*run),-.31,wave),0,s*mix(.08+.07*fade,1.64,wave),'XYZ');
  j[side+'Elbow'].rotation.set(mix(-fade*(.31+.79*run+.12*swing),-.48,wave),0,s*wave*(.78+.32*sin(10*t)));
  j[side+'Hand'].rotation.set(.13*fade*swing,0,s*.27*wave*sin(10*t-.6));
 }
 const lean=fade*(.047+.145*run);
 body.rotation.set(lean,-1.8*twist,-.44*sway);
 body.position.set(0,-1,0).applyQuaternion(body.quaternion);body.position.y+=1;
 j.head.rotation.x+=fade*.036*sin(2*PI*phase-.48)-lean*.62;
 j.head.rotation.y+=.7*twist;j.head.rotation.z+=.4*sway;
 a.follow(t,fade*1.3*cos(PI*phase-.35));
 return feet;
}
