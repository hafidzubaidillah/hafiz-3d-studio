// Additive acting after secondary motion, before authored tracks. Never write legs or root.
const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
const {sin,cos,PI}=Math;
export function validateActing(project){
 for(const c of project.performance??[]){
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
