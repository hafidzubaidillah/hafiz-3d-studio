import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const {sin,cos,PI}=Math;
const palette=[0xe96850,0xffbc42,0x439b96,0x42759c,0xffefbf];
const trim=0xffebca,teak=0x9b5336,steel=0x244457;
const themes={
 classroom:['kelas','classroom'],yard:['yard','schoolyard','lapangan','halaman'],
 street:['jalan','gerobak','street','park','taman','garden'],
 village:['village','desa','kampung','perumahan'],market:['market','pasar'],warung:['warung','toko','kelontong'],ricefield:['ricefield','sawah','pertanian'],
 house:['rumah','home','house'],kitchen:['kitchen','dapur'],bedroom:['bed','kamar','bedroom'],
 cafe:['cafe','kantin','canteen']
};
function theme(shot,project){
 if(shot.scenery==='off'||project.stage==='sunset')return '';
 if(Object.hasOwn(themes,shot.scenery))return shot.scenery;
 const name=String(shot.location||shot.environment||'').toLowerCase().split(/[-_]/)[0];
 for(const [key,names] of Object.entries(themes))if(names.includes(name))return key;
 return shot.environment==='custom'?'':'street';
}

// Only the active set is allocated. All movement follows the project playhead.
function build(style,z,large,night,low,frontage){
 const root=new T.Group(),items={},jobs=[],temp=new T.Object3D();
 root.userData.panes=[];root.position.z=z;root.name='Studio scenery';
 function part(type,color,x,y,d,w,h,l,rz=0,motion=null,rx=0,ry=0){
  const list=items[type]??=[];list.push({color,x,y,d,w,h,l,rz,rx,ry,motion});
 }
 const box=(...a)=>part('box',...a),ball=(...a)=>part('ball',...a),pot=(...a)=>part('pot',...a);
 function plant(x,y,d,s,seed){
  pot(0xba6447,x,y+.22*s,d,.51*s,.45*s,.51*s);
  pot(0xffab71,x,y+.41*s,d,.56*s,.1*s,.56*s);
  for(let i=0;i<7;i++){
   const a=i*2.4+seed,f=.32+.28*(i%3);
   ball([0x498957,0x78ae58,0x246e5e][i%3],x+.21*s*cos(a),y+s*(.66+.07*(i%3)),d+.18*s*sin(a),
    s*.19,s*.78,s*.105,-f*cos(a),(o,t)=>{o.rotation.z+=.073*sin(1.95*t+seed+i*.33);o.position.x+=.024*s*sin(1.95*t+seed+i*.33)},.63*sin(a));
  }
 }
 function clock(x,y,d,r){
  for(const [color,f,offset] of [[steel,2.17,0],[trim,1.94,.05]])
   part('disc',color,x,y,d+offset,r*f,.06,r*f,0,null,PI/2);
  for(let i=0;i<12;i++){
   const a=i*PI/6;
   box(steel,x+r*.8*sin(a),y+r*.8*cos(a),d+.093,r*.052,r*.13,.019,-a);
  }
  for(const [base,speed,len,color] of [[.72,43200,.46,steel],[.06,3600,.68,steel],[.3,60,.73,0xd44632]]){
   box(color,x,y,d+.12+len*.035,r*.067,r*len,.018,0,(o,t)=>{
    const a=(base+t/speed)*PI*2;o.rotation.z=-a;
    o.position.x+=r*len*.5*sin(a);o.position.y+=r*len*.5*cos(a);
   });
  }
 }
 function shelf(x,y,d){
  box(teak,x,y,d,1.72,.096,.42);
  for(let i=0;i<7;i++){
   const h=.34+.18*(1+sin(i*3.7))*.5;
   box(palette[i%5],x-.65+i*.135,y+.05+h*.5,d,.127,h,.29);
   box(trim,x-.65+i*.135,y+.14,d+.148,.1,.024,.01);
  }
  plant(x+.52,y+.05,d,.53,x);
 }
 function window(x,y,d,w,h){
  root.userData.panes.push([x,y,w,h]);
  // Recessed view through the panes, with distant foliage and side drapes.
  box(steel,x,y,d,w+.14,h+.14,.078);
  box(night?0x24375e:0x8fcfee,x,y,d+.05,w,h,.045);
  for(let i=0;i<6;i++){
   ball(night?0x203452:[0x789e79,0x89bf75,0x66a18e][i%3],x+w*(i-2.5)/7,y-h*.31,d+.096+i*.002,w*.28,h*(.24+.1*cos(i*3)),.04);
  }
  box(trim,x,y,d+.14,.058,h,.056);box(trim,x,y+.14*h,d+.14,w,.057,.063);
  box(teak,x,y-h*.5,d+.18,w+.34,.078,.34);
  for(const side of [-1,1])for(let i=0;i<3;i++){
   box(i===1?0xeb9861:0xe97851,x+side*(w*.49-i*.08),y,d+.21+.02*i,.113,h,.087,.06*side,
    (o,t)=>{const a=.029*sin(t*1.67+x+i*.29);o.rotation.z+=a;o.position.x+=a*h/2});
  }
  plant(x-.27*w,y-h*.5+.05,d+.17,.54,x);
 }
 if(style==='classroom'){
  const high=large?5.06:3.58;
  clock(0,high,.15,large?.37:.307);
  for(const sign of [-1,1]){
   window(sign*(large?4:3.4),2.52,.16,large?2.35:1.63,large?2.3:1.59);
   shelf(sign*(large?2.21:1.45),high-.25,.25);
   plant(sign*(large?2.97:2.33),0,.69,1.12,sign);
  }
  if(large){
   box(0x925535,0,4.12,.13,13,.09,.125);
   for(let i=-7;i<=7;i++)box(palette[(i+10)%5],i*.62,5.94+.005*i*i,.19,.31,.31,.06,.785,(o,t)=>{o.rotation.y=.24*sin(t*2.1+i*.31)});
  }
 }
 if(style==='kitchen'){
  window(.3,2.03,.18,2.24,1.35);
  plant(-1.52,1.12,.47,.82,5);clock(-2.02,2.17,.32,.32);
  for(let i=0;i<4;i++){
   const h=.28+.09*(i%2);
   pot(palette[i],.88+i*.28,1.12+h*.5,.58,.22,h,.22);
   pot(teak,.88+i*.28,1.12+h,.58,.247,.055,.247);
  }
 }
 if(style==='bedroom'){
  shelf(-2.14,1.81,.41);plant(2.73,0,.56,1.39,2);
  for(let i=-9;i<=9;i++){
   const y=4.84+.014*i*i;
   box(teak,.48*i,y,.18,.49,.025,.02,.055*i);
   ball(i%2?0xffcd76:0xfca770,.48*i,y-.08,.19,.124,.159,.124,0,(o,t)=>o.position.x+=.045*sin(t+i*.3));
  }
 }
 if(style==='cafe'){
  for(const sign of [-1,1]){
   window(4.63*sign,2.92,.22,2,2.23);
   for(let i=0;i<3;i++){
    const x=sign*(2.53+i*.83);
    box(steel,x,4.06,1.57,.024,1.6,.024);
    plant(x,3.11,1.57,.61,sign+i);
   }
  }
  for(let i=-9;i<=9;i++){
   const x=i*.48,y=4.62+.016*i*i;
   box(teak,x,y,.53,.496,.025,.022,.068*i);
   box(palette[(i+9)%5],x,y-.18,.54,.24,.24,.048,.785,(o,t)=>{o.rotation.y=.33*sin(1.8*t+.61*i)});
  }
  for(let i=-8;i<=8;i++)box(i%2?0xe3a678:0xebac7e,i*.56,2.12,.12,.525,.32,.1);
 }
 if(style==='yard'||style==='street'){
  const yard=style==='yard',front=yard?2.34:.84;
  for(let i=-15;i<=15;i++){
   const x=i*.98;
   if(Math.abs(x)<1.63)continue;
   const s=.65+.27*sin(i*4.37);
   box(0xb57853,x,.115,front,.99,.23,.59);
   ball(i%2?0x46844e:0x619747,x,.34,front,1.24,s,.69);
   for(let j=0;j<3;j++)ball(palette[(i+j+15)%5],x-.32+j*.29,.39+s*.29,front+.26,.138,.155,.129,0,
    (o,t)=>o.position.x+=.054*sin(t*2.5+i*.59+j*.22));
   if(i%4===0||Math.abs(i)===3&&yard){
    const height=yard?6.4:5.5;
    box(teak,x,height*.5,front,.38,height,.38);
    for(let k=-1;k<=1;k++)ball([0x468958,0x639f48,0x85b94f][k+1],x+k*.9,height-.7*Math.abs(k),front,2.55,3.1,2.3,0,(o,t)=>{o.position.x+=.067*sin(t*1.52+i+k*.4)});
   }
  }
  if(!low){
   for(let i=0;i<120;i++){
    const x=11*sin(i*78.42),d=yard?3.25+4.6*(.5+.5*cos(i*2.83)):1.34+.16*sin(i*7);
    if(yard&&Math.abs(x)<1.86)continue;
    for(const dir of [-1,1])ball(i%2?0x74ac45:0x4b903f,x+dir*.03,.072,d,.046,.18,.038,-dir*.43,
      (o,t)=>o.rotation.z+=.13*sin(t*2.3+x*2));
   }
  }
  if(yard){
   // Keep the central door and school bell unobstructed.
   for(const side of [-1,1]){
    box(trim,side*1.42,1.45,2.05,.18,2.89,.39);
    box(teak,side*1.42,.21,2.07,.33,.42,.5);
    for(let j=0;j<3;j++){
     const x=side*(1.11+2.22*j);
     for(const y of [1.7,4.38]){
      if(y<2&&j===0)continue;
      box(steel,x,y+.26,1.93,1.63,.046,.058);
      box(0xf8efda,x,y-.84,1.99,1.94,.095,.3);
      box(0xb83c31,x,y+.93,2.07,1.99,.098,.59,0,null,.21);
     }
    }
   }
   for(const s of [-1,1]){
    box(0x885034,.65*s,1.32,2.021,1.24,2.59,.055);
    box(0x492e2b,.65*s,1.81,2.066,.96,1.18,.048);
    box(0x6fadb9,.65*s,1.81,2.1,.8,1.04,.045);
    box(0xedbe72,.14*s,1.1,2.12,.064,.33,.083);
    box(0xaf6b40,.65*s,.56,2.084,.91,.68,.038);
   }
   box(0xc55137,0,2.78,2.28,3.53,.139,.94);
   for(let j=-5;j<=5;j++)box(trim,j*.305,2.64,2.68,.18,.19,.17);
   for(let i=-6;i<=6;i++)box(0xf4d0a3,i*.26,.017,3.84,.238,.028,2.39);
   box(steel,-2.16,4.08,2.53,.044,8.16,.044);
   for(let i=0;i<12;i++)for(let j=0;j<2;j++)
    box(j?0xfaf9ed:0xd62839,-2.1+i*.135,7.84-j*.399,2.55,.155,.409,.041,0,(o,t)=>{
     const a=t*4-i*.54;o.position.z+=.017*i*sin(a);o.position.y+=.008*i*cos(a);o.rotation.y=.057*i*cos(a);
    });
  }
  if(frontage){
   for(const x of [-5,-1.8,2,5.5]){
    for(let j=-3;j<=3;j++){
     const c=j%2?trim:0x298585;
     box(c,x-.44+j*.22,2.59,.61,.22,.074,.55,0,null,.31);
     ball(c,x-.44+j*.22,2.48,.87,.221,.16,.08);
    }
    box(teak,x-.44,1.01,.58,1.38,.22,.37);
    for(let j=-3;j<=3;j++)ball(palette[(j+3)%5],x-.44+j*.172,1.18,.66,.18,.19,.2,0,
       (o,t)=>o.position.x+=.023*sin(2*t+j+x));
   }
  }
  if(frontage)for(let i=-11;i<=11;i++){
   box(i%2?0xb6ac9e:0xcebdab,i,.052,4.96,.98,.081,.36);
   box(i%2?0xd3c1ac:0xd8cbb7,i,.025,5.68,.98,.038,1.03);
  }
  if(!night){
   // Distant hills behind the set. A single unlit quad gives the sky its horizon gradient.
   const sky=document.createElement('canvas');sky.width=1024;sky.height=384;
   const ctx=sky.getContext('2d');
   const grad=ctx.createLinearGradient(0,30,0,354);
   grad.addColorStop(0,'#3899e5');grad.addColorStop(.65,'#8ed9f7');grad.addColorStop(1,'#ffecc0');
   ctx.fillStyle=grad;ctx.fillRect(0,0,1024,384);
   for(let layer=0;layer<3;layer++){
    ctx.beginPath();ctx.moveTo(0,384);
    for(let j=0;j<=1024;j++)ctx.lineTo(j,288+layer*23+18*sin(.043*j+layer*3)+8*sin(.092*j+layer));
    ctx.lineTo(1024,384);ctx.fillStyle=['#91c6c8','#78b8ad','#539686'][layer];ctx.fill();
   }
   const texture=new T.CanvasTexture(sky);texture.colorSpace=T.SRGBColorSpace;
   const skyMesh=new T.Mesh(new T.PlaneGeometry(57,21),new T.MeshBasicMaterial({map:texture,fog:false,toneMapped:false}));
   skyMesh.position.set(0,yard?8.8:7.9,-7.2);root.add(skyMesh);
   for(let i=0;i<8;i++)for(let j=-2;j<=2;j++){
    const h=[.48,1.15,1.79,.86,.52][j+2]*(.65+.22*cos(i));
    ball(0xfffaf3,0,(yard?7.57:4.49)+1.13*(i%3)+h*.39,-3.8-(i%2),1.85,h,.89,0,
      (o,t)=>o.position.x=((i*5.6+t*.27)%44.8)-22.4+j*.81);
   }
   for(let i=0;i<4;i++)for(const sign of [-1,1]){
    ball(steel,0,(yard?7.13:4.64)+.28*sin(i*4),-1,.35,.055,.12,0,(o,t)=>{
     const a=.4+.61*sin(t*7+i);o.position.x=((t*1.75+9+i*1.34)%32)-16+sign*.15*cos(a);
     o.position.y+=.18*sin(t+i)+.15*sin(a);o.rotation.z=sign*a;
    });
   }
  }
 }
 // Indonesian local sets: physical geometry with printed signs.
 function label(x,y,d,w,h,title,sub='',bg='#17634f'){
  const c=document.createElement('canvas');c.width=768;c.height=256;
  const p=c.getContext('2d');p.fillStyle=bg;p.fillRect(0,0,768,256);
  p.strokeStyle='#fff1cf';p.lineWidth=8;p.strokeRect(12,12,744,232);
  p.fillStyle='#fff8e7';p.textAlign='center';p.textBaseline='middle';
  p.font='bold 62px sans-serif';p.fillText(title,384,sub?92:128,704);
  if(sub){p.font='34px sans-serif';p.fillText(sub,384,178,704);}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.92}));
  m.position.set(x,y,d+.065);root.add(m);
  box(0x71513a,x,y,d,w+.08,h+.08,.10);
 }
 function roof(x,y,d,w,l){
  for(const side of [-1,1]){
   box(0xa84b32,x+side*w*.25,y,d,w*.59,.17,l,side*-.43);
   for(let i=0;i<Math.ceil(l/.28);i++)box(0xbd6345,x+side*w*.25,y+.10,d-l*.5+.14+i*.28,w*.59,.07,.12,side*-.43);
  }
 }
 function house(x,d,n){
  box(0xe6d8bb,x,1.55,d,3.6,3.1,2.8);
  roof(x,3.49,d,4.2,3.3);
  box(0x93633e,x,1.05,d+1.43,.85,2.1,.10);
  for(const side of [-1,1]){
   box(0x557d7c,x+side*1.13,1.73,d+1.45,.83,.94,.12);
   box(0xf2e5ca,x+side*1.13,1.73,d+1.53,.055,.94,.06);
   plant(x+side*1.45,0,d+1.85,.75,n);
  }
  box(0xbdb2a0,x,.10,d+1.65,3.75,.20,.9);
  label(x+.73,2.54,d+1.49,.65,.30,'NO. '+n);
 }
 function stall(x,d,title,sub){
  box(0xe2c39b,x,1.45,d,3.5,2.9,1.8);
  box(0x70513c,x,1.65,d+.94,3.15,1.75,.10);
  for(const side of [-1,1])box(0x835b3c,x+side*1.62,1.36,d+1.65,.13,2.72,.13);
  for(let i=0;i<12;i++)box(i%2?0xe7d6a5:0x43887d,x-1.65+i*.30,2.84,d+1.38,.31,.10,1.55,0,null,.14);
  box(0x9a6944,x,.83,d+1.45,3.3,.17,.72);
  for(let j=0;j<9;j++){
   box(0x986b43,x-1.4+j*.35,.99,d+1.45,.32,.15,.52);
   for(let k=0;k<3;k++)ball([0xe05c39,0x86a948,0xe7bd52][j%3],x-1.5+j*.35+k*.10,1.15,d+1.45,.14,.17,.17);
  }
  label(x,3.22,d+1.02,3.4,.62,title,sub);
 }
 if(style==='house'){
  // Open-front Indonesian family home, with connected interior and terrace.
  box(0xd8d1bd,0,-.08,1,12,.18,9);
  for(let x=-6;x<=6;x+=.65)box(0xb5b1a6,x,.015,1,.012,.012,9);
  for(let d=-3.5;d<=5.5;d+=.65)box(0xb5b1a6,0,.016,d,12,.012,.012);
  box(0xf2e5cf,0,1.75,-3.5,12,3.5,.18);
  for(const x of [-6,6])box(0xf2e5cf,x,1.75,.5,.18,3.5,8);
  // Partial partitions leave walkable doorways.
  box(0xe9dfca,-1.8,1.75,-2.1,.16,3.5,2.8);
  box(0xe9dfca,2.3,1.75,-2.2,.16,3.5,2.6);
  for(const x of [-4,0,4])window(x,2.15,-3.36,1.65,1.2);
  // Living room: upholstered sofa, coffee table, television cabinet and rug.
  box(0x648c80,-3.9,.43,-1.5,2.8,.58,.95);
  box(0x648c80,-3.9,1.0,-1.95,2.8,.85,.25);
  for(const x of [-5.22,-2.58])box(0x52766b,x,.72,-1.5,.27,.65,.95);
  for(let i=0;i<3;i++)box(0x87a99b,-4.77+i*.87,.78,-1.45,.78,.16,.75);
  box(0xa97b50,-3.9,.54,.35,1.7,.12,.85);
  for(const x of [-4.6,-3.2])for(const d of [.05,.65])box(0x80583b,x,.25,d,.10,.5,.10);
  box(0xb68b62,-3.9,.025,.25,3.5,.035,2.6);
  box(0x8e633f,-3.9,.39,2.15,2.3,.78,.55);
  box(0x292e33,-3.9,1.25,2.15,1.8,1.03,.13);
  box(0x475a63,-3.9,1.25,2.06,1.65,.88,.03);
  // Bedroom and kitchen.
  box(0x966b48,0,.35,-1.6,1.75,.7,2.6);
  box(0xf3e9d7,0,.76,-1.6,1.65,.25,2.48);
  box(0x7095a3,0,.91,-.95,1.65,.12,1.25);
  box(0xfff5de,0,.96,-2.48,1.2,.22,.46);
  box(0x976e48,4.25,.55,-2.55,2.9,1.1,.85);
  box(0xc8c5b9,4.25,1.13,-2.55,3,.12,.92);
  box(0x555f62,3.55,1.23,-2.55,.72,.13,.53);
  for(const x of [3.35,3.75])part('disc',0x26292b,x,1.32,-2.55,.25,.05,.25);
  pot(0xb8bcb9,3.35,1.49,-2.55,.32,.30,.32);
  box(0xdddcd4,5.25,1.1,-1.1,.85,2.2,.8);
  box(0x777f80,5.25,1.5,-.68,.05,.42,.06);
  // Everyday household details, modeled as separate physical components.
  // TV remote, buttons, cabinet doors and handles.
  box(0x303238,-3.55,.63,.35,.13,.045,.30);
  for(let i=0;i<5;i++)for(let j=0;j<2;j++)ball(0xbababa,-3.58+j*.055,.66,.25+i*.043,.027,.018,.027);
  for(const x of [-4.45,-3.35]){
   box(0xa77a51,x,.39,1.86,1.04,.63,.045);
   box(0x554537,x,.48,1.82,.24,.035,.045);
  }
  // Framed family-photo placeholder with illustrated silhouettes.
  label(-4.85,2.55,-3.30,.65,.52,'KELUARGA','','#78624c');
  box(0xf8f3df,-2.95,.55,-3.30,.16,.24,.06);
  for(const x of [-2.99,-2.91])ball(0x414141,x,.55,-3.26,.025,.035,.012);
  // Study desk, chair, books, school bag, wardrobe.
  box(0xa97b50,.65,.83,.62,1.45,.11,.65);
  for(const x of [.03,1.27])for(const d of [.37,.87])box(0x80583b,x,.41,d,.09,.82,.09);
  box(0x80583b,1.08,.66,.62,.46,.23,.56);
  box(0xc2a077,1.08,.66,.30,.43,.19,.04);
  box(0x51473e,1.08,.66,.27,.14,.03,.04);
  for(let i=0;i<4;i++)box([0x567e9c,0xb65c47,0x8c9c56,0xe4c37e][i],.25,.91+i*.065,.62,.39,.06,.28);
  box(0x976e48,.65,.45,1.42,.49,.09,.48);
  for(const x of [.45,.85])for(const d of [1.23,1.61])box(0x80583b,x,.21,d,.055,.42,.055);
  box(0x976e48,.65,.76,1.65,.49,.56,.075);
  ball(0x344c68,-.85,.32,1.35,.48,.64,.33);
  box(0x405d7d,-.85,.26,1.53,.33,.29,.10);
  box(0x976e48,1.67,1.15,-2.45,.75,2.3,.92);
  for(const d of [-2.67,-2.23]){
   box(0xb38b60,1.27,1.15,d,.045,2.14,.42);
   box(0x4c4034,1.23,1.18,d,.055,.24,.04);
  }
  // Kitchen sink, faucet, rice cooker, gas cylinder and utensils.
  box(0x9fa7a8,4.65,1.21,-2.55,.65,.06,.55);
  box(0x56676a,4.65,1.25,-2.55,.52,.025,.40);
  box(0xc4c9ca,4.65,1.42,-2.83,.055,.37,.055);
  box(0xc4c9ca,4.65,1.59,-2.70,.055,.055,.29);
  box(0xc4c9ca,4.65,1.54,-2.56,.055,.12,.055);
  pot(0xf4eee2,5.22,1.39,-2.55,.48,.39,.48);
  ball(0x626d70,5.22,1.61,-2.55,.49,.14,.49);
  box(0x303b40,5.22,1.39,-2.29,.20,.11,.025);
  ball(0x639c48,3.15,.35,-1.64,.46,.65,.46);
  part('disc',0x639c48,3.15,.66,-1.64,.29,.12,.29);
  box(0x7d8582,3.15,.76,-1.64,.12,.11,.12);
  box(0x976e48,4.1,2.25,-3.20,2.4,.09,.43);
  for(let i=0;i<6;i++)part('disc',0xece9df,3.25+i*.15,2.48,-3.18,.34,.035,.34,0,null,PI/2);
  pot(0x777d76,5.55,.29,1.55,.43,.58,.43);
  part('disc',0x535c57,5.55,.60,1.55,.47,.07,.47);
  // Terrace with sandals, planters and address plaque.
  box(0xc8b7a0,0,.07,5.1,12,.14,2.1);
  for(const x of [-5.5,5.5]){box(0xd9c5a7,x,1.55,5.2,.22,3.1,.22);plant(x*.82,0,5.2,1.2,x);}
  for(const x of [-.32,.32])ball(0x355a70,x,.08,4.65,.25,.12,.48);
  label(4.3,2.75,-3.33,1.6,.48,'DAPUR');
  label(0,2.75,-3.33,1.6,.48,'KAMAR HAFIZ');
  label(-4,3.05,-3.33,2.4,.42,'RUMAH KELUARGA HAFIZ');
  clock(-2.7,2.72,-3.30,.25);
  // Roof over the rear portion only, to retain a clear interior camera view.
  roof(0,3.85,-2.2,12.6,3.0);
 }
 if(style==='village'){
  box(0x8e9290,0,.015,4.2,34,.07,4.8);
  for(let i=-2;i<=2;i++)house(i*4.7,-.2,12+i);
  label(-6,1.4,2.3,2.5,.8,'RT 03 / RW 02','Selamat datang');
  box(0x74543b,-6,.65,2.3,.12,1.3,.12);
 }
 if(style==='market'||style==='warung'){
  box(0xb9ad98,0,.015,3.6,32,.07,5);
  const names=style==='market'?[['SAYUR SEGAR','Bayam • Kangkung'],['BUAH LOKAL','Jeruk • Pisang'],['SEMBAKO','Beras • Telur']]:[['WARUNG BU SARI','Buka 07.00 - 20.00'],['TOKO KELONTONG','Sembako dan jajanan'],['WARUNG MAKAN','Nasi • Teh • Gorengan']];
  names.forEach(([title,sub],i)=>{const x=(i-1)*4.2;stall(x,-.2,title,sub);label(x,.57,1.67,2.7,.42,style==='market'?'Mulai Rp 5.000':'Harga mulai Rp 2.000','','#925336');});
 }
 if(style==='ricefield'){
  for(let j=0;j<4;j++)for(let i=-3;i<=3;i++){
   const x=i*3.5,d=j*2.4-2;
   box(0x748c42,x,.03,d,3.35,.09,2.24);
   box(0x997c4c,x,.12,d+1.15,3.5,.19,.18);
   for(let k=0;k<12;k++)for(let l=0;l<4;l++)ball(0x91b94b,x-1.5+k*.26,.24,d-.8+l*.52,.075,.42,.075,0);
  }
  box(0x9d7950,0,.16,3.7,1.15,.25,12);
  for(const x of [-5.6,-3.6])for(const d of [-1,1])box(0x805b3c,x,1.15,d,.15,2.3,.15);
  roof(-4.6,2.55,0,2.8,2.7);
  label(5,1.2,3,2.3,.65,'AREA PERSAWAHAN','Jaga kebersihan');
  box(0x805b3c,5,.55,3,.12,1.1,.12);
 }
 // House-specific procedural surface maps, multiplied by the original object color.
 const surfaceMaps=new Map();
 function surfaceMap(kind){
  if(surfaceMaps.has(kind))return surfaceMaps.get(kind);
  const c=document.createElement('canvas');c.width=c.height=256;const p=c.getContext('2d');
  let seed=137;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  p.fillStyle='#e9e9e9';p.fillRect(0,0,256,256);
  if(kind==='wood'){
   for(let i=0;i<170;i++){const y=rnd()*256;p.strokeStyle='rgba(65,45,30,'+(.025+rnd()*.12)+')';p.lineWidth=.5+rnd()*1.5;p.beginPath();p.moveTo(0,y);for(let x=0;x<=256;x+=8)p.lineTo(x,y+2.4*sin(x*.035+i)+sin(x*.11+i));p.stroke();}
  }else if(kind==='fabric'){
   for(let i=0;i<256;i+=4){p.fillStyle='rgba(40,40,40,.10)';p.fillRect(i,0,1,256);p.fillRect(0,i,256,1);p.fillStyle='rgba(255,255,255,.24)';p.fillRect(i+1,0,1,256);p.fillRect(0,i+1,256,1);}
  }else if(kind==='tile'){
   p.fillStyle='#a7a7a7';p.fillRect(0,0,256,256);p.fillStyle='#f2f2f2';p.fillRect(3,3,250,250);
   for(let i=0;i<24;i++){p.strokeStyle='rgba(110,110,110,.045)';p.beginPath();p.moveTo(0,rnd()*256);p.bezierCurveTo(80,rnd()*256,160,rnd()*256,256,rnd()*256);p.stroke();}
  }else if(kind==='roof'){
   for(let y=0;y<256;y+=32){p.fillStyle='#b6b6b6';p.fillRect(0,y,256,3);for(let x=-32;x<256;x+=32){const xx=x+(y%64?16:0);p.fillStyle='#d0d0d0';p.fillRect(xx,y,2,32);}}
  }
  for(let i=0;i<6500;i++){const v=rnd()<.5?0:255;p.fillStyle='rgba('+v+','+v+','+v+','+(kind==='plaster'?.07:.035)+')';p.fillRect(rnd()*256,rnd()*256,1+rnd()*2,1+rnd()*2);}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;surfaceMaps.set(kind,t);return t;
 }
 function surfaceKind(a,type){
  if(style!=='house'||type!=='box')return 'plain';
  if([0xf2e5cf,0xe9dfca,0xd9c5a7].includes(a.color))return 'plaster';
  if([0xa84b32,0xbd6345].includes(a.color))return 'roof';
  if([0xd8d1bd,0xc8b7a0,0xc8c5b9].includes(a.color))return 'tile';
  if([0x648c80,0x52766b,0x87a99b,0xf3e9d7,0x7095a3,0xfff5de,0xb68b62].includes(a.color))return 'fabric';
  if([0xa97b50,0x80583b,0x8e633f,0x966b48,0x976e48,teak].includes(a.color))return 'wood';
  return 'plain';
 }
 // Batch by shape. Keep moving matrices separate from static props.
 for(const [type,all] of Object.entries(items))for(const active of [false,true])for(const surface of new Set(all.map(a=>surfaceKind(a,type)))){
  const rows=all.filter(v=>!!v.motion===active&&surfaceKind(v,type)===surface);if(!rows.length)continue;
  const geo=type==='box'?new T.BoxGeometry():type==='ball'?new T.SphereGeometry(.5,low?8:14,low?6:9):
   new T.CylinderGeometry(.5,type==='pot'?.36:.5,1,type==='pot'?14:32);
  const batch=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:surface==='tile'?.68:surface==='fabric'?.98:.89,map:surface==='plain'?null:surfaceMap(surface),bumpMap:surface==='plain'||low?null:surfaceMap(surface),bumpScale:surface==='plaster'?.018:surface==='fabric'?.009:.012}),rows.length);
  batch.receiveShadow=true;batch.castShadow=!low&&!active;root.add(batch);
  rows.forEach((a,i)=>batch.setColorAt(i,new T.Color(a.color)));
  function update(t){
   rows.forEach((a,i)=>{
    temp.position.set(a.x,a.y,a.d);temp.scale.set(a.w,a.h,a.l);temp.rotation.set(a.rx,a.ry,a.rz);
    a.motion?.(temp,t);temp.updateMatrix();batch.setMatrixAt(i,temp.matrix);
   });batch.instanceMatrix.needsUpdate=true;
  }
  if(active){batch.frustumCulled=false;batch.instanceMatrix.setUsage(T.DynamicDrawUsage);jobs.push(update)}
  else update(0);
 }
 return {root,update:t=>jobs.forEach(f=>f(t)),dispose(){
  root.removeFromParent();for(const b of root.children){b.dispose?.();b.geometry.dispose();if(![...surfaceMaps.values()].includes(b.material.map))b.material.map?.dispose();b.material.dispose()}for(const t of surfaceMaps.values())t.dispose()
 }};
}

