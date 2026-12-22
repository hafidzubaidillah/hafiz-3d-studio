import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {hafizChibi} from './hafiz-chibi.js?v=5.3.28-black-hair';
import {identity} from './registry.js?v=4.7.0';
export const classroomDemo={title:'Pagi di Kelas',environment:'classroom',teacher:'BU_RATNA_008',duration:6,
 crowd:{type:'students',count:30,seed:12345,students:['HAFIZ_001','RAKA_006','NAUFAL_007','NISA_011']}};
const students=['HAFIZ_001','RAKA_006','NAUFAL_007','NISA_011','BIMO_012','ATQO_005','HANA_004'];
const {PI,sin,cos}=Math;
function rng(seed){let n=seed>>>0;return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}}
export function classroomPlan(q){
 const c=q.crowd,n=c?.count,d=q.duration??9,seed=c?.seed??12345;
 if(!Number.isInteger(n)||n<1||n>100||!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Use 1–100 students and an unsigned 32-bit seed');
 if(!Number.isFinite(d)||d<1||d>600||!['landscape','portrait'].includes(q.aspect??'landscape'))throw Error('Invalid classroom duration or aspect');
 for(const [key,val] of Object.entries({type:'students',style:'anime-chibi-c',uniform:'school',layout:'classroom_seating',variation:'automatic',animation:'automatic'}))
  if(c[key]!==undefined&&c[key]!==val)throw Error('Unsupported crowd '+key);
 const ids=c.students??students.slice(0,Math.min(4,n));
 if(!Array.isArray(ids)||!ids.includes('HAFIZ_001')||ids.length>n||new Set(ids).size!==ids.length||ids.some(id=>!students.includes(id))||!['BU_RATNA_008',undefined].includes(q.teacher))throw Error('Check student IDs, Hafiz and Bu Ratna');
 const cols=Math.ceil(Math.sqrt(n/2)),rows=Math.ceil(n/(cols*2)),width=cols*6.3+4,depth=rows*4.5,front=depth/2+3.35;
 const seats=Array.from({length:n},(_,i)=>{
  const row=Math.floor(i/(cols*2)),col=i%(cols*2),pair=Math.floor(col/2),center=(pair-(cols-1)/2)*6.3;
  return {i,x:center+(col%2===0?-1.02:1.02),z:(rows-1-2*row)*2.25,row,col,pair,center};
 });
 const order=seats.slice().sort((a,b)=>a.row-b.row||Math.abs(a.x)-Math.abs(b.x));
 // Seat Hafiz in the back-left corner, as seen by students facing +Z.
 const backLeft=seats.slice().sort((a,b)=>b.row-a.row||a.x-b.x)[0];
 const hafizIndex=ids.indexOf('HAFIZ_001'),seatIndex=order.indexOf(backLeft);
 [order[hafizIndex],order[seatIndex]]=[order[seatIndex],order[hafizIndex]];
 const cast=[{id:'guru',identity:'BU_RATNA_008'}],poses={guru:{position:[-2,0,front-1.6],yaw:PI-.47}},performance=[];
 ids.forEach((code,i)=>{
  const seat=order[i],id=identity(code).name.toLowerCase();seat.named=code;
  if(id!=='hafiz'){cast.push({id,identity:code,outfit:'school'});poses[id]={position:[seat.x,0,seat.z]}}
  performance.push({actor:id,position:[seat.x,.43-.24*identity(code).height,seat.z],action:'sit',start:0,end:d,expression:i%2?'neutral':'happy'});
 });
 performance.push({actor:'guru',start:0,end:d,...poses.guru,action:'talk',expression:'happy',yawEnd:PI-.72});
 const random=rng(seed),extras=seats.filter(s=>!s.named);
 const jobs=extras.map((s,i)=>i<Math.round(extras.length*.4)?'listen':i<Math.round(extras.length*.66)?'write':i<Math.round(extras.length*.82)?'read':i<Math.round(extras.length*.92)?'whisper':'raise');
 for(let i=jobs.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[jobs[i],jobs[j]]=[jobs[j],jobs[i]]}
 for(const s of extras)Object.assign(s,{job:jobs.pop(),skin:Math.floor(random()*6),hair:Math.floor(random()*5),style:Math.floor(random()*6),phase:random()*6.28,scale:.90+.13*random(),glasses:random()<.21});
 const shots=[],views=q.views??['wide','students','teacher'];
 if(!Array.isArray(views)||!views.length||views.length>30||views.some(v=>!['wide','students','teacher','hafiz'].includes(v)))throw Error('Invalid classroom views');
 const a=order[ids.indexOf('HAFIZ_001')];
 views.forEach((view,i)=>{
  const start=d*i/views.length,end=d*(i+1)/views.length;
  shots.push({start,end,environment:'custom',motion:'idle',camera:'wide',cast:{...poses,guru:{...poses.guru,visible:view!=='students'&&view!=='hafiz'}},position:[a.x,0,a.z],view});
 });
 return {seats,extras,width,depth,front,focus:a,project:{version:1,character:'HAFIZ_001',universe:'hafiz-v1',motionRig:'articulated',outfit:'school',cast,performance,shots,duration:d,title:q.title||'Kelas',aspect:q.aspect??'landscape'}};
}
// Static room and moving pupils are batched independently. Stable local poses
// are evaluated from absolute time, including after a timeline seek.
export function makeClassroom(plan){
 const {width:w,depth:d,front:f,seats,extras,focus}=plan,root=new T.Group(),rear=-d/2-1;
 const dark=0x283250,white=0xfff8ed,teal=0x247575,oak=0xc98b59,frame=0x475769;
 const groups=new Map(),parts=[],pupils=[],tint=new T.Color();
 const geometries={box:new T.BoxGeometry(),ball:new T.SphereGeometry(1,12,9),fine:new T.SphereGeometry(1,20,14),low:new T.SphereGeometry(1,8,6)};
 function part(parent,type,color,x,y,z,X,Y,Z,rx=0,ry=0,rz=0,lod=2){
  const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(X,Y,Z);o.rotation.set(rx,ry,rz);parent?.add(o);
  parts.push({o,type,color,lod,parent:!!parent});return o;
 }
 const box=(...a)=>part(null,'box',...a);
 const stylized=new URLSearchParams(location.search).get('furniture')!=='off';
 const soft=(...a)=>part(null,stylized?'soft':'box',...a);
 if(stylized){
  const g=new T.BoxGeometry(1,1,1,4,4,4),p=g.attributes.position,v=new T.Vector3(),c=new T.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);c.set(T.MathUtils.clamp(v.x,-.44,.44),T.MathUtils.clamp(v.y,-.44,.44),T.MathUtils.clamp(v.z,-.44,.44));v.sub(c).normalize().multiplyScalar(.06).add(c);p.setXYZ(i,v.x,v.y,v.z);}
  g.computeVertexNormals();geometries.soft=g;
 }
 function batch(key,geo,capacity){
  const o=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.84}),capacity);
  o.count=0;o.frustumCulled=false;o.receiveShadow=true;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  root.add(o);groups.set(key,o);return o;
 }
 function put(b,m,color){
  b.setMatrixAt(b.count,m);b.setColorAt(b.count++,tint.set(color));
 }
 function finish(b){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}
 const wall=0xf5eddb,green=0xa4b8a0;
 box(0xe4dfd2,0,-.097,0,w+3,.18,d+10);
 for(let i=rear;i<f;i+=1.2)box(0xb9b5ab,0,.001,i,w,.01,.014);
 box(wall,0,3,rear,w,6,.15);box(green,0,.72,rear+.09,w,1.45,.09);
 for(const s of [-1,1]){
  const x=s*w/2;
  box(wall,x,3,1,w*.008,6,f-rear+1);
  box(green,x-s*.08,.71,1,.15,1.42,f-rear+1);
  for(let z=rear+2;z<f-1;z+=3.5){
   box(0x518389,x-s*.113,3.37,z,.11,3.34,2.98);
   for(const j of [-1,1])for(const k of [-1,1])box(k===1?0xade1fb:0xd3efdb,x-s*.182,3.37+k*.79,z+j*.713,.045,1.49,1.32);
   box(white,x-s*.186,1.694,z,.36,.1,3.13);
  }
 }
 // Layered architectural trim, batched with the existing static room.
 if(new URLSearchParams(location.search).get('architecture')!=='off'){
  const trim=0xc5d5c6,base=0x597f78;
  box(base,0,.13,rear+.18,w,.23,.13);
  box(trim,0,1.47,rear+.17,w,.12,.16);
  for(const sign of [-1,1]){
   const x=sign*w/2;
   box(base,x-sign*.19,.13,1,.16,.23,f-rear+1);
   box(trim,x-sign*.19,1.47,1,.17,.12,f-rear+1);
   for(let z=rear+2;z<f-1;z+=3.5){
    for(const edge of [-1,1])box(0x376c70,x-sign*.23,3.37,z+edge*1.49,.22,3.48,.13);
    for(const y of [1.7,3.37,5.04])box(0x477c80,x-sign*.24,y,z,.24,.105,3.12);
    box(0x477c80,x-sign*.24,3.37,z,.24,3.35,.10);
    box(0xe5d0ae,x-sign*.30,1.61,z,.54,.15,3.28);
   }
  }
  for(let z=rear+.6,row=0;z<f;z+=1.2,row++)for(let x=-w/2+(row%2)*0;x<w/2;x+=1.2)box(0xb9b5ab,x,.002,z,.012,.006,1.18);
 }
 // Rear bulletin board, pinned notes and bookcase.
 box(0x83533d,0,3.38,rear+.14,5.64,2.28,.11);
 box(0x539291,0,3.38,rear+.21,5.43,2.09,.08);
 for(let i=-3;i<=3;i++){
  box([white,0xf6b654,0x99d6e9][(i+3)%3],i*.692,3.39+.2*cos(i*3),rear+.272,.53,.91,.038,0,0,.12*sin(i));
  box(0xef7160,i*.692,3.75+.2*cos(i*3),rear+.3,.09,.09,.05)
 }
 for(const x of [-w*.32,w*.32]){
  box(0x986244,x,1.07,rear+.38,2.4,2.14,.66);
  for(let j=0;j<2;j++)for(let k=0;k<10;k++)box([teal,white,0xbe4f46,0xe5a431][k%4],x-1+k*.22,.5+j*.91,rear+.739,.186,.65+.13*cos(k),.16);
 }
 // Static classroom decoration, sharing existing instance batches.
 if(new URLSearchParams(location.search).get('decor')!=='off'){
  for(const sign of [-1,1]){
   const x=sign*(w/2-.65),z=rear+.65;
   soft(0xc78a60,x,.27,z,.64,.52,.64);
   part(null,'ball',0x76533c,x,.53,z,.28,.035,.28);
   for(let i=0;i<7;i++){
    const a=i*2.399;
    part(null,'ball',[0x427b50,0x689b59,0x88ad62][i%3],x+.23*cos(a),.84+.13*(i%3),z+.23*sin(a),.13,.34,.085,.25*sin(a),a,.45*cos(a));
   }
   const px=sign*w*.34;
   box(0x9b704e,px,4.64,rear+.15,1.32,1.04,.09);
   box(0xfff0cf,px,4.64,rear+.21,1.19,.91,.045);
   for(let i=0;i<3;i++)box([0x609b93,0xe5ac59,0xb66e62][i],px-.34+i*.34,4.48+.09*i,rear+.25,.22,.28+.18*i,.025);
   for(let z=rear+2;z<f-1;z+=3.5){
    const wx=sign*(w/2-.36);
    box(0x9c765b,wx,5.13,z,.09,.08,3.24);
    for(const edge of [-1,1])for(let k=0;k<4;k++){
     const zz=z+edge*(1.12+k*.105);
     part(null,'ball',k%2?0x91b6ae:0x7da69e,wx,3.47,zz,.095,1.55,.105);
    }
   }
  }
 }
 const board=new T.Group();root.add(board);
 const cv=document.createElement('canvas');cv.width=1024;cv.height=384;
 const pen=cv.getContext('2d');pen.fillStyle='#174d49';pen.fillRect(0,0,1024,384);
 pen.fillStyle='#fff6c3';pen.font='bold 56px sans-serif';pen.fillText('MATEMATIKA',72,105);
 pen.font='54px sans-serif';pen.fillStyle='#f3fefa';pen.fillText('12  +  18  =  ?',74,209);pen.fillText('30  ÷  5   =  ?',74,308);
 pen.lineWidth=6;pen.strokeStyle='#ffcd73';pen.beginPath();pen.arc(794,197,104,0,PI*2);pen.moveTo(690,197);pen.lineTo(898,197);pen.lineTo(794,93);pen.closePath();pen.stroke();
 // Physical board body, frame and chalk tray; writing is only the surface texture.
 box(0x334a43,0,3.13,f-.17,8.82,3.42,.22);
 for(const x of [-4.39,4.39])soft(0x9ba4a3,x,3.13,f-.32,.15,3.48,.18);
 for(const y of [1.43,4.83])soft(0x9ba4a3,0,y,f-.32,8.9,.15,.18);
 soft(0x8b9694,0,1.34,f-.48,8.8,.10,.42);
 soft(0x6e4b34,-2.6,1.45,f-.51,.42,.12,.22);
 for(let i=0;i<3;i++)soft(0xf7f0d9,1.4+i*.22,1.42,f-.51,.16,.055,.055);
 const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;
 const panel=new T.Mesh(new T.PlaneGeometry(8.6,3.2),new T.MeshStandardMaterial({map:texture,roughness:.94,metalness:0}));panel.position.set(0,3.13,f-.295);panel.receiveShadow=true;panel.rotation.y=PI;board.add(panel);
 // Indonesian red-and-white flag beside the teaching board.
 const flag=new T.Group();flag.position.set(5.1,4.65,f-.19);flag.rotation.y=PI;
 for(const [y,color] of [[.18,0xce2028],[-.18,0xffffff]]){const m=new T.Mesh(new T.PlaneGeometry(1.08,.36),new T.MeshBasicMaterial({color}));m.position.y=y;flag.add(m)}
 board.add(flag);
 const wallMesh=new T.Mesh(new T.PlaneGeometry(w+1,6),new T.MeshStandardMaterial({color:wall}));wallMesh.rotation.y=PI;wallMesh.position.set(0,3,f);board.add(wallMesh);
 for(const {x,z,col,center,i} of seats){
  if(col%2===0){
   soft(oak,center,1.04,z+.8,4.02,.15,1.12);
   soft(0x98603c,center,.812,z+1.23,3.84,.398,.09);
   for(const j of [-1,1])for(const h of [-1,1])box(frame,center+j*1.82,.49,z+.81+h*.40,.085,.98,.085);
   box(frame,center,.34,z+1.17,3.68,.08,.08);
  }
  soft(teal,x,.494,z,.92,.126,.88);soft(teal,x,1.028,z-.421,.97,.63,.117);
  for(const j of [-1,1]){
   box(frame,x+j*.354,.519,z-.34,.07,1.04,.07);box(frame,x+j*.354,.25,z+.275,.07,.5,.07);
  }
  const cover=[0x407c86,0xb95c47,0x5e8152,0xd3a346][i%4];
  soft(cover,x,1.139,z+.76,.78,.045,.55);
  soft(white,x,1.167,z+.76,.74,.022,.51);
  box(0xb99e86,x,1.18,z+.76,.012,.008,.5);
  for(const j of [-1,1])for(let k=0;k<4;k++)box(0xc4b9a7,x+j*.18,1.181,z+.61+k*.09,.25,.002,.009);
  soft(0x3c7777,x-.51,1.15,z+.81,.035,.035,.36,0,.18,0);
  if(i%3===0){part(null,'ball',0x79a8bc,x+.62,1.29,z+1.06,.11,.20,.11);part(null,'ball',0x31596b,x+.62,1.49,z+1.06,.08,.035,.08);}
  else soft(cover,x+.62,1.18,z+.81,.32,.10,.18);
  soft([0x37465c,0x78634f,0x536b62][i%3],x+.56,.31,z-.37,.37,.58,.43);
  soft(0x56606b,x+.56,.23,z-.60,.28,.24,.08);
 }
 // Interior ceiling, beams and ceiling fans; static batched geometry.
 box(0xf4eee1,0,6.08,(f+rear)/2,w+.2,.16,f-rear+.2);
 for(let z=rear+2;z<f-1;z+=5){
  box(0xd6d0c2,0,5.86,z,w,.24,.18);
  for(const x of [-w*.24,w*.24]){
   box(0x737d80,x,5.58,z,.09,.45,.09);
   part(null,'ball',0xd8d9d3,x,5.33,z,.23,.12,.23);
   for(let k=0;k<3;k++){const a=k*2*PI/3;soft(0xe5e3db,x+.62*cos(a),5.31,z+.62*sin(a),1.04,.055,.19,0,-a,0);}
  }
 }
 // Indonesian classroom signage: separate physical frames and legible printed surfaces.
 const signs=[];
 function sign(x,y,z,width,height,yaw,title,lines,accent='#246b60'){
  const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*height/width);
  const p=c.getContext('2d'),H=c.height;
  p.fillStyle='#fff9e9';p.fillRect(0,0,768,H);
  p.fillStyle=accent;p.fillRect(0,0,768,H*.22);
  p.fillStyle='#ffffff';p.font='bold '+Math.floor(Math.min(52,H*.14))+'px sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillText(title,384,H*.11,720);
  p.textAlign='left';const step=H*.69/Math.max(1,lines.length);
  lines.forEach((line,i)=>{const yy=H*.25+i*step;p.fillStyle=i%2?'#e5ede5':'#f8f3e6';p.fillRect(20,yy,728,step-2);p.fillStyle='#263e39';p.font=Math.floor(Math.min(38,step*.62))+'px sans-serif';p.fillText(line,40,yy+step*.5,680)});
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshStandardMaterial({map:t,roughness:.95}));
  m.position.set(x,y,z);m.rotation.y=yaw;root.add(m);signs.push(m);
  const b=new T.Mesh(new T.BoxGeometry(width+.12,height+.12,.09),new T.MeshStandardMaterial({color:0x76583e,roughness:.9}));
  b.position.set(x-.065*sin(yaw),y,z-.065*cos(yaw));b.rotation.y=yaw;root.add(b);signs.push(b);
 }
 sign(0,3.38,rear+.36,5.35,2.02,0,'JADWAL PIKET',['Senin  |  Kelompok 1','Selasa  |  Kelompok 2','Rabu  |  Kelompok 3','Kamis  |  Kelompok 4','Jumat  |  Kelompok 5']);
 sign(-w*.32,3.25,rear+.25,2.65,2.05,0,'JADWAL PELAJARAN',['Senin: Matematika, Bahasa Indonesia','Selasa: IPA, PPKn','Rabu: Bahasa Inggris, IPS','Kamis: Seni Budaya, Matematika','Jumat: PJOK, Agama']);
 sign(w*.32,3.25,rear+.25,2.65,2.05,0,'TATA TERTIB',['Datang tepat waktu','Berdoa sebelum belajar','Jaga kebersihan kelas','Hormati guru dan teman']);
 sign(-5.9,3.35,f-.29,2.05,2.35,PI,'PANCASILA',['1. Ketuhanan Yang Maha Esa','2. Kemanusiaan yang adil dan beradab','3. Persatuan Indonesia','4. Kerakyatan yang dipimpin oleh hikmat','   kebijaksanaan dalam permusyawaratan/perwakilan','5. Keadilan sosial bagi seluruh rakyat Indonesia'],'#a03935');
 sign(0,5.48,f-.27,5.6,.64,PI,'BHINNEKA TUNGGAL IKA',['Berbeda-beda tetapi tetap satu'],'#a03935');
 sign(w/2-.35,3.8,rear+1.0,1.55,1.1,-PI/2,'7K',['Kebersihan • Keindahan','Ketertiban • Keamanan','Kenyamanan • Kerindangan • Kekeluargaan']);
 // Cleaning corner and classroom entrance.
 const dx=w/2-1.2;
 box(0x76523c,dx,1.46,f-.18,1.7,2.92,.18);
 box(0x9a704c,dx,1.45,f-.31,1.48,2.72,.12);
 part(null,'ball',0xd5b477,dx-.55,1.42,f-.41,.08,.08,.08);
 sign(dx,3.24,f-.28,1.6,.42,PI,'RUANG KELAS',['Selamat datang']);
 soft(0x467b62,-w/2+.85,.35,rear+1.65,.65,.7,.65);
 sign(-w/2+.85,.36,rear+2.0,.48,.24,0,'SAMPAH',['Buang pada tempatnya']);
 for(let i=0;i<2;i++){box(0x9a704c,-w/2+.65+i*.35,1.15,rear+2.5,.055,2.0,.055,0,0,-.12);soft(0xc6a363,-w/2+.53+i*.35,.21,rear+2.5,.34,.34,.13);}
 const fixed=parts.splice(0);
 for(const kind of (stylized?['box','ball','soft']:['box','ball'])){
  const list=fixed.filter(p=>p.type===kind),b=batch('static'+kind,geometries[kind],list.length);
  for(const {o,color} of list){o.updateMatrix();put(b,o.matrix,color)}finish(b)
 }
 function pivot(node,x,y,z){const o=new T.Object3D();node?.add(o);o.position.set(x,y,z);return o}
 // Every pupil uses the same articulated model and face renderer as Hafiz.
 for(const s of extras){
  const profile={id:'NPC_'+String(s.i+100).padStart(3,'0'),name:'Siswa '+(s.i+1),detail:s.glasses?'round':'student',shirt:'#f7f2e6',accent:'#a62a3c',hair:['#261d25','#462824','#1d202d','#673d30','#385775'][s.hair],skin:['#b97049','#e29d69','#cd845c','#985335','#e7b384','#d69a77'][s.skin],height:s.scale,cut:['sweep','bob','twins','curl','hijab','part'][s.style]};
  const actor=hafizChibi('school',profile),{root:body,joints}=actor;
  body.position.set(s.x,.43-.24*s.scale,s.z);root.add(body);
  body.traverse(o=>{if(o.isMesh)o.castShadow=false});
  pupils.push({s,actor,body,joints,sphere:new T.Sphere(new T.Vector3(s.x,1.44,s.z),1.81)});
 }
 const frustum=new T.Frustum(),mat=new T.Matrix4();
 function draw(t,shot,cam){
  const u=(t-shot.start)/(shot.end-shot.start),q=u*u*(3-2*u),v=shot.view;
  cam.fov=cam.aspect<1?58:44;cam.far=180;
  const fit=Math.max(1,1.69/cam.aspect);
  if(v==='wide'){
   const x=-w/2+1.55,z=f-1.15,y=4.45;
   const angle=PI*(.10+.23*q);
   cam.position.set(x,y,z);
   cam.lookAt(x+Math.sin(angle)*12,y-2.5,z-Math.cos(angle)*12);
   cam.fov=cam.aspect<1?70:58;
  }else if(v==='students'){
   cam.position.set(focus.x-2.05+q*.18,2.55,focus.z+2.45);cam.lookAt(focus.x,1.72,focus.z);cam.fov=56
  }else if(v==='hafiz'){
   cam.position.set(focus.x-2.05+q*.2,2.55,focus.z+2.45);cam.lookAt(focus.x,1.9,focus.z);cam.fov=58
  }else{
   cam.position.set(-.2+q*.2,2.5,f-4.7);cam.lookAt(-2,1.65,f-1.6);cam.fov=54
  }
  board.visible=true;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  frustum.setFromProjectionMatrix(mat.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  let visible=0;
  for(const {s,actor,body,joints,sphere} of pupils){
   body.visible=frustum.intersectsSphere(sphere);
   if(!body.visible)continue;
   visible++;
   const a=t+s.phase,reading=s.job==='read',writing=s.job==='write',talk=s.job==='whisper';
   actor.pose(a,'idle',talk?'happy':'neutral',talk?.5:0);
   for(const k of ['left','right']){
    joints[k+'Leg'].rotation.x=-PI/2;
    joints[k+'Knee'].rotation.x=PI/2;
    joints[k+'Foot'].rotation.x=0;
    joints[k+'Arm'].rotation.x=reading?-.85:writing?-.72:-.48;
    joints[k+'Elbow'].rotation.x=-.65;
   }
   joints.head.rotation.set(reading?.22:writing?.30:.04+.04*sin(a*2),talk?(s.col%2?-1:1)*.55:.08*sin(a),.025*cos(a));
   if(s.job==='raise'){joints.rightArm.rotation.x=-2.5;joints.rightElbow.rotation.x=-.3;}
   if(writing)joints.rightArm.rotation.x+=.06*sin(a*8);
   actor.speak(talk?.4*Math.abs(sin(a*7)):0);
  }
  return visible
 }
 return {root,draw,dispose(){root.removeFromParent();for(const {body,actor} of pupils){const gs=new Set(),ms=new Set();body.traverse(o=>{if(o.isMesh){gs.add(o.geometry);ms.add(o.material)}});for(const g of gs)g.dispose();for(const m of ms)m.dispose();actor.skeleton.dispose()}for(const m of signs){m.material.map?.dispose();m.material.dispose();m.geometry.dispose()}texture.dispose();panel.geometry.dispose();panel.material.dispose();wallMesh.geometry.dispose();wallMesh.material.dispose();flag.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});for(const b of groups.values()){b.material.dispose();b.dispose()}for(const g of Object.values(geometries))g.dispose()}};
}
