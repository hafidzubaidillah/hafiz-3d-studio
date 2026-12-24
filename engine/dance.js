// Choreography in beat space. All targets are absolute, so seeks and exports agree.
const {PI,sin,cos,abs,sqrt,hypot,atan2,acos}=Math;
const sat=v=>Math.min(1,Math.max(0,v));
const ease=v=>sat(v)**2*(3-2*sat(v));
const mix=(a,b,q)=>a+(b-a)*q;
const TAU=2*PI;
export function validateDance(p){
 for(const c of p.performance??[]){
  if(c.action!=='dance')continue;
  const bpm=c.bpm??120;
  if(p.universe!=='hafiz-v1'||p.motionRig!=='articulated'||!Number.isFinite(bpm)||bpm<60||bpm>200||
     !Number.isFinite(c.offset??0)||abs(c.offset??0)>10||!['mix','step','groove','kick','point'].includes(c.style??'mix')||
     (c.mirror!==undefined&&typeof c.mirror!=='boolean')||c.to!==undefined||c.yawEnd!==undefined||c.lookAt!==undefined||c.reachTarget!==undefined)
   throw Error('Dance requires hafiz-v1, fixed position, 60–200 BPM and a supported style');
 }
 return p;
}
// Each entry gives the landing spot after one beat. Feet take turns moving.
const routine={
 step:[[.245,0,.1],[.245,0,.12],[0,0,.115],[0,0,.1]],
 groove:[[.088,.09,.085],[-.082,-.07,.095],[0,0,.09],[0,0,.095]],
 kick:[[.032,.06,.25],[-.03,.04,.24],[0,0,.28],[0,0,.21]],
 point:[[.14,0,.13],[-.14,0,.11],[0,0,.08],[0,0,.09]]
};
const sequence=['step','groove','kick','point'];
const styleAt=(style,beat)=>style==='mix'?sequence[Math.floor(beat/4)%4]:style;
function step(style,b,side){
 const k=Math.floor(b)%4,phase=b%1,active=k%2===0?1:-1;
 const pattern=routine[style];
 const [x0,z0]=k>=2?pattern[k-2]:[0,0], [x1,z1,lift]=pattern[k];
 const u=sat((phase-.09)/.79),rise=sin(PI*u)**2;
 if(active!==side){
  const [x,z]=k?pattern[k-1]:[0,0];
  return [x,z,0];
 }
 const kick=style==='kick';
 return [mix(x0,x1,ease(u)),mix(z0,z1,ease(u))+(kick?.41:.045)*rise,lift*rise];
}
// Shoulder pitch, outward raise, elbow flex, elbow flare. Keys interpolate across phrases.
const keys={
 step:[[-.43,.32,-1.15,.04,-.2,.86,-.27,.09],[-.73,.16,-.87,.04,-.1,.4,-1.13,.07]],
 groove:[[-1.02,.38,-.28,-.34,.18,.38,-1.06,.15],[-.54,.74,-1.16,.18,-.25,.28,-1.01,-.16]],
 kick:[[.33,.33,-.43,.04,-1.12,.21,-.48,-.17],[-.32,.42,-1.12,-.1,-.37,.44,-.88,.12]],
 point:[[-.32,1.93,-.21,.14,-.27,.65,-.95,-.42],[-.2,1.32,-.46,.04,-.47,.59,-1.18,-.3]]
};
function armKey(style,key,s){
 const b=(key%16+16)%16,part=styleAt(style,b);
 const which=part==='point'?(b%4<2?1:-1):(b%2===0?1:-1);
 const a=keys[part][part==='point'?b%2:Math.floor(b/2)%2];
 return a.slice(which===s?0:4,which===s?4:8);
}
const sides=['left','right'];
export function dancePose(a,c,t){
 const j=a.joints,style=c.style??'mix',m=c.mirror?-1:1,rate=(c.bpm??120)/60;
 // Clip placement belongs to the dance solver; validateDance fixes position and yaw.
 j.root.position.set(...c.position);
 j.root.rotation.set(0,c.yaw??0,0);
 const beat=((t-c.start-(c.offset??0))*rate%16+16)%16;
 const section=styleAt(style,beat),phase=TAU*beat;
 const fade=ease(Math.min((t-c.start)*rate,(c.end-t)*rate)/.52);
 const body=a.skeleton.bones[1],hip=a.skeleton.bones[0];
 const sway=-cos(PI*(beat-.32)),bounce=.5+.5*cos(phase-.52);
 const shift=(section==='step'?.122*(1-cos(PI*beat/2)):0);
 const x=m*fade*(shift+.108*sway),z=fade*(-.045+.036*sin(phase-.2));
 const twist=fade*m*.18*sin(PI*beat-.61);
 const feet=sides.map((side,i)=>{
  const sign=i?1:-1,[dx,dz,h]=step(section,beat,sign*m);
  return {x:sign*.19+dx*fade*m,z:dz*fade,h:h*fade};
 });
 const L=.403,R=.383;
 let y=.006-fade*(.065+.095*bounce);
 // Lower the pelvis when a planted foot would otherwise be out of reach.
 for(let i=0;i<2;i++){
  const r=i?.19:-.19,foot=feet[i];
  const dx=foot.x-x-r*cos(twist),dz=foot.z-z+r*sin(twist);
  y=Math.min(y,.145+foot.h-.925+sqrt(Math.max(0,(L+R)**2-dx*dx-dz*dz)));
 }
 hip.rotation.set(0,twist,0);hip.position.set(x,y,z);
 for(let i=0;i<2;i++){
  const side=sides[i],foot=feet[i],s=i?1:-1,leg=j[side+'Leg'],knee=j[side+'Knee'],ankle=j[side+'Foot'];
  const dx=foot.x-x,dz=foot.z-z,down=.925+y-.145-foot.h;
  const X=dx*cos(twist)-dz*sin(twist)-s*.19,Z=dx*sin(twist)+dz*cos(twist);
  const k=acos(Math.min(1,Math.max(-1,(X*X+Z*Z+down*down-L*L-R*R)/(2*L*R))));
  leg.rotation.set(-atan2(Z,hypot(X,down))-atan2(R*sin(k),L+R*cos(k)),0,atan2(X,down),'ZXY');
  knee.rotation.set(k,0,0);
  ankle.quaternion.copy(hip.quaternion).multiply(leg.quaternion).multiply(knee.quaternion).invert();
  ankle.rotateX(-foot.h*.86);
  const b=beat-.07,n=Math.floor(b),from=armKey(style,n,s*m),to=armKey(style,n+1,s*m);
  const [pitch,raise,flex,flare]=from.map((v,k)=>mix(v,to[k],ease(b-n)));
  j[side+'Arm'].rotation.set(fade*(pitch+.103*cos(phase)),0,s*mix(.13,raise,fade),'XYZ');
  j[side+'Elbow'].rotation.set(mix(-.1,flex-.11*sin(phase-.65),fade),0,s*flare*fade);
  j[side+'Hand'].rotation.set(.22*fade*sin(phase-.88),0,s*fade*.235*cos(phase-.91));
 }
 const roll=m*fade*.113*sin(PI*beat+.43);
 body.rotation.set(fade*(.036+.048*cos(phase-.65)),-twist*1.65,roll);
 // Rotate the upper body around the waist, not the ground.
 body.position.set(0,-1,0).applyQuaternion(body.quaternion);body.position.y+=1;
 j.head.rotation.set(fade*(.084*sin(phase-.75)-.045),.58*twist+.14*fade*m*sin(PI*beat/2),-roll*.58+.052*m*fade*sin(PI*beat-.53));
 a.follow(t,fade*(.82*m*cos(PI*beat-.63)+.27*sin(phase-.6)));
 return feet;
}
