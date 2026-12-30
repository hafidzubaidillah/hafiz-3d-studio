import {grainRoughness} from './surfaces.js?v=5.3.72.1';
import {leafGeometry,crownGeometry} from './foliage.js?v=5.3.57';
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

const supported=new Set(['yard','street','village','warung','market']);
export function validateDressing(p){
 for(const s of p.shots)if(s.dressing!==undefined&&!['balanced','quiet','classic'].includes(s.dressing))
  throw Error('Invalid scenery dressing');
}
// Base this on the whole location, never on the number of actors in a cut.
const groundOnly=rows=>rows.every(o=>o.type==='box'&&o.size?.[1]<=.3&&Math.abs(o.position?.[1]??0)<=.2);
export function dressingFor(shot,style,rows,peak=0){
 if(!supported.has(style)||shot.scenery==='off')return 'classic';
 if(shot.dressing)return shot.dressing;
 if(shot.environment!=='custom'||style==='street'&&/^(park|garden|taman)([-_]|$)/i.test(shot.location??''))return 'classic';
 if(!groundOnly(rows))return 'classic';
 return peak>=4?'quiet':'balanced';
}

// Only the active set is allocated. All movement follows the project playhead.
function build(style,z,large,night,low,frontage,standaloneYard,dressing){
 const dressed=dressing!=='classic',busy=dressing==='balanced';
 const root=new T.Group(),items={},jobs=[],temp=new T.Object3D();
 root.userData.lamps=[];
 function practical(x,y,d){
  if(!night||root.userData.lamps.length>=3)return;
  const bulb=new T.Mesh(new T.SphereGeometry(.092,12,8),
   new T.MeshStandardMaterial({color:0xffdfae,emissive:0xffbb67,emissiveIntensity:5}));
  bulb.position.set(x,y,d);root.add(bulb);
  // Keep light outside its own bulb. Source-only mode uses the same fixture.
  const light=new T.PointLight(0xffbd73,4.2,5.7,2);
  light.position.y=-.13;light.userData.fixture=true;bulb.add(light);
  root.userData.lamps.push(light);
 }
 root.userData.dressing=dressing;root.userData.panes=[];root.position.z=z;root.name='Studio scenery';
 function part(type,color,x,y,d,w,h,l,rz=0,motion=null,rx=0,ry=0){
  const list=items[type]??=[];list.push({color,x,y,d,w,h,l,rz,rx,ry,motion});
 }
 const box=(...a)=>part('box',...a),ball=(...a)=>part('ball',...a),pot=(...a)=>part('pot',...a);
 function plant(x,y,d,s,seed){
  pot(0xba6447,x,y+.22*s,d,.51*s,.45*s,.51*s);
  pot(0xffab71,x,y+.41*s,d,.56*s,.1*s,.56*s);
  part('disc',0x503321,x,y+.46*s,d,.49*s,.016*s,.49*s);
  for(let i=0;i<11;i++){
   const a=i*2.4+seed,ring=i%3,r=s*(.035+.046*ring);
   const length=s*(.99-.18*ring+.05*sin(i+seed));
   part('leaf',[0x93bd46,0x4c9b4d,0x287654][ring],x+r*sin(a),y+.45*s,d+r*cos(a),
    s*(.20+.035*ring),length,s*(.12+.124*ring),0,
    (o,t)=>o.rotation.set(.045+.24*ring+.048*sin(1.83*t+seed+i*.43),a,.067*cos(a),'YXZ'));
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
   part('crown',i%2?0x46844e:0x619747,x,.34,front,1.24,s,.69);
   for(let j=0;j<(dressed?(busy&&i%3!==0?2:0):3);j++){
    const cx=x-.32+j*.29,cy=.39+s*.29,cz=front+.30;
    const wind=(o,t)=>o.position.x+=.028*sin(t*2.5+i*.59+j*.22);
    part("disc",0x417633,cx,cy-.09,cz-.115,.023,.30,.023,0,wind,.91);
    for(let k=0;k<5;k++){
     const a=k*PI*.4+i;
     part('petal',palette[(i+j+15)%5],cx-.052*sin(a),cy+.052*cos(a),cz,.073,.115,.054,a,wind);
    }
    part('petal',0xffce54,cx,cy,cz+.028,.077,.077,.048,0,wind);
   }
   if(i%4===0||Math.abs(i)===3&&yard){
    const height=yard?6.4:5.5,treeZ=standaloneYard?3.72:front;
    part('pot',teak,x,height*.45,treeZ,.43,height*.9,.43,PI);
    for(const side of [-1,1])part('pot',0x83482e,x+side*.43,height*.66,treeZ,.21,1.57,.21,-side*.64);
    for(let k=-1;k<=1;k++)part('crown',[0x468958,0x639f48,0x85b94f][k+1],x+k*.9,height-.7*Math.abs(k),treeZ,2.55,3.1,2.3,0,(o,t)=>{o.position.x+=.067*sin(t*1.52+i+k*.4)});
   }
  }
  if(!low){
   for(let i=0;i<(dressed?38:120);i++){
    const x=11*sin(i*78.42),d=yard?3.25+4.6*(.5+.5*cos(i*2.83)):1.34+.16*sin(i*7);
    if(yard&&Math.abs(x)<1.86)continue;
    for(const dir of [-1,1,2])part('blade',[0x74ac45,0x4b903f,0x8ead49,0x60934c][(i+dir+4)%4],
      x+.036*sin(i*7+dir),0,d+.045*cos(i*9+dir),.038+.01*cos(i),.17+.07*sin(i*2.51+dir),.055,.59*sin(i+dir*2),
      (o,t)=>o.rotation.z+=.13*sin(t*2.3+x*2));
   }
  }
  if(yard){
   // Ground the trim when a custom yard supplies only a floor.
   if(standaloneYard){
    box(0xffe5b7,0,2.88,.72,13.65,5.76,2.28);
    box(0x387674,0,.35,1.88,13.68,.7,.06);
    box(0xe3b879,0,3.09,1.91,13.73,.22,.14);
    box(0x9e402c,0,5.79,.8,14.23,.21,2.95);
    for(let j=-3;j<=3;j++)box(trim,j*2.22,2.9,1.92,.14,5.8,.14);
   }
   // Keep the central door and school bell unobstructed.
   for(const side of [-1,1]){
    box(trim,side*1.42,1.45,2.05,.18,2.89,.39);
    box(teak,side*1.42,.21,2.07,.33,.42,.5);
    for(let j=0;j<3;j++){
     const x=side*(1.11+2.22*j);
     for(const y of [1.7,4.38]){
      if(y<2&&j===0)continue;
      if(standaloneYard){
       box(trim,x,y,1.884,1.85,1.72,.044);
       box(0x48737b,x,y,1.907,1.63,1.56,.02);
       box(steel,x,y,1.929,.063,1.58,.027);
      }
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
   for(let i=0;i<(dressed?(busy?2:0):4);i++)for(const sign of [-1,1]){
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
  if(dressed){
   const dir=n%2?-1:1;
   const shade=[0x8fb7a6,0xe5b784,0xf1dbaf,0xbcced2,0xeac19c][n-10];
   box(shade,x,1.59,d,3.68,3.18,2.8);
   roof(x,3.50,d,4.16,3.42);
   for(let k=0;k<10;k++)box(shade,x,3.21+k*.076,d+1.35,3.17-k*.327,.081,.13);
   if(busy){
    box(0x62483c,x,3.42,d+1.44,.80,.31,.072);
    for(let i=-1;i<=1;i++)box(0xdca775,x,3.43+i*.089,d+1.49,.86,.034,.092,0,null,-.23);
    box(0x714e39,x-dir*.56,.15,d+1.75,.98,.023,.35);
   }
   box(0x745340,x,3.05,d+1.55,3.88,.15,.39);
   box(0xad9d84,x,.068,d+1.64,3.74,.136,.7);
   box(0x513e35,x-dir*.56,1.29,d+1.44,1.12,2.38,.1);
   box(n%2?0x397774:0x995f3e,x-dir*.56,1.27,d+1.51,.95,2.24,.068);
   for(let i=0;i<3;i++)box(0x654535,x-dir*.56,.55+i*.65,d+1.55,.74,.042,.02);
   ball(0xe7b765,x-dir*.22,1.18,d+1.6,.085,.085,.09);
   const wx=x+dir*.91;
   box(0xf8eedb,wx,1.72,d+1.46,1.22,1.36,.11);
   box(night?0xe5b974:0x497674,wx,1.72,d+1.53,1.04,1.18,.06);
   box(trim,wx,1.72,d+1.58,.053,1.21,.044);
   box(trim,wx,1.96,d+1.58,1.09,.05,.036);
   box(0x866042,wx,1.01,d+1.61,1.36,.085,.41);
   label(x-dir*1.42,2.06,d+1.47,.465,.26,String(n));
   if(n%2===0||busy)plant(x+dir*1.28,.138,d+1.69,n%2?.72:1.02,n);
   if(busy&&n%2===0){
    // Sheltered porch lamp and a short run of painted timber beside the door.
    box(steel,x-dir*.56,2.78,d+1.53,.22,.12,.29);
    if(night&&root.userData.lamps.length<3)practical(x-dir*.56,2.67,d+1.61);
    else ball(0xffda98,x-dir*.56,2.67,d+1.61,.17,.19,.17);
    const fence=x-dir*1.63;
    for(let j=0;j<4;j++)box(0x8b583e,fence+dir*j*.142,.51,d+1.9,.105,.75,.067);
    for(const y of [.33,.69])box(0x76412d,fence+dir*.21,y,d+1.85,.61,.061,.051);
   }
   if(busy&&n%2){
    box(steel,wx,2.5,d+1.8,1.56,.024,.024);
    for(const sign of [-1,1])box(steel,wx+sign*.77,2.5,d+1.61,.025,.025,.4);
    for(let i=0;i<2;i++){
     const px=wx-.27+i*.55;
     box(i?0xe9ae78:0xebe7d1,px,2.15,d+1.82,.45,.68,.038,0,(o,t)=>{
      const a=.07+.097*sin(t*2.23+i+n);o.rotation.x=-a;o.position.z+=.34*sin(a);o.position.y+=.34*(1-cos(a));
     });
     for(const side of [-1,1])box(teak,px+side*.17,2.5,d+1.84,.043,.129,.046);
    }
   }
   return;
  }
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
 function shop(x,index,title,sub){
  const market=style==='market',accent=[0x467768,0xb35839,0x407587][index];
  const grocery=market?index===2:index!==2;
  box(0xe9ce9e,x,1.86,-1.01,4.04,3.72,.2);
  box(0x664536,x,1.66,-.87,3.7,3.32,.09);
  box(0xc5ac8b,x,-.055,.34,4.12,.104,2.89);
  for(const side of [-1,1]){
   box(0x936242,x+side*1.91,1.83,.29,.147,3.66,2.46);
   box(0x865b40,x+side*1.82,1.75,1.59,.116,3.5,.116);
  }
  if(night){
   part('disc',steel,x,3.33,1.93,.038,.16,.038);
   part('disc',steel,x,3.24,1.93,.27,.082,.27);
   practical(x,3.14,1.93);
  }
  box(0x855238,x,3.58,.09,4.12,.143,2.53);
  for(let i=0;i<10;i++){
   box(i%2?0xf4e1b6:accent,x-1.854+i*.412,3.54,1.47,.415,.13,1.47,0,null,.16);
   box(i%2?0xf4e1b6:accent,x-1.854+i*.412,3.33,2.17,.412,.19,.059);
  }
  label(x,3.995,1.27,3.59,.756,title,sub,['#346859','#934b31','#315968'][index]);
  box(0x9b6945,x,.537,1.365,3.49,1.07,.77);
  box(accent,x,.6,1.755,3.37,.8,.04);
  if(busy){
   for(const sign of [-1,1])box(0xd1ab7e,x+sign*1.63,.59,1.79,.067,.83,.035);
  }
  box(0x70462f,x,1.11,1.36,3.67,.119,.89);
  for(let i=-1;i<=1;i++)box(0xb48a59,x+i*1.09,.58,1.79,.043,.84,.03);
  for(let j=0;j<2;j++){
   if(j===0)box(teak,x,1.23,-.55,3.62,.084,.46);
   else for(const side of [-1,1])box(teak,x+side*1.54,1.97,-.55,.54,.084,.46);
   for(let i=0;i<(busy?8:4);i++){
    const px=x-1.42+i*(busy?.403:.397),h=.34+.15*sin(i*2+index);
    if(j===1&&Math.abs(px-x)<1.39)continue;
    box([0xc6915a,0xd6c398,0x759883,0xab6548][(i+j+index)%4],px,1.27+j*.74+h/2,-.56,.35,h,.28);
   }
  }
  for(const side of [-1,1]){
   const px=x+side*1.17;
   if(market&&index!==2){
    box(0xbc8852,px,1.24,1.4,.85,.14,.56);
    for(let j=0;j<6;j++){
     const a=px+(j%3-1)*.245,b=1.28+Math.floor(j/3)*.224;
     ball(index?(side===1?0xf6af32:0xde6345):0x65934a,a,1.43,b,.247,.253,.228);
     if(busy)part('leaf',0x327344,a,1.53,b,.076,.105,.139,0,null,.6,j);
    }
   }else{
    for(let i=0;i<3;i++){
     const h=.32+i*.075;
     part('disc',grocery?[0xe5c677,0xb47d4b,0xf2daaa][i]:0xe8ccb0,px+.27*(i-1),1.17+h/2,1.45,.247,h,.247);
     part('disc',accent,px+.27*(i-1),1.17+h,1.45,.255,.065,.255);
     if(busy){
      part('disc',0xffe4af,px+.27*(i-1),1.17+h*.5,1.45,.251,.13,.251);
      box(accent,px+.27*(i-1),1.17+h*.5,1.58,.101,.045,.009);
     }
    }
   }
  }
  if(busy&&grocery){
   box(steel,x-1.28,3.4,1.81,.98,.04,.051);
   for(let i=0;i<4;i++)for(let j=0;j<2+(i%2);j++){
    const px=x-1.645+i*.193;
    const move=(o,t)=>{const a=.065*sin(2*t+i);o.rotation.x=-a;o.position.z+=(j+.5)*.246*sin(a)};
    box([0xd99437,0x5e9257,0xab4334,0xe6cfa4][i],px,3.26-j*.246,1.835,.178,.247,.038,0,move);
    box(trim,px,3.26-j*.246,1.86,.144,.05,.016,0,move);
   }
  }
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
  const wall=0xf2e5cf,wood=0x976e48;
  // Two floors with a central circulation corridor and door openings.
  function roomWall(x,y,z,w,l){box(wall,x,y+1.55,z,w,3.1,l);}
  function doorWall(x,y,z,w){const gap=1.15,side=(w-gap)/2;for(const sign of [-1,1])roomWall(x+sign*(gap+side)/2,y,z,side,.15);box(wall,x,y+2.75,z,gap,.7,.15);for(const sign of [-1,1])box(wood,x+sign*.59,y+1.15,z,.10,2.3,.22);box(wood,x,y+2.3,z,1.28,.10,.22);}
  function bed(x,y,z,color){box(wood,x,y+.32,z,1.7,.64,2.45);box(0xf3e9d7,x,y+.73,z,1.65,.23,2.4);box(color,x,y+.88,z+.35,1.65,.12,1.55);ball(0xfff5de,x,y+.94,z-.85,1.15,.23,.48);box(wood,x,y+.8,z-1.25,1.8,1.6,.14);}
  function table(x,y,z,w,l){box(wood,x,y+.84,z,w,.13,l);for(const a of [-1,1])for(const b of [-1,1])box(wood,x+a*(w/2-.12),y+.4,z+b*(l/2-.12),.12,.8,.12);}
  function bath(x,y,z){box(0xc8c5b9,x,y+.08,z,3.6,.12,3.2);pot(0xf8f5eb,x-.9,y+.32,z-.7,.55,.62,.58);ball(0xf8f5eb,x-.9,y+.66,z-.7,.62,.15,.72);box(0xf8f5eb,x-.9,y+.85,z-1.02,.56,.65,.24);box(0xf8f5eb,x+.9,y+.85,z-.9,.65,.2,.48);box(0xc4c9ca,x+.9,y+1.08,z-1.02,.05,.3,.05);box(0x91b7c0,x+1.5,y+1.55,z+.65,.05,2.4,1.3);}
  for(const y of [0,3.35]){
   if(y===0)box(0xd8d1bd,0,y-.09,-.5,12,.18,9);else{box(0xd8d1bd,-.95,y-.09,-.5,10.1,.18,9);box(0xd8d1bd,5.05,y-.09,-3.1,1.9,.18,3.8);}
   for(let x=-6;x<=(y?4.1:6);x+=.65)box(0xb5b1a6,x,y+.012,-.5,.012,.012,9);
   for(let d=-5;d<=4;d+=.65)box(0xb5b1a6,y?-.95:0,y+.013,d,y?10.1:12,.012,.012);
   roomWall(0,y,-5,12,.18);
   for(const x of [-6,6])roomWall(x,y,-.5,.18,9);
   // Rear rooms and front rooms open onto a central hall.
   for(const x of [-3.5,3.5])doorWall(x,y,-1.4,5);
   roomWall(0,y,-3.2,.16,3.6);
   roomWall(-1.15,y,1.3,.16,5.4);
   doorWall(-3.6,y,1.4,4.8);
   for(const x of [-3.5,3.5])window(x,y+2.1,-4.85,1.65,1.2);
  }
  // Ground floor: living room, dining room, kitchen, bathroom.
  box(0x648c80,-4,.43,2.8,2.9,.6,.95);box(0x648c80,-4,1,3.25,2.9,.85,.25);
  for(const x of [-5.35,-2.65])box(0x52766b,x,.7,2.8,.28,.65,.95);
  table(-4,0,1.85,1.4,.65);box(0xb68b62,-4,.025,2.3,3.4,.035,2.7);
  box(wood,-4,.39,.5,2.4,.78,.45);box(0x292e33,-4,1.27,.5,1.8,1,.12);
  table(-3.5,0,-.35,2.1,.95);
  for(const x of [-4.2,-2.8])for(const z of [-.98,.28]){box(wood,x,.45,z,.48,.1,.45);box(wood,x,.72,z+(z<0?-.2:.2),.48,.55,.08);}
  box(wood,-3.5,.55,-4.25,3.6,1.1,.85);box(0xc8c5b9,-3.5,1.13,-4.25,3.7,.12,.92);
  box(0x303238,-4.4,1.23,-4.25,.75,.12,.55);pot(0xb8bcb9,-4.4,1.48,-4.25,.36,.32,.36);
  box(0xdddcd4,-1.5,1.1,-3.9,.85,2.2,.8);pot(0xf4eee2,-2.5,1.38,-4.25,.48,.39,.48);
  bath(3.5,0,-3.25);
  // Upper floor: three bedrooms and bathroom.
  bed(-3.6,3.35,-3.4,0x7095a3);table(-4.8,3.35,-2.1,1.2,.55);
  bed(-3.6,3.35,2.5,0x7095a3);table(-5.0,3.35,.6,1.25,.55);
  bed(3.5,3.35,2.3,0xe3a0a7);table(4.8,3.35,.5,1.1,.55);
  bath(3.5,3.35,-3.25);
  // Stair flight and balcony. Separate upper slab opening is reserved at right.
  for(let i=0;i<17;i++)box(wood,4.85,(i+1)*3.35/34,3.7-i*.27,1.25,(i+1)*3.35/17,.28);
  box(0xc8b7a0,0,.07,4.7,12,.14,1.4);
  box(0xc8b7a0,0,3.28,4.7,12,.14,1.4);
  for(let i=-11;i<=11;i++)box(0x80583b,i*.5,3.85,5.3,.065,1,.065);
  box(0x80583b,0,4.36,5.3,12,.09,.09);
  for(const x of [-5.5,5.5])plant(x,0,4.7,1.1,x);
  label(-3.5,2.75,-4.83,1.5,.42,'DAPUR');
  label(-3.5,6.10,-4.83,2,.42,'KAMAR ORANG TUA');
  label(-4,6.10,1.50,1.5,.42,'KAMAR HAFIZ');
  roof(0,7.1,-2.4,12.6,5.4);
 }
 if(dressed){
  // Keep detail inside the frontage. Leave a clear strip for performance.
  const shops=style==='warung'||style==='market',lane=style==='village';
  if(lane||shops){
   for(let i=-5;i<=5;i++){
    const x=i*3.55,h=3.45+.85*sin(i*11.4);
    box(night?0x293545:i%2?0x91afa8:0xa9bbb2,x,h/2,-6.3,3.5,h,2.4);
    if(i%2===0)for(let j=-1;j<=1;j++)part('crown',[0x315f4d,0x558351,0x83a954][j+1],x+j*.97,h+1.2-.62*Math.abs(j),-4.6,3.5,3.2,3.4);
   }
   for(const x of [-6.98,6.98]){
    box(0x59594f,x,2.84,-.45,.16,5.68,.16);
    box(0x514a3f,x,5.38,-.45,.74,.105,.115);
   }
   for(let i=-7;i<7;i++){
    const y=k=>5.36-.53*(1-k*k/49);
    box(0x414343,i+.5,(y(i)+y(i+1))/2,-.46,1.02,.031,.031,Math.atan(y(i+1)-y(i)));
   }
   // Road surface finishes at foot level. Curbs sit behind the action.
   box(shops?0xbda98b:0x888782,0,-.046,4.85,36,.09,6.2);
   if(lane)box(0x998c74,0,-.064,.31,36,.08,3.14);
   for(let i=-16;i<=16;i++){
    box(i%3?0xc3b597:0xb9ab90,i,.022,1.94,.988,.054,.32);
    if(lane&&i%5===2)for(let j=-2;j<=2;j++)box(0x584f45,i+j*.105,.051,1.94,.056,.01,.23);
   }
  }
  if(style==='street'&&!frontage){
   for(let i=-2;i<=2;i++){
    const h=3.45+.54*cos(i*9),x=i*4.2;
    box([0xe7c091,0x87afa7,0xe3d4bc][(i+2)%3],x,h/2,-2.3,4.05,h,2.5);
    box(trim,x,h-.12,-1,4.2,.18,.31);
    for(const dx of [-1.14,1.14]){
     box(steel,x+dx,1.92,-1,.99,1.38,.12);
     box(0x76a5ad,x+dx,1.92,-.926,.83,1.22,.04);
     box(trim,x+dx,1.92,-.889,.05,1.25,.05);
    }
    box(teak,x,1.14,-.97,.84,2.28,.14);
    if(busy)box(i%2?0x36837c:0xbc6844,x,2.82,-.62,3.78,.13,.8,0,null,.17);
   }
  }
  if(style==='yard'&&standaloneYard){
   // A notice board on an existing panel beside the entrance.
   box(0x754f3c,2.04,1.71,1.98,.84,1.19,.12);
   box(0x31695e,2.04,1.71,2.051,.73,1.08,.04);
   for(let j=0;j<(busy?3:1);j++){
    const x=1.91+j*.135,y=1.91-.23*j;
    box([0xffedad,0xf8fcfd,0xbddeee][j],x,y,2.08+j*.014,.31,.38,.012,.1-j*.08);
    for(let k=0;k<3;k++)box(0x849799,x,y+.048-.047*k,2.089+j*.014,.22,.017,.007);
   }
  }
 }
 if(style==='village'){
  if(!dressed)box(0x8e9290,0,.015,4.2,34,.07,4.8);
  for(let i=-2;i<=2;i++)house(i*4.7,-.2,12+i);
  const signX=dressed?-7.05:-6,signZ=dressed?1.96:2.3;
  label(signX,1.4,signZ,dressed?1.47:2.5,dressed?.53:.8,'RT 03 / RW 02','Selamat datang');
  box(0x74543b,signX,.65,signZ,.12,1.3,.12);
 }
 if(style==='market'||style==='warung'){
  if(!dressed)box(0xb9ad98,0,.015,3.6,32,.07,5);
  const names=style==='market'?[['SAYUR SEGAR','Bayam • Kangkung'],['BUAH LOKAL','Jeruk • Pisang'],['SEMBAKO','Beras • Telur']]:[['WARUNG BU SARI','Buka 07.00 - 20.00'],['TOKO KELONTONG','Sembako dan jajanan'],['WARUNG MAKAN','Nasi • Teh • Gorengan']];
  names.forEach(([title,sub],i)=>{const x=(i-1)*4.2;if(dressed){shop(x,i,title,sub);return}stall(x,-.2,title,sub);label(x,.57,1.67,2.7,.42,style==='market'?'Mulai Rp 5.000':'Harga mulai Rp 2.000','','#925336');});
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
 // Procedural surface maps, multiplied by the original object color.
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
   for(let y=0;y<256;y+=32){p.fillStyle='#b6b6b6';p.fillRect(0,y,256,3);for(let x=-32;x<256;x+=32){const xx=x+(y%64?16:0);const shade=181+Math.floor(74*rnd());
    p.fillStyle='rgb('+shade+','+shade+','+shade+')';p.fillRect(xx+1,y+3,30,29);
    p.fillStyle='rgba(50,30,10,.22)';p.fillRect(xx,y,2,32);}}
  }
  for(let i=0;i<6500;i++){const v=rnd()<.5?0:255;p.fillStyle='rgba('+v+','+v+','+v+','+(kind==='plaster'?.07:.035)+')';p.fillRect(rnd()*256,rnd()*256,1+rnd()*2,1+rnd()*2);}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;surfaceMaps.set(kind,t);return t;
 }
 function surfaceKind(a,type){
  if(dressed&&type==='box'){
   if([teak,0x936242,0x855238,0x70462f,0x9b6945,0x995f3e].includes(a.color))return 'wood';
   if([0x888782,0xbda98b,0xeadaba,0xf1dbaf,0xe9ce9e,0xbcced2,0xe5b784].includes(a.color))return 'plaster';
   if([0xe9ae78,0xebe7d1,0xf4e1b6].includes(a.color))return 'fabric';
   if([0xa84b32,0xbd6345].includes(a.color))return 'roof';
  }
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
  const geo=type==='leaf'||type==='blade'?leafGeometry(low||type==='blade'):
   type==='crown'?crownGeometry(low):type==='petal'?new T.SphereGeometry(.5,6,4):type==='box'?new T.BoxGeometry():type==='ball'?new T.SphereGeometry(.5,low?8:14,low?6:9):
   new T.CylinderGeometry(.5,type==='pot'?.36:.5,1,type==='pot'?14:32);
  const batch=new T.InstancedMesh(geo,new T.MeshStandardMaterial({vertexColors:!!geo.attributes.color,roughness:surface==='tile'?.68:surface==='fabric'?.98:.89,map:surface==='plain'?null:surfaceMap(surface),bumpMap:surface==='plain'||low?null:surfaceMap(surface),bumpScale:surface==='plaster'?.018:surface==='fabric'?.009:.012}),rows.length);
  if(!low&&surface!=='plain')batch.material.roughnessMap=grainRoughness();
  batch.receiveShadow=true;batch.castShadow=!low&&(!active||type==='leaf'||type==='crown');root.add(batch);
  rows.forEach((a,i)=>batch.setColorAt(i,new T.Color(a.color).multiplyScalar(surface==='plain'?1:1+.068*sin(a.x*22+a.d*8+a.y*14))));
  function update(t){
   rows.forEach((a,i)=>{
    temp.position.set(a.x,a.y,a.d);temp.scale.set(a.w,a.h,a.l);temp.rotation.set(a.rx,a.ry,a.rz,'XYZ');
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
 const peaks=new Map();
 for(const s of project.shots??[]){
  const count=(s.hideCharacter?0:1)+Object.values(s.cast??{}).filter(a=>a.visible!==false).length;
  peaks.set(s.location,Math.max(peaks.get(s.location)??0,count));
 }
 const byId=new Map((project.objects??[]).map(o=>[o.id,o]));
 const layouts=new Map((project.storyLocations??[]).map(l=>[l.id,l.objects.map(id=>byId.get(id)).filter(Boolean)]));
 let current,key;
 function dispose(){current?.dispose();current=null;key=null}
 return {dispose,frame(shot,t,enabled,low,day){
  const style=plan?'classroom':theme(shot,project);
  if(shot.scenery==='off'||!style||!enabled){if(current)current.root.visible=false;return}
  const wall=places.get(shot.location);
  const outside=['yard','street','village','market','warung','ricefield'].includes(style);
  const z=style==='house'?0:plan?-plan.depth/2-1:outside?(style==='yard'?-6:-3.06):wall?.z??(style==='bedroom'?-3.9:-4.9);
  const night=day==="night"||['moon','candle'].includes(shot.look||project.look)||shot.light==='off';
  const rows=layouts.get(shot.location)??project.objects??[];
  const dressing=dressingFor(shot,style,rows,peaks.get(shot.location));
  const next=[style,shot.location,night,low,dressing].join(':');
  if(next!==key){
   dispose();current=build(style,z,!!plan||z<-4.7,night,low,streets.has(shot.location),
    style==='yard'&&shot.environment==='custom'&&(!shot.location||dressing!=='classic')&&groundOnly(rows),dressing);
   current.root.position.x=outside?0:wall?.x??0;
   (outside?scene:wall?.parent??scene).add(current.root);
   key=next;
  }
  current.root.visible=true;current.update(t);return current.root;
 }};
}
