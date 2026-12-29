// Project-time character performance and speaker cues. No wall-clock state.
const actions=['dance','idle','walk','run','sitDown','sit','standUp','reach','pickUp','wave','talk'];
const expressions=["happy","neutral","sad","excited","laugh","smirk","angry","sleepy","dizzy","annoyed","pout","furious","surprised","blush","shy","worried","content","panic","giggle","scold","love","confused","awkward","blank"];
const vec=v=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isFinite(x)&&Math.abs(x)<=1000);
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const mix=(a,b,q)=>a+(b-a)*q;
function validWindow(c,d){return c&&Number.isFinite(c.start)&&Number.isFinite(c.end)&&c.start>=0&&c.end>c.start&&c.end<=d}
function noOverlap(rows,key){
  const groups=new Map();for(const row of rows){const k=key(row);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(row)}
  for(const group of groups.values()){group.sort((a,b)=>a.start-b.start);for(let i=1;i<group.length;i++)if(group[i].start<group[i-1].end)throw Error('Overlapping performance or dialogue')}
}
export function validatePerformance(p){
  if(p.motionRig!==undefined&&!['legacy','articulated'].includes(p.motionRig))throw Error('Invalid motion rig');
  const ids=new Set(['hafiz',...(p.cast??[]).map(c=>c.id)]), clips=p.performance??[], cues=p.dialogue??[];
  if(!Array.isArray(clips)||clips.length>500||!Array.isArray(cues)||cues.length>500)throw Error('Invalid performance timeline');
  if(clips.length&&p.motionRig!=='articulated')throw Error('Performance requires articulated motionRig');
  for(const c of clips)if(!validWindow(c,p.duration)||!ids.has(c.actor)||!actions.includes(c.action)||!vec(c.position)||(c.to!==undefined&&!vec(c.to))||(c.yaw!==undefined&&!Number.isFinite(c.yaw))||(c.yawEnd!==undefined&&!Number.isFinite(c.yawEnd))||(c.expression!==undefined&&!expressions.includes(c.expression))||(c.lookAt!==undefined&&(!ids.has(c.lookAt)||c.lookAt===c.actor))||(c.reachTarget!==undefined&&(!vec(c.reachTarget)||!['reach','pickUp'].includes(c.action))))throw Error('Invalid performance clip');
  for(const c of clips)if(c.jump!==undefined){
    const j=c.jump;
    if(!j||c.bodyMode!=='manual'||c.supportFoot!==undefined||c.action!=='idle'||!c.poseKeys||
       ![j.takeoff,j.land,j.height].every(Number.isFinite)||j.takeoff<0||j.land<=j.takeoff||
       j.land>c.end-c.start+1e-7||j.height<=0||j.height>5)
      throw Error('Jump requires a manual idle pose sequence with takeoff, land and height');
  }
  for(const c of cues)if(!validWindow(c,p.duration)||!ids.has(c.actor)||typeof c.text!=='string'||c.text.length<1||c.text.length>120)throw Error('Invalid dialogue cue');
  noOverlap(clips,c=>c.actor);noOverlap(cues,()=>0);return p;
}
const active=(c,t,d)=>t>=c.start&&(t<c.end||(t===d&&c.end===d));
export function dialogueAt(cues,t,duration){return cues.find(c=>active(c,t,duration))??null}
export function performanceAt(clips,t,duration){return clips.filter(c=>active(c,t,duration))}
export function poseAt(c,t){
  const d=c.end-c.start,u=Math.max(0,Math.min(d,t-c.start)),q=smooth(u/d),v=c.to??c.position;
  const p=c.position.map((x,i)=>mix(x,v[i],q));
  const dx=v[0]-c.position[0],dz=v[2]-c.position[2];
  const yawStart=c.yaw??(Math.hypot(dx,dz)>.001?Math.atan2(dx,dz):0);const delta=(c.yawEnd??yawStart)-yawStart;const yaw=yawStart+Math.atan2(Math.sin(delta),Math.cos(delta))*q;
  let hip=0,knees=[0,0],legs=[0,0],arms=[0,0],elbows=[0,0],armZ=[-.08,.08],head=0;
  const envelope=smooth(u/.25)*smooth((d-u)/.25);
  if(c.action==='walk'||c.action==='run'){
    const run=c.action==='run',dist=Math.hypot(dx,dz),phase=2*Math.PI*(dist>.001?dist*q/(run?1.55:1.05):u*(run?2.4:1.5));
    const amp=(run?.85:.5)*envelope;
    for(let i=0;i<2;i++){const s=i?1:-1,w=s*Math.sin(phase);legs[i]=amp*w;knees[i]=Math.max(0,w)*(run?.95:.55)*envelope;arms[i]=-amp*w*.85;elbows[i]=-(run?.8:.18)*envelope}
    hip=(run?.055:.025)*envelope*Math.abs(Math.sin(phase*2));head=run?-.09*envelope:0;
  }else if(['sitDown','sit','standUp'].includes(c.action)){
    const w=c.action==='sit'?1:c.action==='sitDown'?q:1-q;hip=-.43*w;legs=[-1.48*w,-1.48*w];knees=[1.48*w,1.48*w];arms=[-.25*w,-.25*w];elbows=[-.23*w,-.23*w];head=.07*w;
  }else if(c.action==='reach'||c.action==='pickUp'){
    const w=Math.sin(Math.PI*u/d)**2;arms[1]=-.85*w;elbows[1]=-.34*w;
    if(c.action==='pickUp'){hip=-.35*w;legs=[-.6*w,-.6*w];knees=[.9*w,.9*w];head=.25*w}
  }else if(c.action==='wave'){
    armZ[1]=.08+(1.85+.25*Math.sin(u*7))*envelope;elbows[1]=-.35*envelope;
  }else if(c.action==='talk'){arms[1]=-.25*envelope*(.5+.5*Math.sin(u*5));elbows[1]=-.38*envelope;}
  if(c.action==='idle'||c.action==='talk'){if(!c.bodyMode)hip+=.009*Math.sin(u*2.1);head+=.025*Math.sin(u*2.7);arms[0]+=.045*Math.sin(u*2.3);elbows[0]-=.06;}
  if(c.jump&&u>c.jump.takeoff&&u<c.jump.land){
    const flight=(u-c.jump.takeoff)/(c.jump.land-c.jump.takeoff);
    hip+=4*c.jump.height*flight*(1-flight);
  }
  p[1]+=hip;
  return {position:p,yaw,legs,knees,arms,elbows,armZ,head,expression:c.expression??'neutral'};
}
// Blend joint angles across adjacent clips, without changing authored position.
export function blendedPose(c,clips,t){
 const v=poseAt(c,t),prev=clips.find(x=>x.actor===c.actor&&Math.abs(x.end-c.start)<1e-7);
 if(!prev)return v;
 const span=Math.min(.28,(c.end-c.start)*.35),w=smooth((t-c.start)/span);
 if(w>=1)return v;
 const a=poseAt(prev,prev.end);
 for(const k of ['legs','knees','arms','elbows','armZ'])v[k]=v[k].map((x,i)=>mix(a[k][i],x,w));
 v.head=mix(a.head,v.head,w);
 return v;
}
// Two-link arm IK in actor-local coordinates. Clamp unreachable targets.
export function solveArmIK(x,y,z,l1,l2){
 const distance=Math.hypot(x,y,z),d=Math.max(Math.abs(l1-l2)+1e-5,Math.min(l1+l2-1e-5,distance));
 const bend=Math.acos(Math.max(-1,Math.min(1,(d*d-l1*l1-l2*l2)/(2*l1*l2))));
 const offset=Math.atan2(l2*Math.sin(bend),l1+l2*Math.cos(bend));
 return {pitch:-Math.atan2(Math.hypot(x,z),-y)+offset, yaw:Math.atan2(x,z), elbow:-bend};
}
function reachIK(a,c,t){
 if(!c.reachTarget||a.root.userData.identity===undefined)return;
 const j=a.joints,arm=j.rightArm,elbow=j.rightElbow,hand=j.rightHand;
 const [x,y,z]=c.reachTarget.map((v,i)=>v-[arm.position.x,arm.position.y,arm.position.z][i]);
 const v=solveArmIK(x,y,z,Math.abs(elbow.position.y),Math.abs(hand.position.y));
 const w=Math.sin(Math.PI*Math.max(0,Math.min(1,(t-c.start)/(c.end-c.start))))**2;
 // YXZ keeps the reach plane aligned with the horizontal target direction.
 arm.rotation.order='YXZ';
 arm.rotation.set(mix(arm.rotation.x,v.pitch,w),v.yaw*w,arm.rotation.z*(1-w));
 elbow.rotation.x=mix(elbow.rotation.x,v.elbow,w);
}
// Distance-driven stance/swing targets in the sagittal plane.
// During stance the target moves backwards by the travelled distance.
export function gaitTarget(distance,stride,side,lift,run=false){
 const phase=((distance/stride+side*.5)%1+1)%1;
 const stance=run?.48:.62,span=stride*stance;
 if(phase<stance)return {z:span/2-phase*stride,y:0};
 const u=(phase-stance)/(1-stance);
 if(run){const recovery=Math.pow(Math.sin(Math.PI*u),2);return {z:-span/2+span*smooth(u*u),y:lift*recovery};}
 return {z:-span/2+span*smooth(u),y:lift*Math.pow(Math.sin(Math.PI*u),1.5)};
}
export function solveLegIK(z,down,l1,l2){
 const d=Math.max(Math.abs(l1-l2)+1e-6,Math.min(l1+l2-1e-6,Math.hypot(z,down)));
 const knee=Math.acos(Math.max(-1,Math.min(1,(d*d-l1*l1-l2*l2)/(2*l1*l2))));
 return {hip:-Math.atan2(z,down)-Math.atan2(l2*Math.sin(knee),l1+l2*Math.cos(knee)),knee};
}
function plantedGait(a,c,t,v){
 if(!a.root.userData.identity||!['walk','run'].includes(c.action)||!c.to)return;
 const dx=c.to[0]-c.position[0],dz=c.to[2]-c.position[2],dist=Math.hypot(dx,dz);
 if(dist<.01||Math.abs(c.to[1]-c.position[1])>.001)return;
 const direction=Math.atan2(dx,dz);
 if(Math.abs(Math.atan2(Math.sin(v.yaw-direction),Math.cos(v.yaw-direction)))>.03)return;
 const u=Math.max(0,Math.min(1,(t-c.start)/(c.end-c.start))),q=smooth(u),scale=a.root.scale.y;
 const run=c.action==='run',stride=run?.88:.65,travel=dist*q/scale;
 const weight=smooth(u/.12)*smooth((1-u)/.12);
 const j=a.joints;
 for(const [i,side] of ['left','right'].entries()){
   const leg=j[side+'Leg'],knee=j[side+'Knee'],l1=Math.abs(knee.position.y),l2=.403;
   const target=gaitTarget(travel,stride,i,run?.30:.07,run);
   const down=l1+l2-.025+(v.position[1]-c.position[1])/scale-target.y;
   const ik=solveLegIK(target.z,down,l1,l2);
   leg.rotation.x=mix(leg.rotation.x,ik.hip,weight);
   knee.rotation.x=mix(knee.rotation.x,ik.knee,weight);
   const phase=((travel/stride+i*.5)%1+1)%1;
   const swing=Math.cos(phase*Math.PI*2);
   const arm=j[side+"Arm"],elbow=j[side+"Elbow"];
   arm.rotation.x=mix(arm.rotation.x,swing*(run?.72:.43),weight);
   elbow.rotation.x=mix(elbow.rotation.x,run?-.95-.25*swing:-.24-.12*swing,weight);
 }
}
// Stable personality profiles; no geometry or identity changes.
const personality=Object.freeze({
 HAFIZ_001:[1.12,1.0],MAMA_002:[.72,.8],PAPA_003:[.65,.72],
 HANA_004:[1.35,1.25],ATQO_005:[.88,.9],RAKA_006:[1.4,1.1],
 NAUFAL_007:[.76,.85],BU_RATNA_008:[.95,.85],PAK_BAYU_009:[.72,.8],
 BU_SARI_010:[1.05,.95],NISA_011:[1.08,1.05],BIMO_012:[1.25,1.15]
});
export function personalityMotion(identity,action,u){
 const [energy,tempo]=personality[identity]??[1,1];
 const talking=action==='talk',idle=action==='idle',moving=['walk','run'].includes(action);
 const phase=u*2.4*tempo;
 return {headYaw:(talking?.075:idle?.035:.015)*energy*Math.sin(phase),
 headRoll:(talking?.045:.018)*energy*Math.sin(phase*.73),
 lean:moving?(action==='run'?.075:.025):0,
 gesture:talking?.09*energy*Math.sin(phase*1.8):0};
}
// Apply gaze after all actors have been posed, so evaluation order cannot affect it.
export function gazeAngles(x,y,z){
 return {yaw:Math.max(-.8,Math.min(.8,Math.atan2(x,z))),pitch:Math.max(-.35,Math.min(.35,-Math.atan2(y,Math.hypot(x,z))))};
}
function applyGaze(actors,clips,t,duration){
 for(const c of performanceAt(clips,t,duration)){
   if(!c.lookAt)continue;
   const a=actors.get(c.actor),b=actors.get(c.lookAt);
   if(!a?.root.visible||!b?.root.visible)continue;
   const h=a.joints.head,other=b.joints.head;
   const target=other.getWorldPosition(other.position.clone());
   a.root.worldToLocal(target);target.sub(h.position);
   const v=gazeAngles(target.x,target.y,target.z);
   const w=smooth((t-c.start)/.3)*smooth((c.end-t)/.3);
   h.rotation.y=mix(h.rotation.y,v.yaw,w);h.rotation.x=mix(h.rotation.x,v.pitch,w);
   a.gaze?.((v.yaw-h.rotation.y)*w,(v.pitch-h.rotation.x)*w);
 }
}
export function applyPerformance(actors,clips,t,duration,owners){
  for(const c of performanceAt(clips,t,duration)){
    const a=actors.get(c.actor),j=a.joints,owner=owners?.get(c.actor)?.owner;
    // Solver-owned clips only contribute non-authoritative layers here. Their
    // authoritative joints are written once by stridePose/pivotPose/dancePose.
    if(owner==='dance'||owner==='pivot'){
      a.face(c.expression??'neutral',0,t);
      continue;
    }
    if(owner==='stride'){
      const v=blendedPose(c,clips,t);
      j.head.rotation.set(v.head,0,0);
      if(a.root.userData.identity){
        const m=personalityMotion(a.root.userData.identity,c.action,t-c.start);
        j.head.rotation.y+=m.headYaw;j.head.rotation.z+=m.headRoll;
        j.head.rotation.x-=m.lean;
      }
      a.face(v.expression,0,t);
      continue;
    }
    const v=blendedPose(c,clips,t);
    j.root.position.set(...v.position);j.root.rotation.set(0,v.yaw,0);j.head.rotation.set(v.head,0,0);
    for(const [i,side] of ['left','right'].entries()){
      j[side+'Leg'].rotation.set(v.legs[i],0,0);j[side+'Knee'].rotation.set(v.knees[i],0,0);
      j[side+'Arm'].rotation.set(v.arms[i],0,v.armZ[i]);j[side+'Elbow'].rotation.set(v.elbows[i],0,0);
    }
    plantedGait(a,c,t,v);
    reachIK(a,c,t);
    if(a.root.userData.identity){
      const m=personalityMotion(a.root.userData.identity,c.action,t-c.start);
      j.head.rotation.y+=m.headYaw;j.head.rotation.z+=m.headRoll;
      j.leftArm.rotation.x+=m.gesture;j.leftElbow.rotation.x-=Math.abs(m.gesture);
      // Head counter-tilt suggests forward momentum without moving planted feet.
      j.head.rotation.x-=m.lean;
    }
    a.face(v.expression,0,t);
  }
  applyGaze(actors,clips,t,duration);
}
