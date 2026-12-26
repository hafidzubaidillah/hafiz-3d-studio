import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {identity} from './registry.js?v=5.3.46';
// A curved cuboid made by projecting a subdivided box onto an inset box plus radius.
function rounded(w,h,d,r){
 r=Math.min(r,w*.49,h*.49,d*.49);
 const g=new T.BoxGeometry(w,h,d,8,8,8),v=g.attributes.position,n=g.attributes.normal;
 const hi=new T.Vector3(w/2-r,h/2-r,d/2-r),lo=hi.clone().negate(),p=new T.Vector3(),a=p.clone();
 for(let i=0;i<v.count;i++){
   p.fromBufferAttribute(v,i);a.copy(p).clamp(lo,hi);p.sub(a).normalize();n.setXYZ(i,p.x,p.y,p.z);
   a.addScaledVector(p,r);v.setXYZ(i,a.x,a.y,a.z);
 }
 return g;
}
export function universeCharacter(code,outfit='default'){
 const c=identity(code),root=new T.Group(),ink='#201d2b',white='#fff7e6',gold='#ffbe43',navy='#22324c';
 root.scale.setScalar(c.height);root.userData.identity=code;
 const fabric=({school:'#faf5e9',sleep:'#789bce',sport:'#294570'})[outfit]??c.shirt;
 const accent=c.accent,skin=c.skin,hair=c.hair,kind=c.detail;
 function joint(parent,x,y,z){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
 function mesh(p,g,col,x,y,z){const m=new T.Mesh(g,new T.MeshStandardMaterial({color:col,roughness:.68}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
 function box(p,col,x,y,z,w,h,d,r=.03){return mesh(p,rounded(w,h,d,r),col,x,y,z)}
 function oval(p,col,x,y,z,w,h,d,angle=0){const m=mesh(p,new T.SphereGeometry(1,18,14),col,x,y,z);m.scale.set(w,h,d);m.rotation.z=angle;return m}
 function ring(p,col,x,y,z,r,width){return mesh(p,new T.TorusGeometry(r,width,8,28),col,x,y,z)}
 const head=joint(root,0,2.23,0),mouth=oval(head,'#612f31',0,-.192,.507,.096,.022,.018);
 const smile=mesh(head,new T.TubeGeometry(new T.QuadraticBezierCurve3(
   new T.Vector3(-.099,-.161,.507),new T.Vector3(0,-.26,.53),new T.Vector3(.099,-.161,.507)),12,.013,7,false),'#57272b',0,0,0);
 smile.visible=false;
 const joints={root,head,mouth},eyes=[],brows=[],pupils=[];
 const darkPants=outfit==='sleep'?'#566e97':kind==='bows'?'#9b5372':'#25334a';
 box(root,fabric,0,1.313,0,.81,.835,.54,.15);
 box(root,kind==='hero'?navy:fabric,0,.956,0,.805,.122,.538,.05);
 box(root,skin,0,1.74,0,.35,.23,.33,.07);
 box(head,skin,0,0,0,1.29,1.13,1.0,.34);
 for(const s of [-1,1]){
   const side=s<0?'left':'right',arm=joint(root,s*.51,1.617,0),elbow=joint(arm,0,-.315,0),hand=joint(elbow,0,-.31,0),leg=joint(root,s*.207,.925,0),knee=joint(leg,0,-.403,0);
   Object.assign(joints,{[side+'Arm']:arm,[side+'Elbow']:elbow,[side+'Hand']:hand,[side+'Leg']:leg,[side+'Knee']:knee});
   box(arm,fabric,0,-.126,0,.297,.414,.40,.13);
   box(elbow,fabric,0,-.095,0,.272,.345,.35,.105);
   box(elbow,accent,0,-.19,0,.278,.063,.362,.03);
   box(hand,skin,0,-.011,.01,.25,.253,.309,.111);
   box(leg,darkPants,0,-.178,0,.37,.499,.444,.108);
   box(knee,darkPants,0,-.14,0,.354,.403,.406,.096);
   box(knee,kind==='hero'?white:navy,0,-.381,.055,.391,.215,.58,.087);
   box(knee,white,0,-.468,.062,.401,.089,.588,.034);
   box(knee,accent,0,-.343,.329,.23,.04,.024,.01);
   if(c.cut!=='hijab')oval(head,skin,s*.625,-.062,0,.086,.132,.081);
   const eye=joint(head,s*.237,-.035,.501);eyes.push(eye);
   const pupil=joint(eye,0,0,0);pupils.push(pupil);
   oval(pupil,ink,0,0,0,.057,.087,.023);oval(pupil,'#fffaf4',-.015,.031,.023,.016,.017,.007);
   brows.push(oval(head,hair,s*.236,.103,.502,.084,.018,.016,s*.075));
   oval(head,'#d9826c',s*.359,-.134,.483,.069,.023,.01);
 }
 if(c.cut==='hijab'){
   box(head,hair,0,.029,-.105,1.49,1.32,1.108,.39);
   for(const s of [-1,1])oval(head,hair,s*.578,-.12,.195,.141,.525,.205,s*.09);
   oval(head,hair,0,.411,.277,.64,.201,.226);
   oval(root,hair,0,1.684,.019,.55,.23,.376);
   oval(root,hair,-.11,1.53,.237,.338,.107,.121,.32);
   oval(root,gold,.245,1.596,.331,.053,.052,.026);
 }else{
   box(head,hair,0,.34,-.04,1.356,.565,1.09,.256);
   for(const s of [-1,1])box(head,hair,s*.601,.164,-.044,.148,.476,.787,.07);
   if(c.cut==='sweep'){
     for(let i=0;i<5;i++)oval(head,i===3?'#2a3548':hair,-.425+i*.196,.342+.044*i,.402,.272,.14,.173,.55);
     oval(head,hair,.467,.325,.353,.16,.204,.176,.54);
   }else if(c.cut==='curl'){
     for(let i=0;i<7;i++)oval(head,hair,-.552+.184*i,.345+.053*(i%2),.403,.158,.165,.166);
     for(let i=0;i<5;i++)oval(head,hair,-.42+.21*i,.547,.164,.199,.169,.256);
   }else if(c.cut==='part'||c.cut==='bob'||c.cut==='twins'||c.cut==='bun'){
     for(const s of [-1,1]){
       oval(head,hair,s*.322,.324,.416,.367,.146,.145,-s*.41);
       if(c.cut==='twins'){oval(head,hair,s*.714,-.034,-.13,.239,.358,.248,s*.26);oval(head,gold,s*.643,.184,.109,.095,.09,.096)}
       if(c.cut==='bob')box(head,hair,s*.581,-.147,-.133,.234,.852,.815,.112);
     }
     if(c.cut==='bun')oval(head,hair,0,.672,-.22,.304,.253,.293);
   }else if(c.cut==='spike'){
     for(let i=0;i<6;i++)oval(head,hair,-.46+.185*i,.48,.265,.135,.275,.19,-.36);
   }else{
     oval(head,hair,-.18,.371,.395,.448,.14,.149,.19);
   }
 }
 const jacket=outfit==='default';
 if(kind==='hero'||kind==='round'){
   if(jacket){
     oval(root,fabric,0,1.595,-.232,.485,.279,.275);
     box(root,kind==='hero'?'#2a4060':'#bd4d23',0,1.11,.273,.535,.202,.047,.023);
     for(const s of [-1,1])box(root,white,s*.082,1.50,.288,.026,.218,.027,.012).rotation.z=s*.12;
   }
 }
 if(kind==='hero'){
   for(const s of [-1,1])box(root,accent,.228+s*.047,1.405,.284,.027,.154,.025,.01);
   box(root,white,.228,1.405,.288,.102,.028,.025,.011);
   box(joints.leftElbow,ink,0,-.207,0,.292,.115,.376,.047);
   box(joints.leftElbow,accent,0,-.207,.191,.145,.099,.031,.013);
 }
 if(kind==='round'||kind==='square'){
   for(const s of [-1,1]){
     const x=s*.24;
     if(kind==='round')ring(head,ink,x,-.035,.541,.166,.019);
     else for(const f of [-1,1]){
       box(head,ink,x,-.035+f*.122,.539,.369,.024,.028,.009);
       box(head,ink,x+f*.173,-.035,.539,.024,.258,.028,.009);
     }
   }
   box(head,ink,0,-.02,.54,.152,.028,.027,.01);
 }
 if(kind==='phones'){
   ring(head,navy,0,.002,-.035,.72,.05);
   for(const s of [-1,1]){
     box(head,navy,.714*s,-.065,0,.202,.438,.455,.1);
     box(head,accent,.789*s,-.065,.01,.079,.294,.299,.039);
   }
 }
 if(kind==='guard'){
   box(head,navy,0,.44,-.019,1.394,.395,1.119,.17);
   box(head,navy,0,.291,.52,1.24,.078,.48,.036);
   oval(head,gold,0,.457,.544,.083,.091,.021);
 }
 if(kind==='bomber'&&jacket){
   box(root,'#f3ead5',0,1.304,.267,.214,.731,.03,.012);
   for(const s of [-1,1])box(root,accent,s*.149,1.375,.292,.028,.584,.024,.011);
 }
 if(kind==='star'||kind==='bows'){
   for(let i=0;i<3;i++)box(head,gold,-.443,.27,.55,.046,.191,.034,.016).rotation.z=i*Math.PI/3;
 }
 if(kind==='apron'&&jacket){
   box(root,accent,0,1.195,.277,.612,.57,.051,.025);
   for(const s of [-1,1])box(root,accent,.216*s,1.537,.274,.078,.254,.039,.019);
 }
 if(kind==='sport'||outfit==='sport'){
   for(let i=0;i<2;i++)box(root,accent,0,1.274+i*.084,.273,.71,.038,.023,.011);
 }
 if(outfit==='school'){box(root,'#b33542',0,1.42,.285,.102,.43,.031,.013)}
 if(outfit==='sleep')for(let i=0;i<3;i++)oval(root,white,0,1.15+i*.178,.273,.027,.027,.017);
 function face(expr='neutral',level=0,t=0){
   pupils.forEach(p=>p.position.set(.009*Math.sin(t*1.7),.004*Math.sin(t*2.3),0));
   const happy=expr==='happy',shock=expr==='surprised',sad=expr==='sad'||expr==='worried';
   eyes.forEach((e,i)=>{e.scale.y=(((t+code.charCodeAt(0)*.13+Number(code.slice(-3))*.37)%4.3<.12?.14:1))*(happy?.77:shock?1.17:1);brows[i].rotation.z=(i?1:-1)*(sad?-.34:kind==='hero'?.2:.08);brows[i].position.y=shock?.156:.103});
   smile.visible=happy&&level===0;
   mouth.visible=!smile.visible;
   mouth.scale.x=shock?.061:happy?.127:.091;mouth.scale.y=.021+(shock?.049:happy?.019:0)+.071*level;
 }
 function pose(t,motion,expr,level=0){
   const phase=t*6.4, walk=motion==='walk', talk=motion==='talk', wave=motion==='wave';
   const breath=Math.sin(t*2.1), sway=Math.sin(t*1.3);
   root.position.y=walk?.035*(1-Math.cos(phase*2)):.009*breath;
   head.rotation.set(.025*breath+(talk?.045*Math.sin(t*4.1):0),.065*sway,.025*Math.sin(t*1.7));
   for(const s of [-1,1]){
     const k=s<0?'left':'right',p=phase+(s<0?Math.PI:0),w=Math.sin(p);
     joints[k+'Leg'].rotation.set(walk?.43*w:0,0,0);
     joints[k+'Knee'].rotation.set(walk?.58*Math.max(0,-w):0,0,0);
     joints[k+'Arm'].rotation.set(walk?-.36*w:talk?-.16-.13*Math.sin(t*3.2+s):.025*breath,0,s*(.09+.025*sway));
     joints[k+'Elbow'].rotation.x=walk?-.18-.13*Math.max(0,w):talk?-.32-.18*Math.sin(t*2.7+s):-.045;
   }
   if(wave){joints.rightArm.rotation.z=1.65+.16*Math.sin(t*4);joints.rightElbow.rotation.x=-.45+.15*Math.sin(t*6);joints.rightHand.rotation.z=.22*Math.sin(t*7);}
   face(expr,talk?level:0,t);
 }
 function speak(value){if(value>0){smile.visible=false;mouth.visible=true;mouth.scale.y=.025+.09*value}}
 function gaze(yaw,pitch){pupils.forEach(p=>p.position.set(.025*Math.max(-1,Math.min(1,yaw)), -.018*Math.max(-1,Math.min(1,pitch)),0));}
 return {root,joints,pose,face,speak,gaze};
}
