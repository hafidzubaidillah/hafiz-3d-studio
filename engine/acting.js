// Additive acting leaves the lower body alone. Explicit body poses run after it.
const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
const {sin,cos,PI}=Math;
export function validateActing(project){
 if(project.acting!==undefined&&project.acting!=='expressive'&&project.acting!=='legacy')throw Error('Invalid acting mode');
 for(const c of project.performance??[]){
  if(c.faceIntensity!==undefined&&(!Number.isFinite(c.faceIntensity)||c.faceIntensity<0||c.faceIntensity>1))throw Error('Invalid face intensity');
  if(c.bodyMode!==undefined&&(!['manual','planted','upper'].includes(c.bodyMode)||(!c.poseKeys&&!c.pose)||
    (c.bodyMode==='planted'&&(c.yawEnd!==undefined||c.action==='sit'))))
   throw Error('Invalid body pose mode');
  if(c.supportFoot!==undefined&&(c.bodyMode!=='manual'||!['left','right'].includes(c.supportFoot)||
     c.action==='sit'||c.yawEnd!==undefined))throw Error('Invalid support foot');
  if(c.poseSparse!==undefined&&(typeof c.poseSparse!=="boolean"||!c.poseKeys))throw Error("Invalid sparse pose");
  if(c.poseEase!==undefined&&(c.poseEase!=='flow'||!c.poseKeys))throw Error('Invalid pose easing');
  if(c.poseKeys!==undefined){
   const keys=c.poseKeys;
   if(c.pose!==undefined||!Array.isArray(keys)||keys.length<2||keys.length>64)
    throw Error('Invalid pose sequence');
   const duration=c.end-c.start;
   for(const [i,key] of keys.entries()){
    if(!Number.isFinite(key?.time)||key.time<0||key.time>duration+1e-7||
       (i&&key.time<=keys[i-1].time)||!validPose(key.pose,c.bodyMode,c.supportFoot)||
       !c.poseSparse&&Object.keys(key.pose).sort().join()!==Object.keys(keys[0].pose).sort().join())
     throw Error('Invalid pose key');
   }
   if((project.attachments??[]).some(a=>a.to&&a.start<c.end&&a.end>c.start&&
      (a.actor===c.actor||a.to.actor===c.actor)))throw Error('Pose sequence overlaps handoff');
  }
  if(c.pose!==undefined||c.poseKeys!==undefined){
   const walking=c.bodyMode==='upper'&&['walk','run'].includes(c.action)&&c.locomotion==='grounded'&&c.to;
   if((!walking&&(!['idle','talk','sit'].includes(c.action)||c.locomotion||c.to))||
      (c.pose!==undefined&&!validPose(c.pose,c.bodyMode,c.supportFoot)))throw Error('Invalid stationary pose');
  }
  if(c.actingGesture!==undefined&&!ACTING_GESTURES.includes(c.actingGesture))throw Error('Invalid acting gesture');
  if(c.intensity!==undefined&&(!Number.isFinite(c.intensity)||c.intensity<0||c.intensity>1))
   throw Error('Acting intensity must be between 0 and 1');
 }
}
export function act(actors,owners,t,attachments=[]){
 for(const [id,{clip:c,owner}] of owners){
  if(!c?.intensity||!['procedural','stride'].includes(owner))continue;
  if(!['talk','idle','wave','walk','run'].includes(c.action))continue;
  const a=actors.get(id),j=a.joints,b=j.spine;
  if(!b||!a.root.visible)continue;
  const local=t-c.start,d=c.end-c.start,u=local/d;
  const fade=Math.min(.22,d*.21);
  const w=c.intensity*smooth(local/fade)*smooth((d-local)/fade);
  if(w<=0)continue;
  const held=attachments.some(p=>p.start<=t&&t<p.end&&(p.actor===id||p.to?.actor===id));
  if(held)continue;
  const h=j.head.rotation,L=j.leftArm.rotation,R=j.rightArm.rotation;
  const le=j.leftElbow.rotation,re=j.rightElbow.rotation;
  let pitch=0,roll=0,turn=0,nod=0,tilt=0,yaw=0;
  if(owner==='stride'){
   // Use the actual gait as a clock, including curved paths and linked clips.
   const run=c.action==='run',swing=Math.tanh(j.leftLeg.rotation.x-j.rightLeg.rotation.x);
   const accel=Math.exp(-((u-.15)**2)/.014)-.68*Math.exp(-((u-.88)**2)/.012);
   pitch=(run?.105:.058)*accel;
   roll=.026*swing;turn=-.046*swing;
   nod=-.58*pitch;tilt=-.72*roll;
   R.x+=w*swing*(run?.22:.12);
   if(c.gesture!=='wave')L.x-=w*swing*(run?.22:.12);
   re.x-=w*(.09+.09*swing);
   if(c.gesture!=='wave')le.x-=w*(.09-.09*swing);
  }else{
   const phase=Array.from(id).reduce((n,ch)=>n+ch.charCodeAt(0),0)%9*.43;
   const beat=local*5.4+phase,breath=sin(2.5*t+phase);
   const pulse=(center,width)=>Math.exp(-(((local-center)/width)**2));
   pitch=.018*breath;roll=.026*sin(t*1.73+phase);tilt=-roll*.55;
   const pose=(l,r,el,er,spreadL,spreadR)=>{
    L.x+=w*l;R.x+=w*r;le.x+=w*el;re.x+=w*er;
    L.z-=w*spreadL;R.z+=w*spreadR;
   };
   if(c.action==='wave'){
    turn=-.16;roll=.075;tilt=.085;nod=.07*sin(beat);
    R.z+=w*.16*sin(local*9);re.z+=w*.32*sin(local*9-.6);
    j.rightHand.rotation.z+=w*.29*sin(local*9-1.15);
   }else if(['surprised','panic'].includes(c.expression)){
    const recoil=pulse(Math.min(.33,d*.32),Math.min(.18,d*.2));
    const hold=.45+.55*recoil;
    pitch=-.31*recoil+.07*pulse(.65,.17)-.045;
    nod=.19*recoil-.09;tilt=.08*cos(local*6);
    pose(-.73*hold,-.9*hold,-1.12*hold,-1.04*hold,.98*hold,.81*hold);
   }else if(['laugh','giggle','excited'].includes(c.expression)){
    const bounce=.5+.5*cos(local*13);
    pitch=.04+.17*bounce;nod=-.3+.1*sin(local*13-.65);
    roll=.1*sin(local*4);tilt=-roll*.45;
    pose(-.53,-.25,-.96,-.7,.26,.58+.21*bounce);
   }else if(['angry','furious','scold'].includes(c.expression)){
    const jab=pulse(.4,.15)+.86*pulse(1.04,.19);
    pitch=.12+.13*jab;turn=-.21*jab;nod=-.04+.09*jab;
    pose(-.16,-.36-.89*jab,-.56,-1+.78*jab,.38,.2);
   }else if(['confused','awkward','worried'].includes(c.expression)){
    const shrug=smooth(local/.5);
    tilt=.26*shrug;turn=.1*sin(beat*.6);yaw=-.18*cos(beat*.7);
    pose(-.4,-.52,-1.16,-1.09,.79*shrug,.55*shrug);
   }else if(c.action==='talk'){
    const first=.5+.5*sin(beat),second=.5+.5*sin(beat*.73-1.3);
    turn=.13*sin(beat*.57);roll=.046*cos(beat*.6);
    nod=.088*sin(beat-.62);yaw=-.55*turn;
    pose(-.16-.44*first,-.17-.35*second,-.37-.54*second,-.48-.45*first,.16+.3*first,.15+.25*second);
   }
  }
  // Rotate around the waist, preserving the existing spine translation.
  const pivot=b.position.clone().set(0,1,0).applyQuaternion(b.quaternion);
  b.rotation.x+=pitch*w;b.rotation.y+=turn*w;b.rotation.z+=roll*w;
  b.position.add(pivot).sub(pivot.set(0,1,0).applyQuaternion(b.quaternion));
  if(!c.lookAt){h.x+=nod*w;h.z+=tilt*w;h.y+=yaw*w}
 }
}

