import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const v=(...a)=>new T.Vector3(...a), {sin,cos,PI}=Math;
const smooth=x=>T.MathUtils.smoothstep(x,0,1);
function mesh(parent,color,x,y,z,w,h,d,round=false){
 const m=new T.Mesh(round?new T.SphereGeometry(.5,14,10):new T.BoxGeometry(),new T.MeshStandardMaterial({color}));
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
}
function birdRig(root){
 const parts=root.children.slice();
 function pivot(indices,y,z){
  const joint=new T.Group();joint.position.set(0,y,z);root.add(joint);
  for(const i of indices){joint.add(parts[i]);parts[i].position.sub(joint.position)}
  return joint;
 }
 const neck=pivot([1,2,3,4,5,6,7],.49,.14),tail=pivot([8,9,10],.43,-.21);
 const legs=[pivot([11,13],.26,0),pivot([12,14],.26,0)];
 const wings=[-1,1].map(side=>{
  const wing=new T.Group();wing.position.set(side*.27,.56,.04);root.add(wing);
  for(let i=0;i<3;i++)mesh(wing,i===0?0xffebc8:0xe7bb80,0,-.11+i*.025,.01-i*.117,.16,.29-i*.035,.32,true);
  return wing;
 });
 return function(t,phase,run,hold,peck,food){
  const flap=.5+.5*sin(phase*2);
  neck.rotation.set(.085*sin(t*5)+run*.15*cos(phase*2)+peck*1.17,.23*sin(3*t)+.09*sin(7*t),.08*cos(t*4));
  neck.position.y=.49+.025*sin(t*6)+.025*run*sin(phase*2);
  tail.rotation.x=.17*sin(t*6-.6)+run*.19*cos(phase*2);
  for(let i=0;i<2;i++){
   const s=i?1:-1;
   legs[i].rotation.x=s*run*.68*sin(phase)+hold*(.4+s*.16*sin(t*8));
   legs[i].position.y=.26+run*.07*Math.max(0,s*cos(phase));
   wings[i].rotation.z=s*(.12+.07*sin(5*t)+run*(.22+.65*flap)+.24*peck);
   parts[3+i].scale.y=1-.92*Math.pow(Math.max(0,cos(t*2.7)),95);
  }
  if(food){
   food.position.copy(parts[2].localToWorld(v(0,-.075,.135)));
   food.rotation.set(.22+.14*sin(t*8),root.rotation.y,.09*cos(t*7));
  }
 };
}
function cradle(a,bird,t,k){
 const j=a.joints,breath=.04*sin(5*t);
 for(const [i,name] of ['left','right'].entries()){
  const side=i?1:-1;
  for(const [part,x,z] of [['Arm',-.54+breath,-side*.22],['Elbow',-1.38-breath,-side*.31]]){
   const limb=j[name+part];
   limb.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(x,0,z)),k);
  }
 }
 bird.position.lerp(j.spine.localToWorld(v(0,.94+.014*sin(t*5),.51)),k);
 bird.scale.setScalar(1-.21*k);
 bird.quaternion.slerp(j.spine.getWorldQuaternion(new T.Quaternion()).multiply(new T.Quaternion().setFromAxisAngle(v(0,1,0),.82+.08*sin(t*3))),k);
}
function decorate(name,parent){
 const box=(...args)=>mesh(parent,...args);
 const wood=0x995836,ivory=0xffefd0;
 function windowAt(x,y,z){
  box(wood,x,y,z,1.37,1.54,.09);box(0x83cbe1,x,y,z+.06,1.23,1.4,.06);
  box(ivory,x,y,z+.1,.055,1.4,.05);box(ivory,x,y,z+.1,1.26,.055,.05);box(wood,x,y-.77,z,1.56,.09,.35);
 }
 if(/^(kelas|rumah)/.test(name)){
  box(0xf2e6c9,0,3,-3.56,20,6,.15);box(0x46938b,0,.58,-3.34,16,1.16,.09);box(wood,0,1.19,-3.31,16,.09,.14);
  for(const x of [-5,-3,3.35,5.35])windowAt(x,2.4,-3.26);
  if(name.startsWith('kelas')){
   box(wood,0,1.51,-3.2,4,.09,.24);
   for(let i=0;i<8;i++)box(ivory,-1.46+i%4*.42,2.68-.31*(i>>2),-3.19,.32,.026,.02).rotation.z=.08*sin(i);
   for(let i=0;i<4;i++)box([0x237e86,0xffb948,0xd96442,ivory][i],1.86,1.06+i*.065,-1.88,.4,.062,.32);
  }else{
   for(let i=0;i<5;i++)box(i%2?0xe6aa51:0x688c88,-1.95+i*.76,3.12,-3.14,.73,.93,.45);
   box(wood,-.4,1.04,-3,3.86,.14,.77);
   for(let i=0;i<6;i++)box(i%2?0xcf5434:0xffb432,-.8+i*.24,1.23,-2.9,.25,.25,.25,true);
  }
 }else{
  box(0x8bcdea,0,6,-8,60,18,.08);
  for(const x of [-5,-1.8,2,5.5]){
   box(0xeeb876,x,1.5,-3.94,2.65,3,2);
   box(0xa64229,x,3,-3.8,3.02,.32,2.5);windowAt(x-.44,1.83,-2.7);
   box(wood,x+.78,1,-2.71,.78,2,.14);
   box(0x885338,x+1.49,1.25,-2.27,.17,2.5,.2);
   for(let i=0;i<3;i++)box([0x418653,0x78aa49,0x538b38][i],x+1.48+.44*(i-1),2.86-.48*Math.abs(i-1),-2.27,1.43,1.67,1.34,true);
   for(let i=0;i<4;i++)box(i%2?0x6aa145:0x447f49,x-1+i*.4,.29,-2.15,.75,.68,.66,true);
   box(ivory,x,.026,1.04,1.45,.012,.08);
  }
  if(name==='gerobak'){
   for(let i=0;i<10;i++)box(i%2?0xffda9a:0xdb5434,-.32+.3*i,3.22,-.65,.305,.23,1.65).rotation.x=.16;
   for(const x of [-.28,2.49])box(wood,x,1.9,-1.34,.07,2.6,.07);
  }
 }
}
// Compatibility profile for the existing six sets. Each shot keeps its own timing.
const plans={
 kelas:['pair','teacher','pairClose'],rumah:['home','bread','grab','profile','bird'],
 jalan:['chase','bird','chase','chase'],gerobak:['cart','seller','profile','bird'],
 jalan_sadar:['pairClose','clock','face','carry'],
 kelas_twist:['teacher','pair','bread','grab','teacher','escape','laugh','friends']
};
export function reviseCatch(q){
 if(q?.format!=='hafiz-story-v1'||!Array.isArray(q.scenes)||!q.scenes.some(s=>s?.location==='kelas_twist'))return q;
 const s=q.scenes.find(s=>s?.location==='gerobak'&&s.duration===10);
 if(!Array.isArray(s?.performance)||!Array.isArray(s.tracks)||!s.tracks.some(k=>k?.target==='ayamgerobak'))return q;
 const idle=s.performance.find(k=>k?.actor==='hafiz'&&k.action==='idle'&&k.start===4&&k.end===10);
 if(!idle)return q;
 idle.end=6.52;
 s.performance.push({...idle,start:6.52,end:8.74,yaw:undefined,action:'run',locomotion:'grounded',to:[1.91,0,1.14]},
 {...idle,start:8.74,end:10,position:[1.91,0,1.14]});
 return q;
}
function wristScreen(a){
 const watch=a.joints.rightElbow.children.find(c=>c.isGroup&&Math.abs(c.position.y+.23)<.001);
 if(!watch)return;
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=384;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#061d32';ctx.fillRect(0,0,512,384);
 ctx.textAlign='center';ctx.fillStyle='#3ffbcb';ctx.font='bold 58px sans-serif';ctx.fillText('PAGI',256,108);
 ctx.fillStyle='#ffffff';ctx.font='bold 156px monospace';ctx.fillText('08:00',256,267);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const display=new T.Mesh(new T.PlaneGeometry(.108,.086),new T.MeshBasicMaterial({map:tex}));
 display.position.z=.045;watch.add(display);
 return display;
}
function inspectTime(a,bird,u){
 const k=smooth((u-.72)/1.06)*(1-smooth((u-4.06)/.82)),j=a.joints;
 if(!k)return;
 const bend=(joint,x,y,z)=>joint.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(x,y,z)),k);
 bend(j.head,.29,.42,-.07);
 bend(j.rightArm,-.99,0,.33);
 bend(j.rightElbow,-.94,-.12,-.46);
 bend(j.leftArm,-.64,0,.13);
 bend(j.leftElbow,-1.32,0,.26);
 bird.position.add(v(-.225*k,-.076*k,0));bird.rotation.y-=1.32*k;
}
function catchPose(a,bird,u,t){
 const j=a.joints,approach=smooth((u-8.38)/.57),lift=smooth((u-9.04)/.85);
 const crouch=approach*(1-lift),clasp=smooth((u-8.8)/.18),step=smooth((u-6.36)/1.14);
 const exit=smooth((u-7.34)/1.59);
 bird.position.set(1.5+.36*smooth((u-5)/1.36)+.3*step+.55*exit,
  1.1-1.07*step+.39*sin(PI*step),-.6+1.74*step);
 if(!approach)return;
 const knee=1.09*crouch;
 j.pelvis.position.y-=.786*(1-cos(knee));
 j.spine.rotation.x+=.24*crouch;
 j.head.rotation.x+=.09*crouch;
 for(const [side,sign] of [['left',-1],['right',1]]){
  j[side+'Leg'].rotation.x-=knee;
  j[side+'Knee'].rotation.x+=2*knee;
  j[side+'Foot'].rotation.x-=knee;
  for(const [part,x,z] of [['Arm',-.68+.14*lift,-sign*(.08+.14*clasp)],['Elbow',-.17-1.21*lift,-sign*(.17+.14*clasp)]]){
   j[side+part].quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(x,0,z)),approach);
  }
 }
 const palms=j.leftHand.getWorldPosition(v()).lerp(j.rightHand.getWorldPosition(v()),.5);
 palms.y-=.31;
 palms.lerp(j.spine.localToWorld(v(0,.94+.014*sin(t*5),.51)),lift);
 bird.position.lerp(palms,clasp);
 bird.scale.setScalar(1-.21*clasp);
 bird.quaternion.slerp(j.spine.getWorldQuaternion(new T.Quaternion()).multiply(new T.Quaternion().setFromAxisAngle(v(0,1,0),.82+.08*sin(t*3))),clasp);
}
export function prepareDirection(p,world){
 const sets=new Map();let screen;
 if(!p.storyLocations?.some(l=>l.objects.includes('ayamkelas_twist'))||!world.getObjectByName('clock_face'))return;
 for(const loc of p.storyLocations){
  const name=loc.id,bird=world.getObjectByName('ayam'+name);
  const shots=p.shots.filter(s=>s.location===name);
  if(!Array.isArray(plans[name])||shots.length!==plans[name].length||bird?.children.length!==15)continue;
  const desks=loc.objects.filter(id=>/_(desk_extra|leg[012][01])/.test(id)).map(id=>world.getObjectByName(id));
  const decor=new T.Group();world.add(decor);decorate(name,decor);
  const bread=world.getObjectByName(loc.objects.find(id=>id.startsWith('roti'))||'__none');
  sets.set(name,{bird,bread,decor,desks,animate:birdRig(bird),shots});
 }
 return (shot,t,cam,cast,scene)=>{
  const name=shot.location,set=sets.get(name);
  for(const s of sets.values())s.decor.visible=s===set;
  if(!set)return;
  const {bird,bread,shots,animate}=set,u=t-shots[0].start,mode=plans[name][shots.indexOf(shot)];
  const a=cast.get('hafiz'),h=a.root.position,twist=name==='kelas_twist',home=name==='rumah',street=name==='jalan';
  screen??=wristScreen(a);
  scene.background.set(0x9ad9fa);scene.fog.color.copy(scene.background);
  const hold=name==='kelas'||name==='jalan_sadar'?1:twist?1-smooth((u-5)/1.3):0;
  const pickup=home?4:twist?7:Infinity;
  const peck=smooth((u-pickup+.34)/.34)*(1-smooth((u-pickup)/.33));
  const run=street?1:home?smooth(u-4.6):twist?smooth(u-7):name==='gerobak'?.68*(1-smooth((u-8.68)/.25)):0;
  if(street)bird.position.set(-2+.75*u,.028+.035*Math.abs(sin(12*t)),0);
  if(home&&u<=4){
   bird.position.x-=.3*smooth((u-3)/.72);
   if(u>3)bird.position.y+=.57*sin(PI*(u-3));
  }
  if(home||twist){
   const reach=smooth((u-pickup+.85)/.58)*(1-smooth((u-pickup)/.72));
   bird.position.z-=(home?.63:.53)*reach;
   bird.position.y-=.047*peck;
   if(twist)bird.position.y+=.72*sin(PI*smooth((u-5)/2));
  }
  bird.rotation.set(.05*run,home?-1.3+1.3*smooth((u-2.95)/.77)+1.38*smooth((u-4)/.9):twist?1.35*smooth((u-7)/1.35):1.37,.04*run*sin(t*12));
  if(hold)cradle(a,bird,t,hold);else bird.scale.setScalar(1);
  if(home&&u>4&&u<5){
   bird.position.x=.6*smooth(u-4);
   bird.position.y+=.53*sin(PI*(u-4));
  }
  if(name==='gerobak')catchPose(a,bird,u,t);
  if(name==='jalan_sadar'){
   for(const obj of world.children)if(obj.name.startsWith('clock_'))obj.visible=false;

   inspectTime(a,bird,u);
  }
  if(bread)bread.rotation.set(0,0,0);
  animate(t,street?bird.position.x*15:12*t,run,hold,peck,street||u>=pickup?bread:null);
  for(const desk of set.desks)desk.visible=mode==='laugh';
  const kids=['raka','naufal','nisa'];
  for(const [i,id] of kids.entries()){
   const kid=cast.get(id);if(!kid)continue;
   if(mode!=='laugh'){kid.root.visible=false;continue}
   kid.root.position.set(-3.5+i*1.52,0, .72+.09*cos(i*3));
   kid.root.rotation.y=.38-.2*i;
   kid.joints.spine.rotation.x=.08+.064*sin(t*11+i*2);
   kid.joints.head.rotation.z=.09*sin(t*6+i);
   kid.joints.head.rotation.x=-.17+.095*cos(t*11+i*2);
   kid.speak?.(.6+.36*sin(t*11+i));
  }
  const q=smooth((t-shot.start)/(shot.end-shot.start)),b=bird.position;
  function aim(target,x,y,z,fov=37){
   cam.position.copy(target).add(v(x+.22*(q-.5),y,z).multiplyScalar(1-.065*q));
   cam.lookAt(target);cam.fov=fov;cam.updateProjectionMatrix();
  }
  if(name==='gerobak'&&u>=6){
   const k=smooth((u-6)/2.58);
   const target=v((h.x+b.x)*.5+.08,1.14-.17*sin(PI*smooth((u-8.4)/1.45)),(h.z+b.z)*.5);
   cam.position.copy(target).add(v(2.72+.8*k,1.2-.46*k,9.75-4.62*k));
   cam.lookAt(target);cam.fov=47-5*k;cam.updateProjectionMatrix();return;
  }
  switch(mode){
   case 'pair':aim(v(.08,1.55,.21),-1.98,.85,5.08,43);break;
   case 'pairClose':if(name==='jalan_sadar'){aim(v(.03,1.62,.28),1.57,.63,5.44,41);break}aim(v(.09,1.66,.31),-1.26,.41,4.8,41);break;
   case 'teacher':aim(v(1.31,1.97,-2.25),1.53,.35,5.18,40);break;
   case 'home':aim(v(-.14,1.32,-.3),2.84,1.77,7.32,45);break;
   case 'bread':if(home)bird.visible=false;if(bread)aim(bread.position.clone().add(v(0,.05,0)),.65,1.06,1.58,36);break;
   case 'grab':{
    if(home)a.root.visible=false;
    const follow=smooth((u-pickup)/.74);
    const center=v(twist?1.47:.22,1.36,twist?-1.68:-.38);
    center.lerp(b.clone().add(v(.27,.57,.1)),follow);
    aim(center,1.35,1.15,4.17,43);break;
   }
   case 'profile':aim(h.clone().add(v(0,2,0)),3.78,.31,3.57,41);break;
   case 'bird':aim(b.clone().add(v(.27,.54,0)),1.45,.66,4.22,43);break;
   case 'chase':aim(v((b.x+h.x)/2+.16,1.32,0),1.21,1.13,8.27,51);break;
   case 'cart':aim(v((h.x+2.35)/2,1.34,-.36),.36,1.28,12.8,54);break;
   case 'seller':aim(v(2.38,1.94,-1),1.61,.12,5.04,41);break;
   case 'clock':{
    if(!screen){aim(v(0,1.5,0),1,.6,4,44);break}
    const center=screen.getWorldPosition(v()),rot=screen.getWorldQuaternion(new T.Quaternion());
    cam.position.copy(center).add(v(.012*(1-q),.01,.41-.035*q).applyQuaternion(rot));
    cam.up.set(0,1,0).applyQuaternion(rot);cam.lookAt(center);cam.up.set(0,1,0);
    cam.fov=44;cam.updateProjectionMatrix();break;
   }
   case 'face':aim(v(0,1.62,0),.7,.3,5.35,42);break;
   case 'carry':aim(h.clone().add(v(.28,1.43,0)),3.34,.86,4.51,44);break;
   case 'escape':a.root.visible=false;aim(v((b.x+cast.get('guru').root.position.x)/2,1.3,-.15),1.18,.9,7.48,48);break;
   case 'laugh':a.root.visible=false;aim(v(-1.97,1.72,.64),.2,.66,9.52,52);break;
   case 'friends':a.root.rotation.y=.26;aim(h.clone().add(v(0,1.72,0)),.8,.53,4.94,43);break;
  }
 };
}
