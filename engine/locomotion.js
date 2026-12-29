// Plan contiguous paths with matching tangents once. Evaluate in project time, without a playback cursor.
const {sin,cos,PI,hypot,atan2,acos,sqrt,min,max,abs}=Math;
const ease=x=>(x=max(0,min(1,x)),x*x*(3-2*x));
const mix=(a,b,t)=>a+(b-a)*t;
// Optional quadratic curve, sampled by arc length rather than parameter time.
export function curvePath(v,w,b){
 if(!Array.isArray(b)||b.length!==3||!b.every(Number.isFinite)||b[1]!==v[1])throw Error('Invalid level curve control');
 const ax=b[0]-v[0],az=b[2]-v[2],bx=w[0]-2*b[0]+v[0],bz=w[2]-2*b[2]+v[2];
 const denom=bx*bx+bz*bz,u=denom?max(0,min(1,-(ax*bx+az*bz)/denom)):0;
 if(hypot(ax+u*bx,az+u*bz)<.001)throw Error('Curve reverses or stops');
 const points=[],N=128;let length=0;
 for(let i=0;i<=N;i++){
  const u=i/N,x=(1-u)**2*v[0]+2*u*(1-u)*b[0]+u*u*w[0],z=(1-u)**2*v[2]+2*u*(1-u)*b[2]+u*u*w[2];
  const dx=2*((1-u)*(b[0]-v[0])+u*(w[0]-b[0])),dz=2*((1-u)*(b[2]-v[2])+u*(w[2]-b[2]));
  if(hypot(dx,dz)<.001)throw Error('Curve has a stationary tangent');
  if(i)length+=hypot(x-points[i-1].x,z-points[i-1].z);
  points.push({x,z,yaw:atan2(dx,dz),d:length});
 }
 return {length,points};
}
export function sampleCurve(curve,d){
 const a=curve.points;d=max(0,min(curve.length,d));let lo=0,hi=a.length-1;
 while(hi-lo>1){const m=(lo+hi)>>1;if(a[m].d<=d)lo=m;else hi=m}
 const p=a[lo],q=a[hi],u=(d-p.d)/(q.d-p.d);
 return {x:mix(p.x,q.x,u),z:mix(p.z,q.z,u),yaw:p.yaw+atan2(sin(q.yaw-p.yaw),cos(q.yaw-p.yaw))*u};
}
// Round connected paths before contact distances are generated. A shared cubic
// spans the corner, split at its midpoint so the two authored time windows stay intact.
const angleDiff=(a,b)=>atan2(sin(a-b),cos(a-b));
function rowSample(r,d){
 if(r.curve)return sampleCurve(r.curve,d);
 return {x:r.c.position[0]+sin(r.yaw)*d,z:r.c.position[2]+cos(r.yaw)*d,yaw:r.yaw};
}
function baked(points){
 let length=0;
 const result=points.filter((p,i)=>!i||hypot(p.x-points[i-1].x,p.z-points[i-1].z)>1e-8)
   .map((p,i,a)=>{if(i)length+=hypot(p.x-a[i-1].x,p.z-a[i-1].z);return {...p,d:length}});
 return {length,points:result};
}
function corner(a,b){
 const delta=abs(angleDiff(b.yaw,a.endYaw));
 // Exact reversals have no available inside corner. Author a U-shaped path or pivot.
 if(delta<1e-5||delta>PI*.86)return null;
 const trim=min(.43*a.D,.43*b.D, max(.65,min(1.7,(a.speed+b.speed)*.32)));
 if(trim<.28)return null;
 const P=rowSample(a,a.D-trim),Q=rowSample(b,trim);
 const k=trim*.64, C={x:P.x+k*sin(P.yaw),z:P.z+k*cos(P.yaw)},
 D={x:Q.x-k*sin(Q.yaw),z:Q.z-k*cos(Q.yaw)};
 const pts=[];
 for(let i=0;i<=64;i++){
  const t=i/64,u=1-t;
  const x=u**3*P.x+3*u*u*t*C.x+3*u*t*t*D.x+t**3*Q.x;
  const z=u**3*P.z+3*u*u*t*C.z+3*u*t*t*D.z+t**3*Q.z;
  const dx=3*(u*u*(C.x-P.x)+2*u*t*(D.x-C.x)+t*t*(Q.x-D.x));
  const dz=3*(u*u*(C.z-P.z)+2*u*t*(D.z-C.z)+t*t*(Q.z-D.z));
  if(hypot(dx,dz)<.01)return null;
  pts.push({x,z,yaw:atan2(dx,dz)});
 }
 return {trim,first:pts.slice(0,33),second:pts.slice(32)};
}
function roundedPaths(p,pathClear){
 const original=planMotion({...p,motionTransitions:'off'}),prev=new Map(),joins=new Map();
 const assemble=(r,entry,exit)=>{
  const lo=entry?.trim??0,hi=r.D-(exit?.trim??0),points=[];
  if(entry)points.push(...entry.second);
  const steps=Math.max(1,Math.ceil((hi-lo)/.025));
  for(let i=0;i<=steps;i++)points.push(rowSample(r,mix(lo,hi,i/steps)));
  if(exit)points.push(...exit.first);
  return baked(points);
 };
 const loc=(c)=>new Set((p.shots??[]).filter(s=>s.start<c.end&&s.end>c.start).map(s=>s.location??s.environment??'default'));
 for(const r of original.values()){
  const a=prev.get(r.c.actor);prev.set(r.c.actor,r);
  if(!a||r.c.sidestep||a.c.sidestep||!r.D||!a.D||(p.motionTransitions!=='continuous'&&(a.c.gait!=='natural'||r.c.gait!=='natural'))||a.c.end!==r.c.start||!a.c.to.every((x,i)=>x===r.c.position[i]))continue;
  const l=loc(a.c),m=loc(r.c);
  if(l.size!==m.size||[...l].some(v=>!m.has(v))||l.size>1)continue;
  if((a.c.contact||r.c.contact)&&!pathClear)continue;
  if(!!a.c.backward!==!!r.c.backward)continue;
  const q=corner(a,r);if(!q)continue;
  const A=assemble(a,joins.get(a)?.entry,q),B=assemble(r,q,null);
  if(A.length>6*a.dt||B.length>6*r.dt)continue;
  if(pathClear&&(!pathClear(a.c,A)||!pathClear(r.c,B)))continue;
  joins.set(a,{...joins.get(a),exit:q});joins.set(r,{entry:q});
 }
 const result=new Map();
 for(const [r,j] of joins)result.set(r.c,assemble(r,j.entry,j.exit));
 return result;
}
export function planMotion(p,{pathClear}={}){
 const rounded=p.motionTransitions==='continuous'||(p.motionTransitions===undefined&&(p.performance??[]).some(c=>c.gait==='natural'))?roundedPaths(p,pathClear):new Map();
 const plans=new Map(),last=new Map();
 for(const c of [...(p.performance??[])].sort((a,b)=>a.start-b.start)){
  if(c.sidestep!==undefined&&(!['left','right'].includes(c.sidestep)||c.action!=='walk'||c.locomotion!=='grounded'||
    c.backward||c.curve!==undefined||c.gesture!==undefined||c.contact==='avoid'))
   throw Error('Sidestep requires a straight grounded walk');
  if(c.backward!==undefined&&(typeof c.backward!=='boolean'||c.action!=='walk'||c.locomotion!=='grounded'))
   throw Error('Backward requires grounded walk');
  if(c.gait!==undefined&&(c.gait!=='natural'||c.locomotion!=='grounded'))throw Error('Natural gait requires grounded locomotion');
  if(c.locomotion==='pivot'){
   const delta=c.yawEnd-c.yaw,count=1+Math.ceil(Math.abs(delta)/(PI/4)-1e-9);
   if(p.universe!=='hafiz-v1'||p.motionRig!=='articulated'||c.action!=='idle'||
      !Number.isFinite(c.yaw)||!Number.isFinite(c.yawEnd)||Math.abs(delta)<.01||
      Math.abs(delta)>PI+1e-6||c.end-c.start<count*.2||
      ['to','curve','gesture','lookAt'].some(key=>c[key]!==undefined))
     throw Error('Pivot requires idle, signed yaw change up to 180 degrees and 0.2s per step');
   plans.set(c,{c,delta,count});last.delete(c.actor);continue;
  }
  if(c.locomotion===undefined&&c.gesture===undefined&&c.curve===undefined){last.delete(c.actor);continue;}
  const v=c.position,w=c.to,curve=rounded.get(c)??(c.curve!==undefined&&w?curvePath(v,w,c.curve):null),D=curve?curve.length:w&&hypot(w[0]-v[0],w[2]-v[2]),dt=c.end-c.start;
  if(p.universe!=='hafiz-v1'||p.motionRig!=='articulated'||c.locomotion!=='grounded'||
   !['walk','run'].includes(c.action)||!D||v[1]!==w[1]||D>6*dt||dt<.25||
   c.yaw!==undefined||c.yawEnd!==undefined||(c.gesture!==undefined&&c.gesture!=='wave'))
    throw Error('Grounded walk/run needs a level path, automatic yaw, ≥0.25s and ≤6 units/s');
  const yaw=curve?.points[0].yaw??atan2(w[0]-v[0],w[2]-v[2]),prev=last.get(c.actor);
  const adjacent=prev&&prev.c.end===c.start&&prev.c.to.every((x,i)=>x===v[i]);
  if(c.sidestep&&dt+.000001<.45*Math.ceil(D/.42))throw Error('Allow 0.45s per sidestep of up to 0.42 units');
  const lateral=adjacent&&(c.sidestep||prev.c.sidestep);
  const facing=b=>b.sidestep==='right'?-PI/2:b.sidestep==='left'?PI/2:b.backward?PI:0;
  if(lateral&&cos(yaw+facing(c)-prev.endYaw-facing(prev.c))<1-1e-10)
   throw Error('Match body heading at sidestep joins');
  // A reversal with the same body heading ends one stride chain at zero
  // speed and starts the next immediately, with both feet together.
  const reverse=lateral||(adjacent&&!!c.backward!==!!prev.c.backward);
  const linked=adjacent&&!reverse&&cos(yaw-prev.endYaw)>1-1e-12;
  if(adjacent&&!linked&&!lateral&&(c.backward||prev.c.backward)&&!(reverse&&cos(yaw-prev.endYaw)<-1+1e-12))
   throw Error('Match body heading for backward transitions or use an explicit turn');
  const row={c,D,dt,yaw,endYaw:curve?.points.at(-1).yaw??yaw,curve,speed:D/dt,run:+(c.action==='run'),start:linked?prev.start+prev.D:0,
   origin:linked?prev.origin:v,steps:linked?prev.steps:[]};
  if(linked){prev.next=row;row.prev=prev}
  if(adjacent&&!linked&&!reverse&&p.motionTransitions!=='off')bridgeTurn(prev,row);
  row.steps.push(row);
  plans.set(c,row);last.set(c.actor,row);
 }
 return plans;
}
// Keep authored timestamps and positions. Reserve time on either side of a sharp join.
// Only plan a transfer when both clips can spare time without exceeding the speed limit.
function bridgeTurn(a,b){
 const delta=atan2(sin(b.yaw-a.endYaw),cos(b.yaw-a.endYaw));
 if(Math.abs(delta)<PI/12)return;
 const count=1+Math.ceil(Math.abs(delta)/(PI/4)-1e-9);
 const half=min(.157*count,.41*a.dt,.41*b.dt,a.dt-max(.25,a.D/6),b.dt-max(.25,b.D/6));
 if(half<count*.1-1e-9)return;
 const start=a.c.end-half,end=b.c.start+half;
 const turn={c:{start,end,position:b.c.position,yaw:a.endYaw},delta,count};
 a.exitTurn=b.entryTurn=turn;
 a.c={...a.c,end:start};
 b.c={...b.c,start:end};
 for(const r of [a,b]){
  r.dt=r.c.end-r.c.start;r.speed=r.D/r.dt;
 }
}
// Hermite interpolation with harmonic-mean velocities at internal joins.
export function distanceAt(r,t){
 const u=max(0,min(1,(t-r.c.start)/r.dt));
 const speed=b=>b?2*r.speed*b.speed/(r.speed+b.speed):0;
 return r.start+r.D*ease(u)+r.dt*u*(1-u)*((1-u)*speed(r.prev)-u*speed(r.next));
}
// Kinematic body mechanics: deterministic centered time samples, across linked
// segments, not frame history. Distance remains owned by the contact solver.
const clamp=(x,lo,hi)=>max(lo,min(hi,x));
export function motionDynamics(r,t,scale=1){
 const chain=r.steps,first=chain[0],last=chain.at(-1),total=last.start+last.D;
 const travel=time=>{
  if(time<=first.c.start)return 0;
  if(time>=last.c.end)return total;
  const row=chain.find(b=>time<=b.c.end)??last;
  return distanceAt(row,time);
 };
 const d=travel(t),h=.15;
 const before=travel(t-h),after=travel(t+h);
 const speed=(after-before)/(2*h);
 const acceleration=(after+before-2*d)/(h*h);
 const path=l=>{
  const row=chain.find(b=>l<=b.start+b.D)??last;
  return rowSample(row,clamp(l-row.start,0,row.D));
 };
 // Average curvature over a body-sized distance to avoid reacting to discrete
 // baked-path samples. Banking is proportional to centripetal acceleration.
 const span=max(.24*scale,min(.65*scale,speed*.23));
 const lo=max(0,d-span),hi=min(total,d+span);
 const curvature=hi-lo>1e-6?angleDiff(path(hi).yaw,path(lo).yaw)/(hi-lo):0;
 const lateral=speed*speed*curvature;
 const look=angleDiff(path(min(total,d+max(.16*scale,speed*.20))).yaw,path(d).yaw);
 return {speed,acceleration,lateral,look,
  pitch:clamp(.038*speed/scale+.065*acceleration/scale,-.16,.24),
  bank:-clamp(.072*lateral/scale,-.23,.23),
  lead:clamp(.62*look,-.35,.35)};
}
export function stridePose(a,r,t){
 if(r.c.sidestep)return sidePose(a,r,t);
 if(r.entryTurn&&t<=r.c.start)return pivotPose(a,r.entryTurn,t);
 if(r.exitTurn&&t>=r.c.end)return pivotPose(a,r.exitTurn,t);
 if(r.c.locomotion==='pivot')return pivotPose(a,r,t);
 const j=a.joints,scale=a.root.scale.x,hip=j.pelvis,body=j.spine;
 const d=distanceAt(r,t),total=r.steps.at(-1).start+r.steps.at(-1).D;
 // The two feet start and finish together. Interior contacts straddle each step boundary.
 if(r.scale!==scale){
  let n=0;
  for(const b of r.steps){
   b.n=n;b.count=max(1,Math.ceil(b.D/(scale*(b.run?.68:b.c.backward?.34:.49))));
   b.scale=scale;n+=b.count;
  }
 }
 // Add a transfer at the ends so the first planted foot starts at the origin.
 const last=r.steps.at(-1),contacts=last.n+last.count;
 const phase=(r.n+(d-r.start)*r.count/r.D)*(contacts+1)/contacts,k=Math.floor(phase),u=phase-k;
 const at=i=>{
  if(i<=0)return 0;
  if(i>=contacts)return total;
  const b=r.steps.find(step=>i<step.n+step.count);
  return b.start+(i-b.n)*b.D/b.count;
 };
 const fade=ease(min(d,total-d)/min(.48,total*.5));
 let run=r.run;
 if(r.prev)run=mix((r.prev.run+r.run)/2,run,ease((t-r.c.start)/min(.32,r.dt*.5)));
 if(r.next)run=mix((r.next.run+r.run)/2,run,ease((r.c.end-t)/min(.32,r.dt*.5)));
 const walk=1-run;
 // Blend the extra movement at changes of gait without changing the planned timestamps.
 let natural=+(r.c.gait==='natural');
 const weight=row=>+(row.c.gait==='natural');
 if(r.prev)natural=mix((weight(r.prev)+weight(r))/2,natural,ease((t-r.c.start)/min(.25,r.dt*.4)));
 if(r.next)natural=mix((weight(r.next)+weight(r))/2,natural,ease((r.c.end-t)/min(.25,r.dt*.4)));
 const drive=natural*fade;
 // Flight is symmetric around contact transfer. Never move a planted ankle.
 const flight=.058*drive*run*ease(1-min(u,1-u)/.16);
 const dynamics=natural>0?motionDynamics(r,t,scale):null;
 const stride=sin(PI*phase),sway=-stride*fade*(.065-.038*run+.013*natural*walk)
  -(dynamics?.bank??0)*.10*drive,twist=.105*fade*cos(PI*phase);
 const direction=r.c.backward?-1:1;
 const sample=l=>{
  const b=r.steps.find(step=>l<=step.start+step.D)??r.steps.at(-1);
  const local=max(0,min(b.D,l-b.start));
  const point=b.curve?sampleCurve(b.curve,local):{
   x:b.c.position[0]+sin(b.yaw)*local,z:b.c.position[2]+cos(b.yaw)*local,yaw:b.yaw};
  return direction<0?{...point,yaw:point.yaw+PI}:point;
 };
 // A walk stance foot moves from half a step ahead to half a step behind the pelvis.
 // The extra transfer half-steps at the chain ends therefore need half the center speed.
 const centered=i=>i<=0?at(0):i>=contacts+1?at(contacts):(at(i-1)+at(i))*.5;
 const walkRoot=mix(centered(k),centered(k+1),u);
 // Clip joins may have a different step cadence, so ease the centering back to
 // the path tangent right at each join to keep root velocity continuous.
 const joinWindow=min(.18,r.dt*.5);
 const joinGap=min(r.prev?abs(t-r.c.start):joinWindow,r.next?abs(r.c.end-t):joinWindow);
 const center=sample(mix(d,walkRoot,(walk+natural*run)*ease(joinGap/joinWindow))),x=cos(center.yaw),z=sin(center.yaw);
 j.root.position.set(center.x,r.origin[1],center.z);
 j.root.rotation.set(0,center.yaw,0);
 let y=.006*(1-fade)-fade*(.015+.020*run+(.012+.018*run)*cos(2*PI*phase));
 // Walk height comes from the stance leg's reach constraint, not a fixed cosine crouch.
 y=mix(y,.006*(1-fade)+fade*.012,walk);
 y+=flight+drive*run*(.034+.033*cos(2*PI*phase));
 const feet=[-1,1].map((s,i)=>{
  const planted=i===k%2,world=planted?at(k):mix(at(k-1),at(k+1),ease(u));
  const lift=mix(.14+.28*run,.105+.315*run,natural);
  const h=flight+(planted?0:fade*lift*sin(PI*Math.pow(u,1-.28*run-.035*drive))**2);
  const contact=l=>{const p=sample(l);return {x:p.x+s*.19*scale*cos(p.yaw),z:p.z-s*.19*scale*sin(p.yaw),yaw:p.yaw}};
  const A=contact(d>=total-1e-9?total:planted?at(k):at(k-1)),B=contact(d>=total-1e-9?total:planted?at(k):at(k+1)),q=planted?0:ease(u-drive*(.048+.095*run)*sin(PI*u)**2);
  const wx=mix(A.x,B.x,q),wz=mix(A.z,B.z,q),heading=A.yaw+atan2(sin(B.yaw-A.yaw),cos(B.yaw-A.yaw))*q;
  const dx=(wx-center.x)/scale,dz=(wz-center.z)/scale;
  const fx=dx*x-dz*z-sway,fz=dx*z+dz*x;
  const X=fx*cos(twist)-fz*sin(twist)-s*.19,Z=fx*sin(twist)+fz*cos(twist);
  // Keep a slight knee flex in stance instead of locking or over-bending the leg.
  const reach=.786-.003*walk*fade;
  y=min(y,h-.78+sqrt(max(0,reach**2-X*X-Z*Z)));
  return {X,Z,h,world,planted:planted&&flight===0,heading,wx,wz};
 });
 hip.position.set(sway,y,0);hip.rotation.set(0,twist,0);
 for(const [i,side] of ['left','right'].entries()){
  const s=i?1:-1;
  const footPitch=feet[i].planted?0:mix(feet[i].h*(1.9*cos(PI*u)-.5),fade*(.24-.08*u)*sin(2*PI*u),walk);
  solveFoot(j,side,feet[i],y,center.yaw,u,direction*footPitch+drive*run*(i===k%2?0:.25*sin(2*PI*u)*sin(PI*u)));
  const wave=!i&&r.c.gesture==='wave'?ease(min(t-r.c.start,r.c.end-t)/.36):0;
  const swing=-direction*s*cos(PI*phase-mix(.18-.79*natural,-.785,walk));
  const armBase=run*(.16+.31*run-.18*natural);
  // The outside arm widens slightly while the inside arm stays closer.
  const counter=drive*max(0,s*(dynamics?.bank??0))*.55;
  j[side+'Arm'].rotation.set(mix(fade*(swing*(.42+.28*run)+armBase),-.31,wave),0,s*mix(.08+.07*fade+counter,1.64,wave),'XYZ');
  j[side+'Elbow'].rotation.set(mix(-fade*(.31+.79*run+swing*mix(-.16,.12,run)),-.48,wave),0,s*wave*(.78+.32*sin(10*t)));
  j[side+'Hand'].rotation.set(.13*fade*swing+.075*drive*sin(PI*phase-.5)*s*(1-wave),0,s*.27*wave*sin(10*t-.6));
 }
 // Ease the independent personality layer into a neutral pose at each pivot.
 const blendIn=r.steps[0].entryTurn?ease((t-r.steps[0].c.start)/.26):1;
 const blendOut=last.exitTurn?ease((last.c.end-t)/.26):1;
 const mixHead=blendIn*blendOut;
 j.head.rotation.set(j.head.rotation.x*mixHead,j.head.rotation.y*mixHead,j.head.rotation.z*mixHead);
 const ahead=sample(min(total,d+.45*scale)).yaw;
 const behind=sample(max(0,d-.45*scale)).yaw;
 const turn=atan2(sin(ahead-behind),cos(ahead-behind));
 const brake=last.exitTurn?ease((t-last.c.end+.45)/.28)*ease((last.c.end-t)/.17):0;
 const oldLean=fade*(.047+.145*run)-.085*brake;
 // Forward pitch on acceleration, upright/back on braking, lean into turns.
 // Legacy clips retain the original pose exactly.
 const lean=direction*mix(oldLean,fade*((dynamics?.pitch??0)+.045*run)-.085*brake,natural);
 const oldRoll=-.44*sway-fade*max(-.16,min(.16,turn*(.12+.09*run)));
 const roll=mix(oldRoll,-.44*sway+fade*(dynamics?.bank??0),natural);
 body.rotation.set(lean,-1.8*twist+drive*.25*(dynamics?.lead??0),roll);
 body.position.set(0,-1,0).applyQuaternion(body.quaternion);body.position.y+=1;
 j.head.rotation.x+=fade*.036*sin(2*PI*phase-.48)-lean*.62;
 j.head.rotation.y+=.7*twist+mix(fade*.65*atan2(sin(ahead-center.yaw),cos(ahead-center.yaw)),fade*(dynamics?.lead??0),natural);
 // Counter-rotate the head against bank to keep the gaze readable.
 j.head.rotation.z+=.4*sway-drive*.62*(dynamics?.bank??0);
 a.follow(t,fade*1.3*cos(PI*phase-.35));
 return feet;
}

