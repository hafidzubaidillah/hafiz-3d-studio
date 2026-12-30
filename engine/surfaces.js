import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// Shared procedural maps. Repeat in object space so animated props keep their grain.
const maps=new Map();
const types=['wood','planks','plaster','tile','fabric','ceramic','metal','glass','plain'];
// A linear, seamless gloss field independent of base colour and height.
export function grainRoughness(){
 if(maps.has('grain'))return maps.get('grain');
 const n=128,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=2*Math.PI*x/n,v=2*Math.PI*y/n;
  const grain=Math.sin(4*u+2*Math.sin(3*v))*.45+Math.sin(9*v+u)*.3+Math.cos(17*u-23*v)*.25;
  data.fill(Math.round(209+45*grain),4*(y*n+x),4*(y*n+x+1));
 }
 const map=new T.DataTexture(data,n,n);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
 map.needsUpdate=true;maps.set('grain',map);return map;
}
function texture(kind){
 if(maps.has(kind))return maps.get(kind);
 const n=512,buf=new Uint8Array(n*n*4);
 let seed=937;
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const pi=2*Math.PI,s=Math.sin;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/n,noise=rand()-.5,i=(y*n+x)*4;
  let l=1;
  if(kind==='wood'||kind==='planks'){
   const board=kind==='planks',row=Math.floor(4*v),k=board?row*.93:0;
   const a=pi*u+k,b=pi*v;
   const wave=1.3*s(a+2*s(b))+.51*s(3*a+5*b)+.18*s(7*a+8*b);
   const grain=pi*24*v+wave+1.25*s(3*b);
   l=.84+.052*s(grain)+.04*s(3*grain)+.035*s(grain*5+wave)+.075*s(4*b+wave*.31)+.07*noise;
   l-=.145*Math.pow(.5+.5*s(grain+wave),8);
   if(board){
    l-=row*.022;
    if(y%128<2||(x+row*137)%512<2)l*=.58;
   }
  }else if(kind==='plaster')l=.91+noise*.17+.025*s(15*pi*u)*s(11*pi*v);
  else if(kind==='tile')l=x<4||y<4?.54:.96+noise*.05;
  else if(kind==='fabric')l=.81+.08*s(64*pi*u)+.08*s(64*pi*v)+noise*.055;
  buf[i]=buf[i+1]=buf[i+2]=Math.round(255*Math.min(l,1));buf[i+3]=255;
 }
 const map=new T.DataTexture(buf,n,n);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=2;
 map.needsUpdate=true;maps.set(kind,map);return map;
}