// Expressive mode is opt-in; all poses are sampled from time, never from the previous frame.
export const ACTING_GESTURES=['auto','explain','shrug','recoil','laugh','insist','think','celebrate','listen'];
export const UPPER_JOINTS=['head','spine','leftArm','rightArm','leftElbow','rightElbow','leftHand','rightHand'];
export function actingBlocked(id,info,t,attachments=[]){
 return ['dance','pivot'].includes(info?.owner)||['reach','pickUp'].includes(info?.action)||
  attachments.some(p=>p.start<=t&&t<p.end&&(p.actor===id||p.to?.actor===id));
}
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const pulse=(t,c,w)=>Math.exp(-(((t-c)/w)**2));
const mix=(a,b,w)=>a+(b-a)*w;
const choose=(expr,speaking)=>({
 surprised:'recoil',panic:'recoil',confused:'shrug',awkward:'shrug',worried:'think',
 laugh:'laugh',giggle:'laugh',angry:'insist',furious:'insist',scold:'insist',excited:'celebrate',
 sad:'listen',sleepy:'listen',shy:'think',happy:speaking?'explain':'celebrate'
}[expr]??(speaking?'explain':'listen'));

// Targets are upper-body angles in radians, with separate shoulder/elbow/wrist channels.
// Wide gestures point away from the torso; no foot, pelvis or root ownership is changed.
function phrasePose(style,t,d,side){
 const u=clamp(t/d,0,1),b=t*5.2,beat=.5+.5*sin(b),other=.5+.5*sin(b*.77-1.2);
 const first=pulse(u,.24,.15),second=pulse(u,.68,.17);
 let spine=[0,0,0],head=[0,0,0],l=[-.17,0,-.22],r=[-.17,0,.22],el=[-.16,0,0],er=[-.16,0,0],wl=[0,0,0],wr=[0,0,0],brow=0,eye=0,gaze=0,mouth=0;
 switch(style){
  case 'explain':
   spine=[.035+.07*first,-.13*(first-second),-.05*(first-second)];
   head=[-.045+.09*first,.07*(first-second),.11*(second-first)];
   l=[-.30-.48*second,.12,-.32-.42*second];r=[-.36-.65*first,-.17,.38+.37*first];
   el=[-.42-.68*second,0,.11];er=[-.56-.48*first,0,-.12];wl=[0,.14,.16];wr=[0,-.23,-.20];
   brow=.6*first-.24*second;eye=.25*first;gaze=.20*(first-second);break;
  case 'shrug':
   spine=[-.065,.10*sin(b*.55),.115];head=[-.14,.23*sin(b*.65),-.31];
   l=[-.65,.24,-1.21];r=[-.40,-.22,.94];el=[-1.30,0,.13];er=[-1.16,0,-.18];
   wl=[-.13,.34,.21];wr=[-.14,-.31,-.21];brow=.64;eye=.2;gaze=.36*cos(b*.65);break;
  case 'recoil':{
   const hit=pulse(u,.24,.15),settle=.62+.38*hit;
   spine=[-.13-.25*hit,.04,-.085];head=[.13+.08*hit,-.075,.08];
   l=[-.80*settle,.18,-1.20*settle];r=[-.92*settle,-.13,1.12*settle];
   el=[-1.1*settle,0,.1];er=[-1.2*settle,0,-.12];wl=[.18,0,.2];wr=[.19,0,-.2];brow=.95*settle;eye=.85*settle;mouth=.75*settle;break;}
  case 'laugh':
   spine=[.22+.12*sin(t*14),.10*sin(b*.6),.13*cos(b*.55)];
   head=[-.30+.13*sin(t*14-.65),.04,-.13];l=[-.64,.08,-.40];r=[-.45,-.12,.95];
   el=[-.96,0,.10];er=[-.81-.21*beat,0,-.12];wl=[.05,0,.1];wr=[0,0,-.19];brow=-.15;eye=-.25;mouth=.76+.23*beat;break;
  case 'insist':{
   const jab=Math.max(first,second*.84);
   spine=[.12+.12*jab,-.19*jab,.07*jab];head=[-.04+.14*jab,.05,.07];
   l=[-.23,.11,-.45];r=[-.48-1.02*jab,-.18,.38];
   el=[-.62,0,.16];er=[-1.13+.87*jab,0,-.08];wl=[0,.1,.1];wr=[-.1,0,-.14];brow=-.51;eye=-.28;break;}
  case 'think':
   spine=[.025,.05,.07];head=[-.16,.24*sin(b*.35),-.20];
   l=[-.15,.12,-.24];r=[-.52,-.2,.56];el=[-.2,0,0];er=[-1.28,0,-.12];wr=[-.12,-.16,-.13];
   brow=.34;eye=-.24;gaze=.56;break;
  case 'celebrate':
   spine=[-.06+.035*sin(b),.09*sin(b*.5),.075*cos(b*.6)];
   head=[-.12,.09*sin(b*.57),-.12*sin(b*.8)];l=[-.62,.18,-.87-.26*beat];r=[-.66,-.14,.87+.23*other];
   el=[-.76-.21*other,0,.15];er=[-.7-.16*beat,0,-.1];wl=[.08,0,.24];wr=[.08,0,-.24];brow=.53;eye=.3;break;
  default:
   spine=[.018*sin(b*.45),.035*sin(b*.37),.025*cos(b*.45)];
   head=[.055*sin(b*.57),.09*sin(b*.45),.055*cos(b*.39)];
   l=[-.13-.08*beat,0,-.23];r=[-.13-.08*other,0,.22];el=[-.20-.1*beat,0,0];er=[-.23-.1*other,0,0];
   brow=.18*sin(b*.4);eye=-.10;gaze=.26*sin(b*.41);
 }
 // Alternate the leading hand between phrases, mirroring the entire pose, not just arms.
 if(side<0){const mirror=v=>[v[0],-v[1],-v[2]];[l,r]=[mirror(r),mirror(l)];[el,er]=[mirror(er),mirror(el)];[wl,wr]=[mirror(wr),mirror(wl)];spine=mirror(spine);head=mirror(head);gaze=-gaze;}
 return {angles:{spine,head,leftArm:l,rightArm:r,leftElbow:el,rightElbow:er,leftHand:wl,rightHand:wr},brow,eye,gaze,mouth};
}
export function expressiveAct(actors,owners,t,attachments=[],cue=null,shot={},clips=[],dialogue=[]){
 for(const [id,info] of owners){
  const a=actors.get(id),c=info.clip,j=a?.joints;
  if(!a?.root.visible||!j?.spine||actingBlocked(id,info,t,attachments)||c?.intensity===0)continue;
  // Keep stride and wave mechanics authoritative, with the existing additive accents.
  if(info.owner==='stride'||info.action==='wave'){
   if(c)act(actors,new Map([[id,{...info,clip:{...c,intensity:c.intensity??.65}}]]),t,attachments);
   continue;
  }
  if(!['shot','procedural'].includes(info.owner)||!['idle','talk',undefined].includes(info.action))continue;
  const speech=cue?.actor===id,expr=c?.expression??(id==='hafiz'?shot.expression:shot.cast?.[id]?.expression)??'neutral';
  if(info.owner==='shot'&&!speech)continue;
  const start=c?.start??(speech?Math.max(shot.start??0,cue.start):shot.start??0);
  const end=c?.end??(speech?Math.min(shot.end??cue.end,cue.end):shot.end??start);
  if(end<=start)continue;
  const local=t-start,d=end-start,fade=Math.min(.15,d*.23),w=(c?.intensity??.91)*smooth(local/fade)*smooth((d-local)/fade);
  if(w<=0)continue;
  const explicit=c?.actingGesture,style=explicit&&explicit!=='auto'?explicit:choose(expr,info.action==='talk'||(!c&&speech));
  const seed=Array.from(id).reduce((a,b)=>a+b.charCodeAt(0),0)+Math.round(start*10),side=seed%2?1:-1;
  const v=phrasePose(style,local,d,side);
  // A dialogue window embedded in an idle clip fades into the speaking gesture
  // instead of changing the gesture clock and snapping at the cue boundary.
  if(c&&speech&&info.action==='idle'&&(!explicit||explicit==='auto')){
   const spoken=choose(expr,true);
   if(spoken!==style){
    const f=Math.min(.16,(cue.end-cue.start)*.25),q=smooth((t-cue.start)/f)*smooth((cue.end-t)/f);
    const next=phrasePose(spoken,t-cue.start,cue.end-cue.start,side);
    for(const k of Object.keys(v.angles))v.angles[k]=v.angles[k].map((x,i)=>mix(x,next.angles[k][i],q));
    for(const k of ['brow','eye','gaze','mouth'])v[k]=mix(v[k],next[k],q);
   }
  }
  // A short automatic accent, then a relaxed moving pose. Explicit gestures remain directable.
  if(!explicit||explicit==='auto'){
   const repeated=(c?clips:dialogue).some(prev=>prev.actor===id&&prev.end<=start&&
    start-prev.end<3&&(!c||prev.expression===c.expression));
   const rest=phrasePose('listen',t+seed%7,10,side);
   const accent=(repeated?.12:.54)*pulse(local,Math.min(.55,d*.33),Math.min(.44,d*.32));
   for(const [key,angles] of Object.entries(v.angles)){
    const weight=key==='head'||key==='spine'?Math.min(.8,accent+.15):accent;
    v.angles[key]=angles.map((x,i)=>mix(rest.angles[key][i],x,weight));
   }
   for(const k of ['brow','eye','gaze','mouth'])v[k]=mix(rest[k],v[k],.36+accent);
  }
  const b=j.spine,pivot=b.position.clone().set(0,1,0).applyQuaternion(b.quaternion);
  for(const [key,ang] of Object.entries(v.angles)){
   if(!j[key]||(key==='head'&&c?.lookAt))continue;
   const rr=j[key].rotation;
   rr.set(mix(rr.x,ang[0],w),mix(rr.y,ang[1],w),mix(rr.z,ang[2],w));
  }
  b.position.add(pivot).sub(pivot.set(0,1,0).applyQuaternion(b.quaternion));
  a.emote?.({brow:v.brow*w,eyes:v.eye*w,mouth:v.mouth*w,gaze:c?.lookAt?undefined:v.gaze*w,blink:1-.92*pulse(local,Math.min(.12,d*.14),.052)*w});
 }
}