function solveFoot(j,side,{X,Z,h,heading},y,yaw,u,pitch=h*(1.9*cos(PI*u)-.5)){
  const down=.78+y-h;
  const bend=acos(max(-1,min(1,(X*X+Z*Z+down*down-.403**2-.383**2)/(2*.403*.383))));
  const leg=j[side+'Leg'],knee=j[side+'Knee'],foot=j[side+'Foot'];
  leg.rotation.set(-atan2(Z,hypot(X,down))-atan2(.383*sin(bend),.403+.383*cos(bend)),0,atan2(X,down),'ZXY');
  knee.rotation.set(bend,0,0);
  foot.quaternion.copy(j.pelvis.quaternion).multiply(leg.quaternion).multiply(knee.quaternion).invert();
  foot.rotateY(heading-yaw);
  foot.rotateX(pitch);
}
// Alternate support feet. Each stance holds its previous world angle until lift-off.
function pivotPose(a,{c,delta,count},t){
 const j=a.joints,dir=Math.sign(delta),scale=a.root.scale.x;
 const u=max(0,min(1,(t-c.start)/(c.end-c.start)));
 const phase=count*max(0,min(1,(u-.14)/.75)),k=min(count-1,Math.floor(phase)),f=phase-k;
 const swing=k%2?-dir:dir,progress=ease((f-.08)/.84);
 const weight=ease(u/.14)*ease((1-u)/.11);
 const sway=-dir*.079*sin(PI*phase)*weight;
 const yaw=c.yaw+delta*ease((u-.13)/.77);
 j.root.position.set(...c.position);
 j.root.rotation.set(0,yaw,0);
 let y=.006-weight*(.048+.014*cos(2*PI*phase));
 const angle=i=>c.yaw+delta*max(0,min(1,i/(count-1)));
 const feet=[-1,1].map(s=>{
  const planted=s!==swing||f<=.08||f>=.92;
  const heading=s===swing?mix(angle(k-1),angle(k+1),progress):angle(k);
  const lift=s===swing?sin(PI*progress):0;
  const radius=s*(.19+.055*lift),h=.125*lift;
  const X=radius*cos(heading-yaw)-s*.19-sway,Z=-radius*sin(heading-yaw);
  y=min(y,h-.78+sqrt(max(0,.786**2-X*X-Z*Z)));
  return {X,Z,h,planted,heading,wx:c.position[0]+scale*radius*cos(heading),wz:c.position[2]-scale*radius*sin(heading)};
 });
 j.pelvis.position.set(sway,y,0);j.pelvis.rotation.set(0,0,0);
 const lead=dir*min(1,Math.abs(delta)/1.4)*ease(u/.22)*ease((1-u)/.32);
 for(const [i,side] of ['left','right'].entries()){
  const s=i?1:-1;
  solveFoot(j,side,feet[i],y,yaw,progress);
  j[side+'Arm'].rotation.set(s*(.17*lead+1.4*sway),0,s*(.08+.105*weight),'XYZ');
  j[side+'Elbow'].rotation.set(-.27*weight,0,0);
  j[side+'Hand'].rotation.set(.08*s*lead,0,0);
 }
 const spine=j.spine;
 spine.rotation.set(.027*weight,.19*lead,-.44*sway);
 spine.position.set(0,-1,0).applyQuaternion(spine.quaternion);spine.position.y+=1;
 j.head.rotation.set(.035*weight,.39*lead,.35*sway);
 a.follow(t,-lead+1.8*sway);
 return feet;
}

