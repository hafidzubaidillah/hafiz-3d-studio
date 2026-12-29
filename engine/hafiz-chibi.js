import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const V=(...v)=>new T.Vector3(...v), pi=Math.PI, sin=Math.sin, cos=Math.cos;
const clamp=x=>Math.max(0,Math.min(1,x));
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent?.add(g);return g;
}
// Sweep a tapered elliptical section along a cubic curve, transporting its frame.
function lock(points,w,d,normal){
 const curve=new T.CubicBezierCurve3(...points.map(a=>V(...a))),verts=[],indices=[];
 let axis=V(...normal);const n=20,m=14;
 for(let i=0;i<=n;i++){
  const t=i/n,center=curve.getPoint(t),tan=curve.getTangent(t);
  let side=axis.clone().cross(tan).normalize();
  axis=tan.clone().cross(side).normalize();
  const r=.004+Math.pow(sin(pi*(.14+.86*t)),.78)*(1-.32*t);
  for(let j=0;j<m;j++){
   const a=2*pi*j/m,point=center.clone().addScaledVector(side,w*r*cos(a)).addScaledVector(axis,d*r*sin(a)*(1+.055*cos(5*a)));
   verts.push(...point.toArray());
   const k=i*m+j,l=i*m+(j+1)%m;
   if(i<n)indices.push(k,l,k+m,l,l+m,k+m);
  }
 }
 for(let i=1;i<m-1;i++)indices.push(0,i+1,i);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();return geo;
}
export function hafizChibi(outfit='default',c=null,w=null,requested=[]){
 // Joint nodes stay addressable by the original project track names.
 const bones=[],garments=[],wearables=new Map();
 // Record only nodes added by the enclosed builder. Bones and face never enter a slot.
 function capture(slot,parents,build,base=false){
  const starts=parents.map(p=>p.children.length);
  build();
  const nodes=parents.flatMap((p,i)=>p.children.slice(starts[i])).filter(o=>!o.userData.wearSlot);
  for(const node of nodes)node.userData.wearSlot=slot;
  if(!nodes.length)return;
  if(!wearables.has(slot))wearables.set(slot,{parts:[],base:[]});
  wearables.get(slot)[base?'base':'parts'].push(...nodes);
 }
 const wants=slot=>requested.includes('all')||requested.includes(slot);
 // Costume pattern belongs to these adult identities only. NPCs keep the full vest.
 const sportCut=['MAMA_002','BU_RATNA_008','BU_SARI_010'].includes(c?.id);
 function bone(parent,name,x=0,y=0,z=0){
  const b=new T.Bone();b.name=name;b.position.set(x,y,z);parent.add(b);bones.push(b);return b;
 }
 const root=group(),hips=bone(root,'pelvis'),body=bone(hips,'spine'),head=bone(body,'head',0,2.19,0),joints={root,head,spine:body,pelvis:hips};
 const phaseShift=c?Number(c.id.slice(-3))*.357:0;
 if(c)root.scale.setScalar(c.height);
 root.userData.identity=c?.id||'HAFIZ_001';root.name=root.userData.identity;root.userData.design='chibi-c';
 const skin=c?.skin||'#eea16c',navy=w?.top||({school:'#f7f2e6',sleep:'#7796d0',sport:'#235386'})[outfit]||c?.shirt||'#202c56',
 trim=w?.trim||({school:'#d9dfee',sleep:'#536eaa',sport:'#193a62'})[outfit]||c?.accent||'#171f41',
 pants=w?.pants||(outfit==='sleep'?'#435783':'#38323e'),mint=w?.trim||c?.accent||'#37dfde',cream='#fffbeb',ink='#25151d';
 const palette=new Map(),ball=new T.SphereGeometry(1,24,18);
 function mesh(parent,geo,color,x=0,y=0,z=0){
  if(!palette.has(color))palette.set(color,new T.MeshStandardMaterial({color,roughness:.72}));
  const o=new T.Mesh(geo,palette.get(color));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;
  if(color===skin){o.material.emissive.set('#662d18');o.material.emissiveIntensity=.23;}
  parent.add(o);return o;
 }
 function oval(p,c,x,y,z,a,b,d,angle=0){
  const o=mesh(p,ball,c,x,y,z);o.scale.set(a,b,d);o.rotation.z=angle;return o;
 }
 function line(p,c,points,r){
  const curve=new T.CatmullRomCurve3(points.map(a=>V(...a)));
  return mesh(p,new T.TubeGeometry(curve,14,r,7,false),c);
 }
 function form(p,c,profile,depth=1,z=0){
  const shape=new T.CatmullRomCurve3(profile.map(([y,r])=>V(r,y,0)));
  const geo=new T.LatheGeometry(shape.getPoints(profile.length*3).map(a=>new T.Vector2(Math.max(0,a.x),a.y)),32);
  const node=mesh(p,geo,c,0,0,z);node.scale.z=depth;return node;
 }
 // Build fabric in the rest pose. Each section is one continuous surface.
 function garment(upper,lower,col,profile,depth,center,span,name){
  const curve=new T.CatmullRomCurve3(profile.map(([y,r])=>V(r,y,0)));
  const path=curve.getPoints(profile.length*3).map(v=>new T.Vector2(Math.max(.0001,v.x),v.y));
  const g=new T.LatheGeometry(path,24),pos=g.attributes.position;
  const indices=[],weights=[],a=bones.indexOf(upper),b=bones.indexOf(lower);
  for(let i=0;i<pos.count;i++){
   const u=clamp(.5+(center-pos.getY(i))/(2*span)),w=u*u*(3-2*u);
   indices.push(a,b,0,0);weights.push(1-w,w,0,0);
  }
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  if(sportCut&&name==='baseVest'){
   for(let i=0;i<pos.count;i++){
    const y=pos.getY(i),z=pos.getZ(i);
    if(z>0)pos.setZ(i,z*(1+.12*Math.exp(-(((y-1.39)/.115)**2))));
   }
   g.computeVertexNormals();
  }
  g.scale(1,1,depth);
  const shell=new T.SkinnedMesh(g,palette.get(col));
  shell.name=name;shell.castShadow=shell.receiveShadow=true;
  // Dynamic vertices have no fixed rest-pose bounding sphere.
  shell.frustumCulled=false;root.add(shell);garments.push({shell,upper});
 }
 const jacket=w?w.style==='hoodie':outfit==='default';
 palette.set(navy,new T.MeshStandardMaterial({color:navy,roughness:.72}));
 palette.set(pants,new T.MeshStandardMaterial({color:pants,roughness:.72}));
 capture('top',[root,body],()=>{
 garment(body,hips,navy,[[.84,0],[.88,.32],[.97,.385],[1.07,.417],[1.33,.386],[1.49,.399],[1.61,.32],[1.65,.15],[1.65,0]],.79,1.01,.16,'shirt');
 form(body,trim,[[.855,0],[.86,.355],[.886,.38],[.95,.38],[.96,.36],[.96,0]],.81);

 if(jacket&&(!c||w)){
  oval(body,navy,0,1.487,-.28,.459,.287,.247);
  line(body,trim,[[-.32,1.52,.066],[-.39,1.615,-.12],[0,1.69,-.31],[.39,1.615,-.12],[.32,1.52,.066]],.095);
  line(body,'#303f72',[[0,1.727,-.41],[0,1.568,-.521],[0,1.387,-.515],[0,1.249,-.419]],.009);
  line(body,trim,[[-.397,1.446,-.394],[-.244,1.306,-.42],[0,1.238,-.413],[.244,1.306,-.42],[.397,1.446,-.394]],.022);
  oval(body,w?navy:'#24315c',0,1.09,.287,.28,.137,.055);
  for(const s of [-1,1]){
   line(body,trim,[[s*.15,1.203,.317],[s*.199,1.135,.33],[s*.263,1.07,.313]],.009);
   line(body,mint,[[s*.075,1.574,.224],[s*.083,1.48,.303],[s*.095,1.31,.322]],.014);
   oval(body,cream,s*.095,1.293,.322,.017,.04,.016);
  }
 }
 if(outfit==='school')capture('tie',[body],()=>line(body,'#a62a3c',[[0,1.58,.234],[0,1.45,.301],[0,1.24,.32]],.039));
 if(outfit==='sleep')for(let i=0;i<3;i++)oval(body,cream,0,1.14+i*.14,.32,.022,.022,.012);
 if(outfit==='sport')line(body,mint,[[-.34,1.29,.161],[0,1.29,.313],[.34,1.29,.161]],.026);
 if(w&&w.style!=='hoodie'){
  const panel=(name,col,x,y,z,width,height,angle=0)=>{
   const part=mesh(body,new T.BoxGeometry(width,height,.027),col,x,y,z);
   part.name='wear_'+name;part.rotation.z=angle;return part;
  };
  if(w.style==='apron'){
   capture('apron',[body],()=>{
   oval(body,trim,0,1.16,.259,.348,.328,.1);
   for(const s of [-1,1])line(body,trim,[[s*.22,1.57,.15],[s*.19,1.44,.294],[s*.164,1.32,.327]],.034);
   panel('pocket',navy,0,1.075,.359,.30,.14);
   panel('seam',cream,0,1.132,.377,.29,.012);
   });
  }else{
   const formal=w.style==='blazer';
   if(formal)oval(body,cream,0,1.4,.282,.17,.204,.045);
   for(const s of [-1,1]){
    const lapel=panel('collar',formal?trim:cream,s*.104,formal?1.395:1.502,.322,.092,formal?.39:.155,-s*.54);
    lapel.rotation.y=s*.22;
   }
   if(formal)capture('tie',[body],()=>line(body,'#b63c42',[[0,1.556,.32],[0,1.47,.344],[0,1.30,.347]],.032));
   for(let i=0;i<3;i++)oval(body,formal?'#e9b45d':trim,0,1.03+i*(formal?.085:.135),.329,.022,.022,.014);
   panel('pocket',trim,-.224,1.335,.258,.126,.036).rotation.y=-.55;
  }
 }
 if(!c){const emblem=group(body,.213,1.42,.26);emblem.rotation.y=.426;
 for(const s of [-1,1])line(emblem,mint,[[s*.042,-.061,0],[s*.042,.061,0]],.014);
 line(emblem,mint,[[-.043,0,0],[.043,0,0]],.013);
 }
 });
 oval(body,skin,0,1.65,0,.18,.2,.17);
 const baseTop=sportCut?({'MAMA_002':'#267775','BU_RATNA_008':'#894b74','BU_SARI_010':'#375a94'})[c.id]:'#e0e9ed',baseShorts='#304561';
 if(wants('top')){
  palette.set(baseTop,new T.MeshStandardMaterial({color:baseTop,roughness:.87}));
  if(sportCut)capture('top',[root,body],()=>{
   // Only the short waist section uses skin material. The upper shell is closed clothing.
   garment(body,hips,skin,[[.93,0],[.96,.306],[1.05,.335],[1.14,.327],[1.24,.345],[1.25,0]],.78,1.01,.16,'waist');
   garment(body,hips,baseTop,[[1.15,0],[1.155,.349],[1.19,.354],[1.34,.38],[1.435,.385],[1.51,.353],[1.58,.294],[1.635,.156],[1.64,0]],.81,1.01,.16,'baseVest');
   form(body,cream,[[1.164,.352],[1.177,.355],[1.184,.354]],.818);
   for(const side of [-1,1])line(body,cream,[[side*.285,1.551,.119],[side*.256,1.464,.244],[side*.278,1.362,.232]],.012);
  },true);
  else capture('top',[root],()=>garment(body,hips,baseTop,[[.88,0],[.89,.386],[.95,.408],[1.13,.386],[1.44,.37],[1.55,.34],[1.62,.17],[1.62,0]],.8,1.01,.16,'baseVest'),true);
 }
 if(wants('bottom'))palette.set(baseShorts,new T.MeshStandardMaterial({color:baseShorts,roughness:.87}));
 if(sportCut&&wants('bottom'))capture('bottom',[root],()=>{
  garment(body,hips,baseShorts,[[.84,0],[.86,.376],[.93,.398],[1.018,.373],[1.055,.357],[1.059,0]],.818,1.01,.16,'highWaist');
 },true);
 const eyes=[],brows=[],pupils=[],feet=[];
 for(const s of [-1,1]){
  const k=s<0?'left':'right',arm=bone(body,k+'Arm',s*.424,1.489,0),elbow=bone(arm,k+'Elbow',0,-.308,0),hand=bone(elbow,k+'Hand',0,-.31,0);
  const leg=bone(hips,k+'Leg',s*.19,.925,0),knee=bone(leg,k+'Knee',0,-.403,0),foot=bone(knee,k+'Foot',0,-.383,0);
  feet.push(foot);joints[k+'Foot']=foot;Object.assign(joints,{[k+'Arm']:arm,[k+'Elbow']:elbow,[k+'Hand']:hand,[k+'Leg']:leg,[k+'Knee']:knee});
  capture('top',[root,elbow],()=>{
  garment(arm,elbow,navy,[[-.43,0],[-.412,.117],[-.38,.13],[-.333,.143],[-.295,.149],[-.256,.159],[-.208,.15],[-.165,.156],[-.05,.158],[.046,.139],[.123,.065],[.125,0]],1.11,-.308,.119,k+'Sleeve');
  form(elbow,trim,[[-.14,0],[-.132,.127],[-.07,.134],[-.061,0]],1.08);
  });
  if(wants('top'))capture('top',[arm,elbow],()=>{
   oval(arm,skin,0,-.119,0,.129,.25,.137);
   oval(elbow,skin,0,-.056,0,.106,.149,.11);
  },true);
  oval(elbow,skin,0,-.207,0,.095,.174,.098);
  oval(hand,skin,0,-.037,.008,.104,.119,.109);
  oval(hand,skin,-s*.073,-.064,.072,.05,.074,.052,-s*.27);
  for(let j=0;j<4;j++)oval(hand,skin,0,-.107,.068-j*.044,.077,.065+.012*sin(j),.033);
  if(!c&&s===1){
   capture('watch',[elbow],()=>{
   form(elbow,'#211f2e',[[-.279,0],[-.267,.105],[-.193,.11],[-.186,0]],1.04);
   const watch=group(elbow,.055,-.23,.093);watch.rotation.y=.43;
   mesh(watch,new T.BoxGeometry(.134,.117,.05),'#181923');
   mesh(watch,new T.BoxGeometry(.099,.081,.013),'#425368',0,0,.029);
   line(watch,mint,[[-.025,-.009,.038],[.006,0,.038],[.011,.025,.038]],.005);
   });
  }
  capture('bottom',[root,knee],()=>{
  garment(leg,knee,pants,[[-.732,0],[-.696,.142],[-.648,.164],[-.593,.15],[-.543,.165],[-.469,.16],[-.405,.162],[-.35,.164],[-.28,.175],[-.12,.19],[.011,.184],[.052,0]],1.20,-.403,.194,k+'Trouser');
  form(knee,trim,[[-.35,0],[-.34,.139],[-.281,.145],[-.27,0]],1.15);
  });
  capture(k+'Shoe',[foot],()=>{
  oval(foot,cream,0,-.079,.072,.187,.066,.302);
  oval(foot,w?.shoes||c?.shirt||'#273459',0,-.005,.057,.181,.113,.279);
  oval(foot,cream,0,-.036,.215,.164,.077,.137);
  line(foot,mint,[[s*.161,.023,.044],[s*.151,.039,-.071],[s*.082,.055,-.163],[0,.06,-.18]],.018);
  for(let j=0;j<3;j++)line(foot,cream,[[-.085,.068-.013*j,.109+j*.041],[0,.093-.014*j,.111+j*.041],[.085,.068-.013*j,.109+j*.041]],.012);
  });
  if(wants('bottom'))capture('bottom',[root,knee],()=>{
   garment(leg,knee,baseShorts,[[-.46,0],[-.44,.167],[-.389,.18],[-.158,.19],[.047,.19],[.08,0]],1.23,-.403,.16,k+'BaseShorts');
   oval(knee,skin,0,-.213,0,.119,.244,.129);
  },true);
  if(wants(k+'Sock')){
   capture(k+'Sock',[foot],()=>{
    oval(foot,cream,0,-.052,.051,.145,.093,.238);
    oval(foot,cream,0,.012,0,.134,.118,.144);
   });
   capture(k+'Sock',[foot],()=>{
    oval(foot,skin,0,-.056,.049,.142,.089,.23);
    oval(foot,skin,0,.012,0,.119,.108,.128);
   },true);
  }else if(wants(k+'Shoe'))capture(k+'Shoe',[foot],()=>{
   oval(foot,'#e5eaf1',0,-.052,.051,.145,.093,.238);
   oval(foot,'#e5eaf1',0,.012,0,.134,.118,.144);
  },true);
 }
 root.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(bones);
 const toRoot=root.matrixWorld.clone().invert();
 for(const {shell,upper} of garments){
  shell.geometry.applyMatrix4(toRoot.clone().multiply(upper.matrixWorld));
  shell.bind(skeleton,root.matrixWorld);
 }
 // Dispose the shared bone texture when the owning model leaves the studio.
 garments[0].shell.geometry.addEventListener('dispose',()=>skeleton.dispose());
 // Broad cheeks and a soft taper towards the chin.
 const faceGeo=new T.SphereGeometry(1,64,40),pos=faceGeo.attributes.position;
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i),x=pos.getX(i),z=pos.getZ(i);
  pos.setXYZ(i,.728*x*(1+.062*Math.exp(-((y+.38)**2)/.075)),.631*y,.624*z*(1+.075*x*x)+.055*Math.max(0,-y));
 }
 faceGeo.computeVertexNormals();
 const faceShell=mesh(head,faceGeo,skin);
 const features=group(head);features.visible=false;
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),texture=new T.CanvasTexture(canvas);texture.anisotropy=2;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;texture.colorSpace=T.SRGBColorSpace;
 faceShell.material=faceShell.material.clone();faceShell.material.color.set('#ffffff');faceShell.material.map=texture;
 faceGeo.addEventListener('dispose',()=>texture.dispose());
 let faceState={expr:'neutral',level:0,blink:1,yaw:0,pitch:0},faceKey='';
 const faceCache=new Map();
 const faceCacheLimit=8;
 faceGeo.addEventListener('dispose',()=>faceCache.clear());
 function paintFace(){
  const {expr}=faceState;
  const level=Math.round(Math.max(faceState.level,faceState.reactionMouth??0)*4)/4,blink=Math.round(faceState.blink*4)/4,yaw=Math.round(faceState.yaw*4)/4,pitch=Math.round(faceState.pitch*4)/4;
  const brow=Math.round((faceState.brow??0)*4)/4,eye=Math.round((faceState.eye??0)*4)/4;
  const reaction=Math.round((faceState.reactionMouth??0)*4)/4;
  const power=faceState.power??0,beat=faceState.beat??0;
  const key=[expr,level,blink,yaw,pitch,brow,eye,reaction,power,beat].join(':');if(key===faceKey)return;faceKey=key;
  if(faceCache.has(key)){const cached=faceCache.get(key);faceCache.delete(key);faceCache.set(key,cached);ctx.putImageData(cached,0,0);texture.needsUpdate=true;return;}
  ctx.fillStyle=skin;ctx.fillRect(0,0,1024,512);
  const styles=["happy","neutral","sad","excited","laugh","smirk","angry","sleepy","dizzy","annoyed","pout","furious","surprised","blush","shy","worried","content","panic","giggle","scold","love","confused","awkward","blank"];
  const n=Math.max(0,styles.indexOf(expr)),closed=[4,7,14,16,18,19,22].includes(n),angry=[6,9,10,11,19].includes(n),sad=[2,15,17,22].includes(n),shock=[3,12,17,21].includes(n),smile=[0,4,5,13,16,18,20,22].includes(n);
  const ellipse=(x,y,rx,ry,col)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*pi);ctx.fillStyle=col;ctx.fill()};
  const stroke=(col,w,draw)=>{ctx.beginPath();draw();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke()};
  ctx.save();
  for(const sign of [-1,1]){
   const x=256+sign*62,y=264,h=Math.max(2,40*blink*(shock?1.12:angry?.72:1)*(1+eye*.25)*(1+power*(n===21?sign*.29:n===5||n===9?-.52:angry?-.29:shock?.25:sad?-.18:0)));
   const shape=()=>{ctx.moveTo(x-39,y+3);ctx.bezierCurveTo(x-35,y-h,x-8,y-h*1.2,x+12,y-h*.91);ctx.quadraticCurveTo(x+39,y-h*.65,x+39,y+7);ctx.quadraticCurveTo(x+9,y+h*.95,x-20,y+h*.65);ctx.quadraticCurveTo(x-35,y+h*.4,x-39,y+3);ctx.closePath()};
   if(n===8){stroke('#59352d',5,()=>{for(let i=0;i<=64;i++){const a=i/64*4*pi,r=25*(1-i/64);ctx[i?'lineTo':'moveTo'](x+r*cos(a),y+r*sin(a))}})}
   else if(closed||blink<.16){stroke('#39232b',7,()=>{ctx.moveTo(x-32,y);ctx.quadraticCurveTo(x,y+(smile?-24:17),x+32,y)});}
   else{
    ctx.beginPath();shape();ctx.fillStyle='#fffaf2';ctx.fill();ctx.save();ctx.clip();
    const px=x+8*Math.tanh(yaw*2)+power*(n===5||n===9?10:n===17?beat*10:0),py=y+4*Math.tanh(pitch*2)+power*(sad?7:n===21?-5:0),g=ctx.createLinearGradient(0,py-29,0,py+29);g.addColorStop(0,'#34212b');g.addColorStop(.5,'#a65a28');g.addColorStop(1,'#ffd178');
    if(n===17&&power){ellipse(px,py,10,17,ink);ellipse(px-3,py-5,3,5,cream)}
    if(n!==17){ellipse(px,py,shock?17:25,33,'#38232c');ellipse(px,py,shock?15:23,31,g);
    ctx.save();ctx.beginPath();ctx.ellipse(px,py,shock?15:23,31,0,0,2*pi);ctx.clip();
    for(let k=0;k<24;k++){const a=k*pi/12,rx=shock?15:21;stroke(k%3===0?'rgba(255,224,139,.55)':'rgba(83,35,27,.38)',.65,()=>{ctx.moveTo(px+rx*.57*cos(a),py+16*sin(a));ctx.quadraticCurveTo(px+rx*.78*cos(a+.07),py+23*sin(a+.07),px+rx*.97*cos(a),py+27*sin(a))})}
    const shade=ctx.createLinearGradient(0,py-28,0,py+10);shade.addColorStop(0,'rgba(36,19,32,.8)');shade.addColorStop(1,'rgba(36,19,32,0)');ellipse(px,py,shock?15:23,31,shade);ctx.restore();
    ellipse(px,py-4,12,21,'#281923');ellipse(px-9,py-15,8,10,'#fffdf9');ellipse(px+10,py+14,4,5,'#fff4dc');ellipse(px+12,py+5,1.5,2,'#fff');
    if(n===3||n===20){ctx.fillStyle=n===20?'#ed5575':'#fff7b0';ctx.font='bold 30px sans-serif';ctx.textAlign='center';ctx.fillText(n===20?'♥':'✦',px,py+10);}}
    ctx.restore();stroke('#30202a',7,()=>{ctx.moveTo(x-36,y+3);ctx.bezierCurveTo(x-35,y-h,x-8,y-h*1.2,x+12,y-h*.91);ctx.quadraticCurveTo(x+39,y-h*.65,x+35,y+7)});
    for(let j=0;j<4;j++){const lx=x+sign*(28-j*6),ly=y-h*.55-j*3;ctx.beginPath();ctx.moveTo(lx-sign*3,ly+4);ctx.quadraticCurveTo(lx+sign*8,ly-2,lx+sign*(13-j),ly-10);ctx.quadraticCurveTo(lx+sign*4,ly+5,lx-sign*3,ly+4);ctx.fillStyle='#30202a';ctx.fill()}
    stroke('#a76660',1.6,()=>{ctx.moveTo(x-25,y-h-5);ctx.quadraticCurveTo(x,y-h-13,x+24,y-h-3)});
   }
   const by=(shock?200:214)-brow*14+power*(n===21?-sign*19:n===5?sign*14:angry?5:shock?-9:-4)+beat*power*4;
   const tilt=(angry?sign*13:sad?-sign*11:0)+power*(angry?-sign*31:sad?sign*26:n===21?8:0);
   ctx.beginPath();ctx.moveTo(x-32,by-tilt);ctx.quadraticCurveTo(x-5,by-13,x+31,by+tilt);ctx.quadraticCurveTo(x+3,by-5,x-32,by-tilt+6);ctx.closePath();ctx.fillStyle='#38232a';ctx.fill();
   if(power){
    ctx.save();ctx.globalAlpha=power;
    if(smile||n===4)ellipse(x+sign*13,312,22,9,'rgba(255,100,100,.40)');
    if(n===4||n===2||n===17){
     const tx=x+sign*34,ty=(n===4?280:296)+beat*5;
     ellipse(tx,ty,9,n===2?18:10,'#48bce9');ellipse(tx-2,ty-4,4,5,'#e4fcff');
    }
    if(sign===1&&[17,21,22].includes(n)){
     const y0=224+beat*9;ctx.fillStyle='#55cdf7';ctx.beginPath();ctx.moveTo(379,y0-22);
     ctx.bezierCurveTo(370,y0-4,356,y0+13,376,y0+17);ctx.bezierCurveTo(395,y0+17,388,y0-3,379,y0-22);ctx.fill();ellipse(374,y0+6,3,5,'white');
    }
    if(sign===1&&angry)for(const dx of [-1,1])for(const dy of [-1,1])stroke('#d52b32',5,()=>{ctx.moveTo(355+dx*18,201+dy*4);ctx.quadraticCurveTo(355+dx*4,201+dy*4,355+dx*4,201+dy*18)});
    ctx.restore();
   }
   if([13,14,20,22].includes(n)){const bx=256+sign*85;const g=ctx.createRadialGradient(bx,316,1,bx,316,24);g.addColorStop(0,'rgba(225,77,99,.65)');g.addColorStop(1,'rgba(225,77,99,0)');ellipse(bx,316,24,13,g);for(let j=-1;j<=1;j++)stroke('#c86c73',2,()=>{ctx.moveTo(bx+j*6,313);ctx.lineTo(bx+j*6-2,320)})}
  }
  stroke('#9d5b48',3,()=>{ctx.moveTo(255,307);ctx.quadraticCurveTo(263,314,255,320)});
  if(power&&n!==1){
   const width=18+power*(n===21?3:shock?6:smile?25:15),h=4+level*12+power*(n===4?22:n===17?27:shock?17:angry?10:smile?11:2);
   const skew=power*(n===5?16:n===21?-9:0),y=345;
   ctx.save();ctx.translate(256,y);ctx.rotate(-skew*.016);
   if(sad&&n!==17&&level<.1)stroke('#703136',5,()=>{ctx.moveTo(-width,7);ctx.quadraticCurveTo(0,-16,width,7)});
   else if(shock&&n!==21){ellipse(0,0,width*.75,h,'#552032');ellipse(0,h*.5,width*.45,h*.25,'#f58292')}
   else{
    ctx.beginPath();ctx.moveTo(-width,smile?-7:3);ctx.quadraticCurveTo(0,smile?-2:-h,width,smile?-7:3);
    ctx.bezierCurveTo(width*.68,h*1.5,-width*.68,h*1.5,-width,smile?-7:3);ctx.fillStyle='#632136';ctx.fill();ctx.clip();
    if(smile||angry)ellipse(0,-5,width,angry?10:9,cream);
    ellipse(0,h*.95,width*.68,h*.46,'#f67f94');
   }
   ctx.restore();
  }else if(level>.06||[0,3,4,8,11,12,13,17,18,19,21,22].includes(n)){const h=shock?13+reaction*7:8+level*12;ellipse(256,344,shock?10:24,h,'#6a2936');if(!shock){ellipse(256,340,17,3,'#fff5e8');ellipse(256,349,12,4,'#ef8492')}}
  else if([6,15].includes(n)){ellipse(256,344,20,7,'#65303a');ellipse(256,344,17,4,'#fff4e9')}
  else stroke('#71323a',4,()=>{ctx.moveTo(239,343);ctx.quadraticCurveTo(256,sad||angry?332:smile?355:344,275,n===5?338:343)});
  ctx.restore();if(faceCache.size>=faceCacheLimit)faceCache.delete(faceCache.keys().next().value);faceCache.set(key,ctx.getImageData(0,0,1024,512));texture.needsUpdate=true;
 }
 paintFace();
 for(const s of [-1,1]){
  oval(head,skin,s*.713,-.163,.004,.113,.153,.11);
  oval(head,'#d77e54',s*.745,-.154,.081,.054,.086,.031);
  const eye=group(features,s*.263,-.082,.565);eye.rotation.y=s*.344;eye.rotation.x=.186;
  eye.name=s<0?'leftEye':'rightEye';eyes.push(eye);
  oval(eye,'#fffaee',0,0,0,.167,.18,.049);
  const pupil=group(eye,-s*.012,-.005,.039);pupils.push(pupil);
  oval(pupil,'#351e29',0,0,0,.111,.157,.022);
  oval(pupil,c?'#713a2b':'#99431b',0,-.018,.008,.102,.135,.023);
  oval(pupil,c?c.accent:'#f49927',0,-.077,.023,.079,.067,.012);
  oval(pupil,'#28131f',0,.018,.025,.067,.103,.019);
  for(const [x,y,r] of [[-.035,.082,.032],[.054,-.068,.014]]){
   const light=oval(pupil,'#ffffff',x,y,.045,r,r,.009);light.castShadow=false;
  }
  line(eye,ink,[[-.157,-.006,.014],[-.127,.121,.016],[-.048,.175,.019],[.065,.168,.018],[.138,.102,.013],[.158,.005,.01]],.016);
  const brow=group(features,s*.297,.154,.55);brow.rotation.y=s*.36;brows.push(brow);
  mesh(brow,lock([[-s*.106,-.006,.018],[-s*.052,.037,.015],[s*.055,.061,0],[s*.13,.005,-.02]],.033,.018,[0,0,1]),'#37202a');
  const cheek=oval(features,'#ee8d6a',s*.417,-.259,.489,.068,.018,.006);cheek.rotation.y=s*.54;cheek.rotation.x=.35;
 }
 oval(features,c?.skin||'#efa06d',0,-.222,.616,.046,.035,.03);
 const mouth=oval(features,'#642434',0,-.344,.548,.086,.014,.027);joints.mouth=mouth;
 const grin=line(features,'#68252b',[[-.116,-.312,.55],[-.068,-.337,.553],[0,-.345,.553],[.068,-.337,.553],[.116,-.312,.55]],.011);
 // Deform the smile along the cheek contour instead of flipping the whole mesh.
 const lip=grin.geometry.attributes.position;
 grin.name='expression';
 grin.geometry.morphAttributes.position=[['frown',-.065],['smile',.024]].map(([name,delta])=>{
  const target=lip.clone();target.name=name;
  for(let i=0;i<lip.count;i++){
   const x=lip.getX(i),dy=delta*((x/.119)**2-.48);
   target.setXYZ(i,x,lip.getY(i)+dy,lip.getZ(i)+dy*.49);
  }
  return target;
 });
 grin.updateMorphTargets();
 const tongue=oval(features,'#f58479',0,-.378,.563,.068,.03,.012);
 const teeth=oval(features,cream,0,-.297,.576,.085,.019,.012);
 const hair=group(head),shades=c?[1,.77,1.26,1].map(v=>'#'+new T.Color(c.cut!=='hijab'&&c.hairColorOverride===true?c.hair:'#18181b').multiplyScalar(v).getHexString()):['#18181b','#202024','#29292d','#1c1c20'];
 if(!c){oval(hair,shades[0],0,.153,-.175,.805,.648,.61);
 oval(hair,shades[0],0,.415,-.008,.756,.406,.595);
 }
 const tips=[];
 function strand(p,w,d,index,axis=[0,0,1],spring=0){
  const g=group(hair,...p[0]);const local=p.map(pt=>pt.map((x,i)=>x-p[0][i]));
  const o=mesh(g,lock(local,w,d,axis),shades[index%4]);o.material.roughness=.51;
  if(spring)tips.push({g,spring});return g;
 }
 if(c){
  const kit={head,body,oval,line,form,mesh,lockStrand:strand,cream,ink,jacket:jacket&&!w,capture};
  dress(c,kit);
  if(c.cut==='hijab'&&wants('hijab')){
   const scale=head.scale.clone();
   capture('hijab',[head,hair],()=>dress({...c,detail:'guest',cut:'bob',hairColorOverride:false},{...kit,jacket:false,under:true}),true);
   head.scale.copy(scale);
  }
 }else{
 for(let i=0;i<15;i++){
  const a=1.05+i*(2*pi-2.10)/14,s=sin(a),c=cos(a),edge=Math.abs(cos(a/2));
  strand([[.18*s,.72,.18*c],[.75*s,.68,.72*c-.055],[.95*s,.045,.92*c-.064],[.72*s,-.45+.36*edge+.046*cos(i*3),.7*c-.07]],.207,.103,i,[s,0,c]);
 }
 for(const s of [-1,1]){
  strand([[s*.45,.483,.31],[s*.702,.511,.467],[s*.765,.171,.352],[s*.669,-.185,.288]],.165,.112,1);
  strand([[s*.435,.54,.224],[s*.734,.39,.359],[s*.733,.133,.21],[s*.865,.07,.098]],.134,.113,2, [0,0,1],.28);
 }
 strand([[.132,.629,.362],[-.101,.921,.455],[-.475,.543,.673],[-.789,.618,.338]],.189,.137,1);
 strand([[.115,.642,.421],[-.268,.815,.571],[-.501,.331,.714],[-.883,.395,.358]],.197,.133,2,[0,0,1],.38);
 strand([[.092,.644,.437],[-.225,.61,.779],[-.453,.174,.693],[-.819,.232,.361]],.188,.122,3,[0,0,1],.64);
 strand([[.119,.603,.456],[-.038,.556,.716],[-.108,.214,.752],[-.329,.207,.644]],.141,.103,1,[0,0,1],.82);
 strand([[.118,.638,.449],[.329,.83,.491],[.544,.396,.575],[.847,.446,.299]],.175,.117,3);
 strand([[.131,.629,.443],[.367,.651,.622],[.489,.244,.63],[.778,.241,.335]],.144,.095,1,[0,0,1],.48);
 strand([[.071,.683,.071],[.195,1.118,.127],[-.255,1.149,.157],[-.485,.89,.16]],.069,.059,1,[0,0,1],1.75);
 strand([[.05,.671,-.069],[.236,.955,-.134],[.36,.929,-.167],[.48,.84,-.128]],.052,.048,2,[0,0,1],1.2);
 }
 const smilePatch=(c,top,bottom,z)=>{
  const vertices=[],indices=[];
  for(let i=0;i<=28;i++){
   const u=i/14-1,x=u*.128;
   for(const y of [top(u),bottom(u)])vertices.push(x,y,Math.sqrt(Math.max(0,1-(x/.728)**2-(y/.631)**2))*.624-.055*y/.631+z);
   if(i<28){const j=2*i;indices.push(j,j+1,j+2,j+1,j+3,j+2);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
  const patch=mesh(features,g,c);patch.castShadow=false;patch.receiveShadow=false;return patch;
 };
 const happyMouth=[smilePatch('#681c2b',u=>-.337+.032*u*u,u=>-.438+.133*u*u,.01),
 smilePatch('#fff3df',u=>-.338+.032*u*u,u=>-.36+.054*u*u,.014),
 smilePatch('#ef737b',u=>-.398+.093*u*u,u=>-.436+.131*u*u,.014)];
 function speak(v){
  faceState.level=v;paintFace();
  if(v<=0)return;happyMouth.forEach(m=>m.visible=false);grin.visible=false;mouth.visible=true;mouth.scale.y=.023+.074*v;teeth.visible=false;tongue.visible=v>.48;
 }
 function face(expr='neutral',level=0,t=0){
  const happy=expr==='happy',shock=expr==='surprised',sad=expr==='sad'||expr==='worried';
  t+=phaseShift;
  const eyeSize=c?({square:.77,guard:.75,brooch:.85,scarf:.89,apron:.88,bomber:.86,star:1.04,bows:1.065}[c.detail]||.965):1;
  const blink=1-.964*Math.exp(-((((t+.38)%3.66-.85)/.071)**2));
  eyes.forEach((e,i)=>{
   const s=i?1:-1;e.scale.x=eyeSize;e.scale.y=eyeSize*blink*(happy?.86:shock?1.075:1);
   const b=brows[i];b.position.y=shock?.225:sad?.186:.147;b.rotation.z=s*(sad?-.35:happy?.095:.19);
   pupils[i].position.set(-s*.012+.011*sin(t*1.8),.006+.006*cos(t*2.4),.039);
   pupils[i].scale.setScalar(shock?.83:1);
  });
  faceState={expr,level,blink,yaw:0,pitch:0};paintFace();
  grin.visible=!shock&&!happy;grin.morphTargetInfluences[0]=sad?1:0;
  grin.morphTargetInfluences[1]=expr==='neutral'?.1+.09*sin(t*1.7):0;
  mouth.visible=shock;mouth.scale.set(shock?.058:.123,shock?.065:.085,.035);
  tongue.visible=teeth.visible=false;happyMouth.forEach(m=>m.visible=happy);speak(level);
 }
 function accent(t,c){
  const d=c.end-c.start,u=t-c.start,f=Math.min(.17,d*.25);
  const w=clamp(u/f)*clamp((d-u)/f);
  faceState.power=Math.round(c.faceIntensity*w*w*(3-2*w)*8)/8;
  faceState.beat=faceState.power?Math.round(3*sin(u*8))/3:0;
  paintFace();
 }
 function emote({brow,eyes,gaze,blink,mouth}){
  faceState.brow=brow;faceState.eye=eyes;faceState.reactionMouth=mouth;faceState.blink=Math.min(faceState.blink,blink);
  if(gaze!==undefined)faceState.yaw=gaze;paintFace();
 }
 function gaze(yaw,pitch){faceState.yaw=yaw;faceState.pitch=pitch;paintFace();pupils.forEach((p,i)=>{p.position.x=(i?-1:1)*.012+.028*Math.tanh(yaw*2);p.position.y= .004-.019*Math.tanh(pitch*2);});}
 function pose(t,motion,expr,level=0){
  if(c)root.position.y=0;
  const walk=motion==='walk',talk=motion==='talk',wave=motion==='wave',phase=t*6.3;
  head.rotation.set(.026*sin(t*2.1),.056*sin(t*1.54),.026*sin(t*1.23));
  for(const [i,k] of ['left','right'].entries()){
   const s=i?1:-1,w=sin(phase)*s;
   joints[k+'Leg'].rotation.x=walk?.39*w:0;
   joints[k+'Knee'].rotation.x=walk?.5*Math.max(0,-w):0;
   joints[k+'Arm'].rotation.set(walk?-.35*w:talk?-.18-.12*sin(t*4+s):.035*sin(t*2+s),0,s*.16);
   joints[k+'Elbow'].rotation.x=walk?-.18-.12*w:talk?-.37:-.075;
  }
  if(wave){joints.rightArm.rotation.z=1.68+.145*sin(t*4);joints.rightElbow.rotation.x=-.54+.14*sin(t*6);joints.rightHand.rotation.z=.19*sin(t*7);}
  face(expr,talk?level:0,t);
 }
 // Time-driven, seek-safe secondary motion runs after performance and before user tracks.
 function secondary(t,action){
  t+=phaseShift;
  const moving=action==='walk'||action==='run',stride=joints.leftLeg.rotation.x-joints.rightLeg.rotation.x;
  body.position.y=.008*sin(2.36*t)+(moving?.018*Math.abs(stride):0);
  if(action==='wave'){
   const w=clamp((joints.rightArm.rotation.z-.14)/1.4);
   joints.rightElbow.rotation.z=w*(c?.54+.24*sin(t*6):.91+.27*sin(t*6));
   joints.rightHand.rotation.z=w*.23*sin(6*t-.8);
   joints.rightArm.rotation.z-=(c?.46:.27)*w;
   joints.rightArm.rotation.x-=(c?.12:.28)*w;
  }
  body.rotation.y=.052*stride;body.rotation.z=.008*sin(1.37*t);
  follow(t,stride);
  feet.forEach((f,i)=>{const k=i?'right':'left';f.rotation.x=moving?-.76*(joints[k+'Leg'].rotation.x+joints[k+'Knee'].rotation.x):0;});
 }
 function follow(t,stride){
  const sway=.013*sin(2.36*t-.44)+.065*head.rotation.z+.024*stride;
  tips.forEach(({g,spring},i)=>{g.rotation.z=spring*(sway+.008*sin(3*t+i));g.rotation.x=spring*(.011*cos(t*2.6)+.038*head.rotation.x);});
 }
 // Matte character finish: preserve maps, colors and rig.
 if(new URLSearchParams(location.search).get('matte')!=='off'){
  const finished=new Set();
  root.traverse(o=>{
   if(!o.isMesh)return;
   for(const m of (Array.isArray(o.material)?o.material:[o.material])){
    if(!m?.isMeshStandardMaterial||finished.has(m))continue;
    finished.add(m);
    m.roughness=Math.max(m.roughness,.91);
    m.metalness=0;
    m.envMapIntensity=.18;
    if(m.isMeshPhysicalMaterial){m.clearcoat=0;m.sheen=0;}
    m.needsUpdate=true;
   }
  });
 }
 // Soft cel shading: quantize direct diffuse lighting only, preserving original materials.
 if(new URLSearchParams(location.search).get('cel')!=='off'){
  const shaded=new Set();
  root.traverse(o=>{
   if(!o.isMesh)return;
   for(const m of (Array.isArray(o.material)?o.material:[o.material])){
    if(!m?.isMeshStandardMaterial||shaded.has(m))continue;
    shaded.add(m);
    const previous=m.onBeforeCompile;
    m.onBeforeCompile=function(shader,renderer){
     previous.call(this,shader,renderer);
     const chunk=T.ShaderChunk.lights_physical_pars_fragment;
     const pattern=/float\s+dotNL\s*=\s*saturate\s*\(\s*dot\s*\([^;]+?\)\s*\)\s*;/;
     if(!pattern.test(chunk)){console.warn('HAFIZ cel: unsupported lighting shader');return;}
     const celChunk=chunk.replace(pattern,match=>match+'\n dotNL = mix(dotNL, 0.25 * smoothstep(0.08,0.16,dotNL) + 0.75 * smoothstep(0.48,0.56,dotNL),0.95);');
     shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_pars_fragment>',celChunk);
    };
    m.customProgramCacheKey=()=> 'hafiz-soft-cel-v2';
    m.needsUpdate=true;
   }
  });
 }
 // Full body outline, including skinned garments. Share geometry and skeleton.
 const outlineMaterial=new T.MeshBasicMaterial({color:0x30232b,side:T.BackSide});
 outlineMaterial.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed += normalize(normal) * 0.012;');
 };
 if(new URLSearchParams(location.search).get('outline')!=='off'){
  const shells=[];
  root.traverse(o=>{
   if(!o.isMesh||!o.geometry?.attributes?.normal)return;
   for(let p=o;p&&p!==root;p=p.parent)if(p===features||!p.visible)return;
   if(o.geometry===ball&&Math.min(o.scale.x,o.scale.y,o.scale.z)<.045&&!/Hand$/.test(o.parent?.name||''))return;
   shells.push(o);
  });
  for(const o of shells){
   const hull=o.isSkinnedMesh?new T.SkinnedMesh(o.geometry,outlineMaterial):new T.Mesh(o.geometry,outlineMaterial);
   if(o.isSkinnedMesh){hull.bindMode=o.bindMode;hull.bind(o.skeleton,o.bindMatrix);hull.frustumCulled=false;}
   if(!o.isSkinnedMesh&&o.geometry===ball&&/Hand$|Elbow$/.test(o.parent?.name||'')){hull.scale.set(1+.008/o.scale.x,1+.008/o.scale.y,1+.008/o.scale.z);}
   hull.name='toon-outline';hull.castShadow=false;hull.receiveShadow=false;o.add(hull);
  }
 }
 for(const {base} of wearables.values())for(const node of base)node.visible=false;
 for(const side of ['left','right'])for(const n of wearables.get(side+'Sock')?.parts??[])n.visible=false;
 return {wearables,root,joints,face,pose,speak,gaze,emote,accent,secondary,skeleton,follow};
}