// Units relative to a unit-height rig, before cast scaling. Rotation limits
// are radians. Existing upper-body clips keep their original limits.
const bodyLimits={
 hipOffset:[.24,.52,.32],pelvis:[.36,.55,.3],neck:[.4,.45,.32],
 leftShoulder:[.08,.12,.12],rightShoulder:[.08,.12,.12],
 leftLeg:[2.1,.75,.85],rightLeg:[2.1,.75,.85],
 leftKnee:[2.6,0,0],rightKnee:[2.6,0,0],leftFoot:[1,.75,.5],rightFoot:[1,.75,.5],
 spine:[.98,.75,.48]
};
function validPose(pose,mode,support){
 return pose&&typeof pose==='object'&&!Array.isArray(pose)&&Object.keys(pose).length>0&&
  Object.entries(pose).every(([k,v])=>{
   if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite))return false;
   if(mode&&Object.hasOwn(bodyLimits,k)){
    if(mode==='upper'&&['hipOffset','pelvis'].includes(k))return false;
    if(/(Leg|Knee|Foot)$/.test(k)&&(mode!=='manual'||support&&k.startsWith(support)))return false;
    if(k.endsWith('Knee')&&v[0]<0||k==='hipOffset'&&v[1]>.12)return false;
    return v.every((x,i)=>Math.abs(x)<=bodyLimits[k][i]);
   }
   return UPPER_JOINTS.includes(k)&&v.every(x=>Math.abs(x)<=(k==='spine'?.42:k==='head'?.85:2.4));
  });
}