// Neutral studio reflection probe; no network or per-frame cube camera.
let probe;
function reflection(){
 if(probe)return probe;
 const faces=Array.from({length:6},(_,i)=>{
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,128);
  for(const [p,color] of [[0,'#96b7dc'],[.49,'#e2eaf3'],[.51,'#425468'],[1,'#ae886a']])g.addColorStop(p,color);
  ctx.fillStyle=i===2?'#daeaff':i===3?'#ae886a':g;ctx.fillRect(0,0,128,128);
  if(i!==2&&i!==3){
   ctx.fillStyle='#fffdf4';
   for(const x of [19,40,61])ctx.fillRect(x,18,17,36);
   ctx.fillStyle='#303f52';ctx.fillRect(94,5,14,70);
  }
  return c;
 });
 probe=new T.CubeTexture(faces);probe.colorSpace=T.SRGBColorSpace;probe.needsUpdate=true;return probe;
}
function infer(o){
 if(o.type!=='box')return 'plain';
 const [w,h,d]=o.size??[1,1,1],c=new T.Color(o.color??0xaaaaaa);
 const warm=c.r>1.19*c.g&&c.g>1.25*c.b;
 if(h<.45&&Math.min(w,d)>3&&o.position?.[1]<=.05)
  return warm?'planks':Math.abs(c.r-c.b)<.13?'tile':'plain';
 if(h>1.3&&Math.max(w,d)>6&&Math.min(w,d)<.5)return 'plaster';
 if(warm&&w>.66&&((d>.26&&h<.34)||(h>.52&&d<.2)))return 'wood';
 if(h>.46&&Math.max(w,d)<.145&&c.b>c.r*1.4)return 'metal';
 return 'plain';
}
// A local contact patch sits on the authored support plane. Shared alpha map.
let contactMap;
function addContact(parent,patch){
 const {at,width,depth,opacity=.42}=patch??{};
 if(!Array.isArray(at)||at.length!==3||!at.every(v=>Number.isFinite(v)&&Math.abs(v)<=1000)||
    ![width,depth].every(v=>Number.isFinite(v)&&v>0&&v<=1000)||
    !Number.isFinite(opacity)||opacity<0||opacity>1)throw Error('Invalid contact shadow');
 if(!contactMap){
  const n=96,bytes=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const r2=((x+.5)*2/n-1)**2+((y+.5)*2/n-1)**2;
   const i=4*(y*n+x);
   bytes[i]=bytes[i+1]=bytes[i+2]=255;
   bytes[i+3]=Math.round(255*Math.max(0,1-r2)**3);
  }
  contactMap=new T.DataTexture(bytes,n,n);
  contactMap.magFilter=contactMap.minFilter=T.LinearFilter;contactMap.needsUpdate=true;
 }
 const plane=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({
  color:0x201825,map:contactMap,transparent:true,opacity,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,toneMapped:false}));
 plane.rotation.x=-Math.PI/2;plane.position.set(...at);plane.position.y+=.002;
 plane.userData.contactPatch=true;plane.renderOrder=-1;
 parent.add(plane);
}
export function markSurfaces(group,items=[]){
 items.forEach((o,i)=>{
  const child=group.children[i];
  if(o.type==='group'){
   markSurfaces(child,o.children);
   if(o.contactShadows!==undefined){
    if(!Array.isArray(o.contactShadows)||o.contactShadows.length>12)throw Error('Invalid contact shadows');
    for(const patch of o.contactShadows)addContact(child,patch);
   }
  }
  else if(o.type==='text')child.userData.surface='plain';
  else child.userData.surface=o.finish==='clearPlastic'?'plain':types.includes(o.surface)?o.surface:infer(o);
 });
}
function scaleUV(g,kind){
 if(g.type!=='BoxGeometry')return;
 const {width:w,height:h,depth:d}=g.parameters;
 const uv=g.attributes.uv;
 const [sx,sy]=kind==='planks'?[4,2]:kind==='wood'?[2.4,1.4]:kind==='tile'?[.8,.8]:kind==='fabric'?[.45,.45]:[1.6,1.6];
 for(let i=0;i<uv.count;i++){
  const side=Math.floor(i/(uv.count/3));
  uv.setXY(i,uv.getX(i)*(side===0?d:w)/sx,uv.getY(i)*(side===1?d:h)/sy);
 }
 uv.needsUpdate=true;
}
function glassRim(shader){
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5);
  diffuseColor.a=mix(diffuseColor.a,.94,rim);
  outgoingLight=mix(outgoingLight,vec3(.56,.89,1.)*(.25+outgoingLight),rim*.75);
  #include <opaque_fragment>`);
}
export function finishSurfaces(root,enabled){
 root.traverse(o=>{
  const k=o.userData.surface;
  const finish=o.userData.finish;
  if(!o.isMesh||!k||(k==='plain'&&!finish))return;
  const m=o.material;
  if(!o.userData.baseSurface){
   o.userData.surfaceShadow=o.castShadow;
   o.userData.baseSurface={roughnessMap:m.roughnessMap,onBeforeCompile:m.onBeforeCompile,roughness:m.roughness,metalness:m.metalness,transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite,envMap:m.envMap,envMapIntensity:m.envMapIntensity,map:m.map,bumpMap:m.bumpMap,bumpScale:m.bumpScale};
   scaleUV(o.geometry,k);
  }
  Object.assign(m,o.userData.baseSurface);
  o.castShadow=o.userData.surfaceShadow;
  if(enabled){
   if(o.geometry.attributes.uv&&!m.roughnessMap&&k!=='glass'&&finish!=='clearPlastic'&&k!=='plain')
    m.roughnessMap=grainRoughness();
   if(k==='plain'){
    const strength={steel:.84,brass:.78,enamel:.52,ceramic:.46,plastic:.22,clearPlastic:.49}[finish];
    if(finish==='clearPlastic')m.onBeforeCompile=glassRim;
    if(strength){m.envMap=reflection();m.envMapIntensity=strength}
   }else if(['wood','planks','tile','fabric','plaster'].includes(k)){
    m.map=texture(k);m.bumpMap=m.map;m.bumpScale=k==='plaster'?.006:k==='tile'?.009:.005;
    m.roughness=({wood:.47,planks:.56,plaster:.95,fabric:.94,tile:.31})[k];
   }else{
    m.envMap=reflection();m.envMapIntensity=k==='metal'?1.1:.85;
    m.roughness=k==='ceramic'?.25:k==='metal'?.2:.085;
    m.metalness=k==='metal'?.83:k==='glass'?.22:0;
    if(k==='glass'){m.onBeforeCompile=glassRim;m.transparent=true;m.opacity=.4;m.depthWrite=false;o.castShadow=false}
   }
  }
  m.needsUpdate=true;
 });
}