export function livingSets(scene,project,objects,plan){
 const streets=new Set(),places=new Map(),nodes=new Map(objects.children.map(o=>[o.name,o]));
 for(const location of project.storyLocations??[]){
  const members=location.objects.map(n=>nodes.get(n)).filter(Boolean);
  // Details for rows of houses need an existing road, not just an outdoor name.
  if(members.some(n=>n.geometry?.parameters?.width===18&&n.geometry.parameters.height===.025)&&
     members.some(n=>n.geometry?.parameters?.width===2.6&&n.position.z===-3.8))streets.add(location.id);
  let wall=null;
  for(const obj of members){
   obj.updateMatrixWorld(true);
   obj.traverse(n=>{
    const p=n.geometry?.parameters;
    if(!p||p.width<6||p.height<2||!p.depth||p.depth>.65||n.geometry.type!=='BoxGeometry')return;
    const center=n.getWorldPosition(new T.Vector3());
    if(center.z>=-.5||wall&&wall.width>=p.width)return;
    wall={width:p.width,z:center.z+p.depth/2,x:center.x,parent:obj.isGroup?obj:null};
   });
  }
  if(wall?.parent){
   const anchor=wall.parent.worldToLocal(new T.Vector3(wall.x,0,wall.z));
   wall.x=anchor.x;wall.z=anchor.z;
  }
  places.set(location.id,wall);
 }
 let current,key;
 function dispose(){current?.dispose();current=null;key=null}
 return {dispose,frame(shot,t,enabled,low,day){
  const style=plan?'classroom':theme(shot,project);
  if(shot.scenery==='off'||!style||!enabled){if(current)current.root.visible=false;return}
  const wall=places.get(shot.location);
  const outside=['yard','street','village','market','warung','ricefield'].includes(style);
  const z=style==='house'?0:plan?-plan.depth/2-1:outside?(style==='yard'?-6:-3.06):wall?.z??(style==='bedroom'?-3.9:-4.9);
  const night=day==="night"||['moon','candle'].includes(shot.look||project.look)||shot.light==='off';
  const next=[style,shot.location,night,low].join(':');
  if(next!==key){
   dispose();current=build(style,z,!!plan||z<-4.7,night,low,streets.has(shot.location));
   current.root.position.x=outside?0:wall?.x??0;
   (outside?scene:wall?.parent??scene).add(current.root);
   key=next;
  }
  current.root.visible=true;current.update(t);return current.root;
 }};
}