// Step out, transfer weight, close the trailing foot. The two contact
// windows never overlap in flight. Derive everything from absolute time.
function sidePose(a,r,t){
 const {c,D,dt}=r,j=a.joints,scale=a.root.scale.x;
 const dir=c.sidestep==='right'?1:-1,yaw=r.yaw-dir*PI/2;
 const count=Math.ceil(D/.42),width=D/count;
 const phase=count*clamp((t-c.start)/dt,0,1),k=min(count-1,Math.floor(phase)),u=phase-k;
 const lead=ease((u-.07)/.37),trail=ease((u-.56)/.37);
 // Keep the camera and torso moving through double support. Only the
 // first and final contacts ease to zero speed. Feet remain in world space.
 const ramp=x=>x*x*(2-x);
 const travel=phase<.5?.5*ramp(2*phase):count-phase<.5?count-.5*ramp(2*(count-phase)):phase;
 const progress=travel/count;
 const weight=sin(PI*u)**2;
 const sway=-dir*.086*sin(2*PI*u)*sin(PI*u);
 j.root.position.set(...c.position.map((v,i)=>mix(v,c.to[i],progress)));
 j.root.rotation.set(0,yaw,0);
 let y=.006-.038*weight;
 const feet=[-1,1].map(s=>{
  const f=s===dir?lead:trail,planted=f===0||f===1;
  const h=planted?0:.105*sin(PI*f),X=dir*width*(k+f-travel)/scale-sway;
  y=min(y,h-.78+sqrt(max(0,.786**2-X**2)));
  const offset=(s*.19+X+sway)*scale;
  return {X,Z:0,h,planted,heading:yaw,wx:j.root.position.x+offset*cos(yaw),wz:j.root.position.z-offset*sin(yaw)};
 });
 j.pelvis.position.set(sway,y,0);j.pelvis.rotation.set(0,0,0);
 const look=dir*ease(phase/.32)*ease((count-phase)/.44);
 for(const [i,side] of ['left','right'].entries()){
  const s=i?1:-1;
  solveFoot(j,side,feet[i],y,yaw,u,0);
  j[side+'Arm'].rotation.set(.95*s*sway,0,s*(.08+.14*weight)-sway,'XYZ');
  j[side+'Elbow'].rotation.set(-.26*weight,0,0);
  j[side+'Hand'].rotation.set(0,0,0);
 }
 j.spine.rotation.set(.04*weight,.08*look,-.6*sway);
 j.spine.position.set(0,-1,0).applyQuaternion(j.spine.quaternion);j.spine.position.y+=1;
 j.head.rotation.y+=.22*look;j.head.rotation.z+=.35*sway;
 a.follow(t,sway);
 return feet;
}