// Supporting cast shares the lead's joints, expressions and costume slots.
function dress(c,{head,body,oval,line,form,mesh,lockStrand,cream,ink,jacket,capture,under=false}){
 const {detail:k,cut,shirt,accent:a}=c;
 const h=cut==='hijab'||c.hairColorOverride===true?c.hair:'#18181b';
 const dark='#242234',gold='#ffbc48';
 const ring=(p,col,x,y,z,r,t)=>mesh(p,new T.TorusGeometry(r,t,8,36),col,x,y,z);
 function star(p,x,y,z,r,col){
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
   const u=i*pi/5,b=i%2?r*.48:r;
   shape[i?'lineTo':'moveTo'](sin(u)*b,cos(u)*b);
  }
  shape.closePath();mesh(p,new T.ExtrudeGeometry(shape,{depth:.012,bevelSize:.004,bevelThickness:.004,bevelSegments:2}),col,x,y,z);
 }
 const pair=[-1,1],adult=['square','guard','brooch','scarf','apron'].includes(k);
 head.scale.set(k==='bows'?1.055:adult?.955:1,k==='bomber'?1.04:1,1);
 if(cut==='hijab'){
  capture('hijab',[head,body],()=>{
  oval(head,h,0,.015,-.205,.895,.836,.69);
  const rim=ring(head,h,0,.014,.254,.696,.134);rim.scale.set(1.02,.922,1);
  for(const s of pair){
   oval(head,h,.695*s,-.18,.093,.198,.56,.301,-s*.14);
   line(head,h,[[-s*.048,.356,.548],[s*.385,.309,.496],[s*.638,.036,.35],[s*.726,-.382,.21]],.106);
  }
  oval(head,h,0,.493,.24,.712,.271,.376);
  form(body,h,[[1.26,0],[1.32,.335],[1.43,.496],[1.63,.432],[1.8,.25],[1.81,0]],.93);
  line(body,a,[[-.435,1.482,.156],[-.195,1.343,.396],[.15,1.394,.446],[.42,1.56,.21]],.016);
  });
  capture('brooch',[body],()=>{
  oval(body,gold,.29,1.437,.396,.065,.065,.035);
  oval(body,cream,.29,1.437,.426,.036,.036,.015);
  });
 }else{
  oval(head,h,0,.134,-.19,.796,.623,.58);
  oval(head,h,0,.421,0,.738,.361,.627);
  const long=['twins','bob','bun'].includes(cut);
  for(const s of pair){
   if(cut==='spike')oval(head,h,s*.659,.125,.056,.112,.223,.257);else oval(head,h,s*.661,.213,.062,.137,.342,.361,-s*.21);
   if(cut!=='spike')lockStrand([[s*.41,.55,.22],[s*.71,.465,.417],[s*.762,.126,.31],[s*.68,long?-.35:-.112,.29]],.137,.102,1);
   if(cut==='bob'){
    oval(head,h,s*.707,-.103,-.092,.191,.556,.451,s*.095);
    lockStrand([[s*.655,.31,.25],[s*.795,-.033,.277],[s*.632,-.4,.366],[s*.861,-.583,.282]],.162,.094,2,[0,0,1],.84);
   }
   if(cut==='twins'){
    oval(head,h,s*.823,.051,-.138,.266,.373,.257,s*.39);
    capture(s<0?'leftBow':'rightBow',[head],()=>{
    for(const j of pair)oval(head,'#ed4767',s*.771+j*.087,.379,.128,.122,.1,.084,j*.47);
    oval(head,gold,s*.771,.379,.216,.067,.069,.043);
    });
   }
  }
  if(cut==='bun'){
   oval(head,h,0,.8,-.27,.398,.318,.373);
   capture('hairTie',[head],()=>{
   oval(head,a,0,.65,-.193,.393,.079,.37);
   });
  }
  if(cut==='curl'){
   // Continuous dark scalp cap under overlapping curls; keep the eyes uncovered.
   const cap=mesh(head,new T.SphereGeometry(1,48,24,0,2*pi,0,1.48),h,0,.17,-.035);
   cap.scale.set(.795,.605,.685);
   for(let i=-3;i<=3;i++)oval(head,h,i*.185,.485-.017*i*i,.435-.019*i*i,.235,.205+.018*cos(i*3),.225);
   for(let i=-2;i<=2;i++)oval(head,h,i*.225,.655-.029*i*i,.145,.265,.218,.285);
  }else if(cut==='spike'){
   // One continuous rounded crown, trimmed at the white sports band.
   const cap=mesh(head,new T.SphereGeometry(1,48,26,0,2*pi,0,1.63),h,0,.242,-.071);
   cap.scale.set(.801,.566,.736);
   const band=[];
   for(let i=0;i<=64;i++){
    const u=i*pi/32;
    band.push([.815*sin(u),.272+.054*cos(u),.759*cos(u)-.071]);
   }
   capture('headband',[head],()=>{
   line(head,cream,band,.061);
   });
  }else{
   const part=cut==='part'?-.235:cut==='twins'?0:.264;
   for(const s of pair)for(let i=0;i<3;i++){
    const short=cut==='crop',drop=short?.307:cut==='bob'?.164:.209;
    lockStrand([[part,.636,.32],[part+s*.243,.681-i*.023,.575],[s*(.605-i*.158),.435,.615],[s*(.808-i*.212),drop+.026*i,i===0?.28:.59+i*.024]],.164,.113,i,[0,0,1],.4+i*.18);
   }
   if(cut==='bob'&&!under)capture('hairpin',[head],()=>star(head,.554,.261,.642,.113,a));
  }
 }
 // Shape the nape separately for each haircut. The face points along +Z.
 const shade=(col,v)=>'#'+new T.Color(col).multiplyScalar(v).getHexString();
 if(cut==='hijab'){
  capture('hijab',[head,body],()=>{
  // Layered drape follows the shoulder line, leaving the face opening free.
  for(let j=0;j<3;j++){
   const points=[];
   for(let i=-14;i<=14;i++){
    const u=i/14*1.41,y=-.03-j*.136-.31*cos(u)+.068*sin(u);
    const r=Math.sqrt(1-((y-.015)/.836)**2)-.044;
    points.push([.895*r*sin(u),y,-.205-.69*r*cos(u)]);
   }
   line(head,shade(h,1.05-j*.027),points,.066);
  }
  oval(body,h,0,1.57,-.335,.441,.314,.21);
  line(body,a,[[-.365,1.394,-.369],[0,1.289,-.445],[.365,1.394,-.369]],.014);
  });
 }else if(cut==='curl'){
  for(let row=0;row<4;row++){
   const lat=.91-row*.403,n=[6,8,9,8][row];
   for(let j=0;j<n;j++){
    const u=(j/(n-1)-.5)*2.86+.065*sin(j+row),r=.225+.018*cos(j*4+row);
    oval(head,shade(h,[.94,1,1.045][(j+row)%3]),.705*sin(u)*cos(lat),.139+.534*sin(lat),-.172-.529*cos(u)*cos(lat),r,r*.99,r);
   }
  }
 }else{
  const bob=cut==='bob',bun=cut==='bun',twin=cut==='twins',cap=cut==='cap',spiky=cut==='spike';
  const count=bob?15:13;
  for(let i=0;!spiky&&i<count;i++){
   const u=(i/(count-1)-.5)*2.94,s=sin(u),z=-cos(u),rise=bun||twin;
   const sweep=cut==='part'?.185:.045;
   const end=bob?-.621+.063*sin(3*i):-.52+.157*Math.abs(s)+.038*cos(i*4);
   const p=[[.28*s+sweep,cap?.29:.69,.25*z-.18],[.824*s+sweep,.62,.643*z-.19],[.916*s,-.19,.764*z-.19],[.637*s,end,.462*z-.165]];
   if(bob){p[2]=[.86*s,-.25,.68*z-.23];p[3]=[.727*s,end,.59*z-.18]}
   if(cap){p[1][1]=.257;p[1][2]=.567*z-.19}
   if(rise)p.reverse();
   if(twin){
    const sign=i<count/2?-1:1;
    p[1][0]+=.169*sign;p[2]=[.771*sign,.312,-.42];p[3]=[.832*sign,.17,-.192];
   }
   if(bun)p[3]=[.128*s,.885,-.266];
   lockStrand(p,bob?.185:.177,.104,i,[s,0,z],bob?.66:0);
  }
  if(twin)for(const s of pair){
   for(let i=0;i<5;i++){
    const y=.714-i*.125;
    lockStrand([[s*.005,y,-.19-.612*Math.sqrt(1-((y-.134)/.623)**2)],[s*.147,y+.028,-.787],[s*.496,.26+y*.346,-.69],[s*.84,.175,-.19]],.131,.078,i,[0,0,-1]);
   }
   capture(s<0?'leftBow':'rightBow',[head],()=>{
   for(const j of pair)oval(head,'#ec4a73',s*.8+.085*j,.338,-.343,.123,.099,.086,.49*j);
   oval(head,gold,s*.8,.338,-.409,.058,.064,.038);
   });
  }
  if(cap){
   capture('cap',[head],()=>{
   const crown=mesh(head,new T.SphereGeometry(1,40,18,0,2*pi,0,1.56),shirt,0,.32,-.064);
   crown.scale.set(.845,.529,.817);
   oval(head,shirt,0,.338,.621,.702,.068,.482);
   oval(head,gold,0,.848,-.064,.066,.04,.066);
   line(head,shirt,[[-.778,.341,-.083],[-.56,.323,-.545],[0,.306,-.816],[.56,.323,-.545],[.778,.341,-.083]],.064);
   line(head,dark,[[-.23,.313,-.796],[0,.313,-.86],[.23,.313,-.796]],.035);
   oval(head,gold,.134,.313,-.883,.026,.026,.014);
   });
  }
 }
 capture('apron',[body],()=>{
 if(jacket&&k==='apron'){
  for(const s of pair){
   line(body,a,[[s*.225,1.592,.117],[s*.239,1.646,-.069],[s*.187,1.436,-.292],[-s*.187,1.036,-.312]],.035);
   line(body,a,[[s*.389,1.068,.089],[s*.393,1.068,-.133],[s*.223,1.068,-.304],[0,1.068,-.345]],.037);
   line(body,a,[[0,1.068,-.38],[s*.144,1.141,-.375],[s*.174,1.032,-.373],[0,1.068,-.38],[s*.112,.837,-.398]],.023);
  }
  oval(body,shirt,0,1.068,-.399,.047,.045,.035);
 }
 });
 capture('glasses',[head],()=>{
 if(k==='square'||k==='round'){
  for(const s of pair){
   const frame=group(head,s*.28,-.072,.636);frame.rotation.y=s*.29;
   if(k==='round')ring(frame,ink,0,0,0,.234,.019);
   else line(frame,dark,[[-.222,.16,0],[0,.174,0],[.218,.16,0],[.213,-.13,0],[0,-.166,0],[-.211,-.13,0],[-.222,.16,0]],.021);
   line(head,ink,[[s*.494,-.046,.56],[s*.662,-.042,.363],[s*.77,-.063,.067]],.018);
  }
  line(head,ink,[[-.068,-.049,.697],[0,-.026,.71],[.068,-.049,.697]],.018);
 }
 });
 capture('headphones',[head],()=>{
 if(k==='phones'){
  line(head,dark,[[-.847,0,0],[-.699,.597,0],[0,.84,0],[.699,.597,0],[.847,0,0]],.068);
  for(const s of pair){
   oval(head,dark,s*.836,-.086,.018,.166,.252,.238);
   oval(head,shirt,s*.919,-.067,.057,.112,.197,.195);
   oval(head,a,s*.984,-.061,.086,.059,.113,.112);
  }
 }
 });
 if(k==='guard')for(const s of pair)oval(head,h,s*.065,-.274,.604,.079,.023,.018,-s*.24);
 if(!jacket)return;
 capture(k==='apron'?'apron':'bottom',[body],()=>{
 if(['scarf','brooch','bows','star','apron'].includes(k)){
  form(body,k==='apron'?a:shirt,[[.569,0],[.59,.464],[.69,.466],[1.031,.412],[1.16,.353],[1.16,0]],.858);
  form(body,a,[[.626,.465],[.647,.471],[.674,.47]],.86);
 }
 });
 capture('apron',[body],()=>{
 if(k==='apron'){
  oval(body,a,0,1.216,.25,.318,.314,.104);
  for(const s of pair)line(body,a,[[s*.225,1.592,.117],[s*.19,1.413,.301],[s*.173,1.24,.329]],.042);
  oval(body,cream,0,.893,.361,.18,.095,.026);
 }
 });
 capture('bowTie',[body],()=>{
 if(k==='bows'||k==='star'){
  for(const s of pair)oval(body,cream,s*.113,1.488,.282,.127,.089,.038,s*.34);
  star(body,0,1.39,.338,.078,a);
 }
 });
 capture('top',[body],()=>{
 if(['bomber','phones','round','sport'].includes(k)){
  line(body,a,[[-.36,1.417,.135],[0,k==='sport'?1.162:1.312,.331],[.36,1.417,.135]],.034);
  if(k==='bomber'||k==='phones')line(body,cream,[[0,.907,.315],[0,1.085,.344],[0,1.544,.31]],.012);
  if(k==='sport')star(body,.172,1.413,.276,.058,cream);
 }
 if(k==='guard'||k==='square'){
  for(const s of pair)oval(body,a,s*.12,1.491,.275,.114,.063,.03,s*.44);
  for(let i=0;i<3;i++)oval(body,cream,0,1.086+i*.142,.332,.02,.02,.015);
  if(k==='guard')star(body,.212,1.306,.284,.067,gold);
 }
 });
}