// Keep both ankles at their standing anchors in root space. Solve the hip
// height first, so neither leg needs to stretch when weight shifts sideways.
function plantLegs(j,support){
 const hip=j.pelvis,inv=hip.quaternion.clone().invert();
 const rows=(support?[support]:['left','right']).map(side=>{
  const leg=j[side+'Leg'],knee=j[side+'Knee'],foot=j[side+'Foot'];
  const A=knee.position.length(),B=foot.position.length();
  const goal=leg.position.clone().setY(.145);
  const joint=leg.position.clone().applyQuaternion(hip.quaternion);
  const x=goal.x-joint.x-hip.position.x,z=goal.z-joint.z-hip.position.z;
  hip.position.y=Math.min(hip.position.y,goal.y+Math.sqrt(Math.max(0,(A+B)**2-x*x-z*z))-joint.y);
  return {leg,knee,foot,goal,A,B};
 });
 for(const {leg,knee,foot,goal,A,B} of rows){
  const v=goal.sub(hip.position).applyQuaternion(inv).sub(leg.position);
  const bend=Math.acos(Math.max(-1,Math.min(1,(v.lengthSq()-A*A-B*B)/(2*A*B))));
  const pitch=-Math.atan2(v.z,Math.hypot(v.x,v.y))-Math.atan2(B*Math.sin(bend),A+B*Math.cos(bend));
  leg.rotation.set(pitch,0,Math.atan2(v.x,-v.y),'ZXY');
  knee.rotation.set(bend,0,0);
  foot.quaternion.copy(hip.quaternion).multiply(leg.quaternion).multiply(knee.quaternion).invert();
 }
}
function bodyPose(j,pose,w,mode,support){
 if(mode!=='upper'){
  const hip=j.pelvis;
  // The skeleton stores its pelvis at the root. Rotate about the hip sockets.
  const pivot=hip.position.clone().set(0,.925,0);
  const offset=hip.position.clone().set(...(pose.hipOffset??[0,0,0]));
  const q=hip.quaternion.clone().setFromEuler(hip.rotation.clone().set(...(pose.pelvis??[0,0,0])));
  hip.quaternion.slerp(q,w);
  offset.add(pivot).sub(pivot.applyQuaternion(hip.quaternion));
  hip.position.lerp(offset,w);
 }
 for(const side of ['left','right']){
  const delta=pose[side+'Shoulder'],arm=j[side+'Arm'];
  if(delta)arm.position.addScaledVector(arm.position.clone().set(...delta),w);
 }
 if(pose.neck){
  const head=j.head,q=head.quaternion.clone().setFromEuler(head.rotation.clone().set(...pose.neck.map(x=>x*w)));
  const axis=head.position.clone().set(0,1.76,0);
  head.position.sub(axis).applyQuaternion(q).add(axis);
  head.quaternion.premultiply(q);
 }
 if(mode==='planted'||support)plantLegs(j,support);
}
// Clip-relative, absolute targets. Holding endpoints avoids dropping a prop at a shot cut.
// Monotone Hermite slopes carry velocity through in-between keys without overshooting.
function sampleKeys(keys,time,ease){
 const i=keys.findIndex(key=>key.time>=time);
 if(i<=0)return keys[i===0?0:keys.length-1].pose;
 const a=keys[i-1],b=keys[i],u=smooth((time-a.time)/(b.time-a.time));
 return Object.fromEntries(Object.entries(a.pose).map(([k,v])=>
  [k,v.map((x,n)=>{
   const y=b.pose[k][n];
   if(ease!=='flow')return mix(x,y,u);
   const dt=b.time-a.time,q=(time-a.time)/dt;
   function tangent(j){
    if(j===0||j===keys.length-1)return 0;
    const slope=h=>(keys[h+1].pose[k][n]-keys[h].pose[k][n])/(keys[h+1].time-keys[h].time);
    const left=slope(j-1),right=slope(j);
    return left*right>0?2*left*right/(left+right):0;
   }
   return mix(x,y,u)+dt*q*(1-q)*((1-q)*tangent(i-1)-q*tangent(i));
  })]));
}

