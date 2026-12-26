import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {registry} from './registry.js?v=5.3.46';
export function danceProject({count=1,bpm=120,offset=0,duration=960/bpm,style='mix',aspect='landscape',lead='HAFIZ_001'}={}){
 const team=count===3,portrait=aspect==='portrait',ids=team?['HAFIZ_001','RAKA_006','NAUFAL_007']:[lead];
 const p={version:1,character:'HAFIZ_001',universe:'hafiz-v1',motionRig:'articulated',title:'Senja • '+bpm+' BPM',duration,aspect,stage:'sunset',cast:[],performance:[],shots:[]};
 const cast={};
 for(const [i,code] of ids.entries()){
  const id=registry.find(x=>x.id===code).name.toLowerCase().replaceAll(' ','_');
  const x=i?(i===1?-1:1)*(portrait?1.93:2.57):0,position=[x,0,i?(portrait?-1.92:-.79):0];
  if(id!=='hafiz'){p.cast.push({id,identity:code});cast[id]={position}}
  p.performance.push({actor:id,position,action:'dance',start:0,end:duration,bpm,offset,style,yaw:-x*.049,mirror:i===1,expression:'happy'});
 }
 const h=team?1:registry.find(x=>x.id===lead).height;
 const distance=team?(portrait?16.8:7.5):(portrait?7.54:5.63)*h;
 const camera=[0,.25,.5,.75,1].map((u,i)=>{
  const a=[-.14,.13,.015,-.17,-.05][i],r=distance*[1.07,1,1.04,1.01,1.07][i];
  return {time:u*duration,eye:[r*Math.sin(a),[1.65,1.36,2.26,1.4,1.8][i],r*Math.cos(a)],target:[0,1.51*h,team?-.25:0],fov:38};
 });
 p.shots.push({start:0,end:duration,hideCharacter:!ids.includes('HAFIZ_001'),cast,position:[0,0,0],motion:'idle',camera:'wide',environment:'custom',cinematic:{camera,easing:'smooth'}});
 return p;
}
export function sunset(){
 const root=new T.Group(),textures=[],geos=new Set(),mats=new Set();
 function add(g,m,x,y,z){
  geos.add(g);mats.add(m);const o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o
 }
 function flat(color){return new T.MeshBasicMaterial({color,toneMapped:false,fog:false})}
 const sky=document.createElement('canvas');sky.width=2048;sky.height=1024;
 const pen=sky.getContext('2d'),g=pen.createLinearGradient(0,0,0,1024);
 for(const [f,c] of [[0,'#141943'],[.21,'#4e478d'],[.39,'#b765ac'],[.54,'#ff987e'],[.67,'#ffcc87'],[1,'#dd7197']])g.addColorStop(f,c);
 pen.fillStyle=g;pen.fillRect(0,0,2048,1024);
 const glow=pen.createRadialGradient(1224,492,25,1224,492,282);glow.addColorStop(0,'#ffe584');glow.addColorStop(1,'#ffb17100');pen.fillStyle=glow;pen.fillRect(0,0,2048,1024);
 pen.fillStyle='#fff3ba';pen.beginPath();pen.arc(1224,492,93,0,Math.PI*2);pen.fill();
 let seed=742;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<130;i++){pen.fillStyle='#ffeddb99';pen.fillRect(rand()*2048,rand()*404,1+2*rand(),2)}
 for(let i=0;i<22;i++){pen.fillStyle='#ffe6bb39';pen.beginPath();pen.ellipse(rand()*2048,298+rand()*278,24+rand()*150,1+rand()*4,0,0,7);pen.fill()}
 const tex=new T.CanvasTexture(sky);textures.push(tex);tex.colorSpace=T.SRGBColorSpace;
 add(new T.PlaneGeometry(56,28),new T.MeshBasicMaterial({map:tex,toneMapped:false,fog:false}),0,4,-17);
 const cube=new T.BoxGeometry(),tint=new T.Color(),matrix=new T.Matrix4(),city=new T.InstancedMesh(cube,flat(0xffffff),4200);
 let n=0;
 function box(x,y,z,w,h,d,c){
  matrix.makeScale(w,h,d);matrix.setPosition(x,y,z);city.setMatrixAt(n,matrix);city.setColorAt(n++,tint.set(c));
 }
 for(let layer=0;layer<3;layer++){
  for(let x=-24;x<24;){
   const w=.68+rand()*1.55,h=1.18+rand()*2.46-layer*.58,z=-14+layer*3;
   box(x,h*.5-1.3,z,w,h,1,['#b46199','#6b4781','#352f60'][layer]);
   box(x,h-1.22,z,w*.48,.22,.6,['#b46199','#6b4781','#352f60'][layer]);
   if(rand()>.67)box(x,h-.91,z,.025,.91,.03,'#533261');
   for(let a=-w*.34;a<w*.42;a+=.32)for(let b=.06;b<h-1.47;b+=.35)if(rand()>.51)box(x+a,b,z+.51,.124,.15,.02,rand()>.43?'#ffcc96':'#f89698');
   x+=w+.13;
  }
 }
 box(0,.12,-3.5,28,.25,.33,'#292442');
 for(const y of [.84,.43])box(0,y,-3.6,30,.057,.057,'#292442');
 for(let x=-14;x<=14;x+=1.52)box(x,.46,-3.6,.065,.89,.068,'#292442');
 box(0,.885,-3.6,30,.024,.03,'#ffc290');
 city.count=n;root.add(city);
 const floor=add(new T.PlaneGeometry(32,16),new T.MeshStandardMaterial({color:'#5f568e',roughness:.85}),0,-.005,4.3);
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
 for(let i=-9;i<=9;i++)box(i*1.24,.001,1,.012,.004,9,'#887cb0');
 for(let i=-2;i<=4;i++)box(0,.001,i*1.24,24,.004,.012,'#887cb0');
 const rings=[];
 for(const r of [1.83,1.91,4.36]){
  const ring=add(new T.RingGeometry(r,r+.026,128),flat('#8ae4ff'),0,.005,0);ring.rotation.x=-Math.PI/2;rings.push(ring)
 }
 const rim=new T.DirectionalLight(0xff9878,3.45);rim.position.set(3,4,-5);root.add(rim);
 const fill=new T.DirectionalLight(0x76ceff,1.51);fill.position.set(-4,1,-2);root.add(fill);
 const bars=[];
 for(const sign of [-1,1])for(let i=0;i<10;i++){
  const o=add(cube,flat(i%2?'#ffb29d':'#8efaff'),sign*(2.23+i*.202),0,-3.23);
  o.scale.set(.118,1,.076);bars.push(o);
 }
 return {root,update(t,bpm){
  const beat=t*bpm/60;
  bars.forEach((o,i)=>{o.scale.y=.16+.51*(.5+.5*Math.cos(beat*Math.PI*2-i*.5))+.34*(.5+.5*Math.sin(i*1.8+beat*2.2));o.position.y=.22+o.scale.y/2});
  rings.forEach((o,i)=>o.material.color.set(i===1?'#ff9ebc':'#84edff').multiplyScalar(.77+.22*Math.cos(beat*2*Math.PI-i*.51)));
 },dispose(){root.removeFromParent();city.dispose();for(const o of [...textures,...geos,...mats])o.dispose()}};
}