// Separate timelines let the gaze lead the torso without inserting
// artificial stops in the curves of joints that were not keyed.
const timelines=new WeakMap();
function sampleSparse(keys,time,ease){
 let tracks=timelines.get(keys);
 if(!tracks){
  tracks=new Map();
  for(const {time,pose} of keys)for(const [name,value] of Object.entries(pose)){
   if(!tracks.has(name))tracks.set(name,[]);
   tracks.get(name).push({time,pose:{[name]:value}});
  }
  timelines.set(keys,tracks);
 }
 const result={};
 for(const track of tracks.values())Object.assign(result,sampleKeys(track,time,ease));
 return result;
}

// Sparse target poses on stationary clips. Sample from the current base pose on each seek.
export function applyPoseTargets(actors,owners,t,attachments=[]){
 for(const [id,info] of owners){
  const c=info.clip,a=actors.get(id);
  if(!a?.root.visible||(!c?.pose&&!c?.poseKeys))continue;
  // Only opt-in keys can drive a held prop. Attachment positions resolve after posing.
  if(actingBlocked(id,info,t,c.poseKeys||c.bodyMode==='upper'?[]:attachments))continue;
  const pose=c.poseKeys?(c.poseSparse?sampleSparse:sampleKeys)(c.poseKeys,t-c.start,c.poseEase):c.pose;
  const fade=Math.min(.25,(c.end-c.start)*.32);
  const w=c.poseKeys||c.bodyMode==='upper'?1:smooth((t-c.start)/fade)*smooth((c.end-t)/fade);
  for(const [key,angles] of Object.entries(pose)){
   if(c.bodyMode&&['hipOffset','pelvis','neck','leftShoulder','rightShoulder'].includes(key))continue;
   if(c.lookAt&&(key==='head'||key==='spine'))continue;
   const node=a.joints[key],r=node.rotation;
   const pivot=key==='spine'?node.position.clone().set(0,1,0).applyQuaternion(node.quaternion):null;
   r.set(...angles.map((v,i)=>mix(r[['x','y','z'][i]],v,w)));
   if(pivot)node.position.add(pivot).sub(pivot.set(0,1,0).applyQuaternion(node.quaternion));
  }
  if(c.bodyMode)bodyPose(a.joints,pose,w,c.bodyMode,c.supportFoot);
 }
}
