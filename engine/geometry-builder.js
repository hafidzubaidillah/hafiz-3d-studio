import {leafGeometry} from './foliage.js?v=5.3.57';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
// Rounded boxes retain the original bounding dimensions and UVs.
function roundedBox(s,r){
 // Cluster samples around the edge instead of stretching a bevel across a long face.
 const g=new T.BoxGeometry(...s,5,5,5),p=g.attributes.position,n=g.attributes.normal;
 const core=s.map(x=>x/2-r),v=new T.Vector3(),c=new T.Vector3(),delta=new T.Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  for(let k=0;k<3;k++){
   const x=v.getComponent(k),slot=Math.round(2.5*(1-2*Math.abs(x)/s[k]));
   v.setComponent(k,Math.sign(x)*(core[k]+r*[1,.41421356237,0][slot]));
   c.setComponent(k,Math.sign(x)*core[k]);
  }
  delta.subVectors(v,c).normalize();
  v.copy(c).addScaledVector(delta,r);
  p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,delta.x,delta.y,delta.z);
  const x=v.x/s[0],y=v.y/s[1],z=v.z/s[2],face=Math.floor(i*6/p.count);
  g.attributes.uv.setXY(i,.5+[-z,z,x,x,x,-x][face],.5+[y,y,-z,z,y,y][face]);
 }
 g.computeBoundingBox();g.computeBoundingSphere();return g;
}
const vec=(v,d)=>{v=v??d;if(!Array.isArray(v)||v.length!==3||v.some(x=>!Number.isFinite(x)||Math.abs(x)>1000))throw Error('Invalid vector');return v};

// Physical signage: local +Z faces the viewer, size is XYZ (Z reserved).
function textMesh(o,s){
 if(typeof o.text!=='string'||!o.text.trim()||o.text.length>160||o.text.split('\n').length>4)throw Error('Invalid label text');
 for(const k of ['color','background'])if(o[k]!==undefined&&!/^#[0-9a-f]{6}$/i.test(o[k]))throw Error('Invalid label color');
 const ratio=s[0]/s[1];if(ratio<.125||ratio>16)throw Error('Label aspect ratio');
 const c=document.createElement('canvas');c.width=Math.max(64,Math.round(1024*Math.min(1,ratio)));c.height=Math.max(64,Math.round(1024*Math.min(1,1/ratio)));
 const x=c.getContext('2d');if(o.background){x.fillStyle=o.background;x.fillRect(0,0,c.width,c.height)}
 const lines=o.text.split('\n');let fs=Math.floor(c.height*.8/lines.length);
 const font=()=>{x.font='bold '+fs+'px sans-serif'};font();while(fs>4&&lines.some(l=>x.measureText(l).width>c.width*.9)){fs--;font()}
 x.fillStyle=o.color||'#ffffff';x.textAlign='center';x.textBaseline='middle';lines.forEach((l,i)=>x.fillText(l,c.width/2,c.height/2+(i-(lines.length-1)/2)*fs*1.15));
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(s[0],s[1]),new T.MeshBasicMaterial({map,transparent:!o.background,alphaTest:o.background?0:.1,side:T.FrontSide,toneMapped:false}));m.userData.labelTexture=map;return m;
}
// Authored in local world units, so hinge origins never move when profiles change.
const finishes={
 clearPlastic:{transparent:true,opacity:.34,depthWrite:false,roughness:.16,metalness:0},
 enamel:{roughness:.27,metalness:.18}, brass:{roughness:.3,metalness:.52},
 steel:{roughness:.36,metalness:.45}, rubber:{roughness:.96,metalness:0},
 ceramic:{roughness:.22,metalness:0}, plastic:{roughness:.54,metalness:.03}
};
function surface(o){
 if(o.finish!==undefined&&(typeof o.finish!=='string'||!Object.hasOwn(finishes,o.finish)||['group','text'].includes(o.type)))
  throw Error('Invalid material finish');
 if(o.edgeRadius!==undefined&&(o.type!=='box'||!Number.isFinite(o.edgeRadius)||o.edgeRadius<0))throw Error('Invalid edge radius');
 if(o.opacity!==undefined&&(o.finish!=='clearPlastic'||!Number.isFinite(o.opacity)||o.opacity<=0||o.opacity>1))
  throw Error('Invalid clear plastic opacity');
 if(o.finish==='clearPlastic'){
  if(o.surface!==undefined&&o.surface!=='plain')throw Error('Use plain surface for clear plastic');
  return {...finishes.clearPlastic,opacity:o.opacity??.34};
 }
 return finishes[o.finish];
}
function curved(o){
 const positive=x=>Number.isFinite(x)&&x>0&&x<=1000;
 const points=(a,n)=>{
  if(!Array.isArray(a)||a.length<2||a.length>32||a.some((v,i)=>
   !Array.isArray(v)||v.length!==n||v.some(x=>!Number.isFinite(x)||Math.abs(x)>1000)||
   (i&&v.every((x,j)=>x===a[i-1][j]))))throw Error('Invalid curve points');
 };
 if(o.size!==undefined)throw Error('Use local curve dimensions instead of size');
 if(o.type==='lathe'){
  const p=o.profile;points(p,2);
  if(p.some(v=>v[0]<0)||!p.some(v=>v[0]>0)||p.every(v=>v[1]===p[0][1]))throw Error('Invalid lathe profile');
  return new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),40);
 }
 if(!positive(o.radius))throw Error('Invalid tube radius');
 if(o.type==='torus'){
  if(!positive(o.majorRadius)||o.majorRadius<=o.radius)throw Error('Invalid ring radius');
  return new T.TorusGeometry(o.majorRadius,o.radius,10,48);
 }
 points(o.path,3);
 const curve=new T.CatmullRomCurve3(o.path.map(v=>new T.Vector3(...v)));
 return new T.TubeGeometry(curve,Math.max(8,4*(o.path.length-1)),o.radius,10,false);
}

export function buildObjects(items=[]){if(!Array.isArray(items))throw Error('objects must be array');const root=new T.Group();let count=0,labels=0;function add(o,parent,depth){if(!o||++count>2000||depth>12)throw Error('Object limit');const finish=surface(o);let m;if(o.type==='group'){m=new T.Group();if(!Array.isArray(o.children))throw Error('Missing children');for(const c of o.children)add(c,m,depth+1)}else{const s=vec(o.size,[1,1,1]);if(s.some(x=>x<=0))throw Error('Invalid size');if(o.type==='text'){if(++labels>64)throw Error('Label limit');m=textMesh(o,s)}else{let g;switch(o.type){
 case 'leaf':g=leafGeometry();g.scale(...s);break;
 case 'lathe':case 'torus':case 'tube':g=curved(o);break;
 case 'box':{const stylized=new URLSearchParams(location.search).get('world')!=='off';const width=Math.min(...s);
 const radius=o.edgeRadius??(stylized&&width>=.08?width*.055:0);
 if(radius>width/2)throw Error('Edge radius exceeds half the thickness');
 g=radius?roundedBox(s,radius):new T.BoxGeometry(...s);break;}case 'sphere':g=new T.SphereGeometry(.5,24,16);g.scale(...s);break;case 'cylinder':g=new T.CylinderGeometry(.5,.5,1,24);g.scale(...s);break;case 'cone':g=new T.ConeGeometry(.5,1,24);g.scale(...s);break;default:throw Error('Unknown object type: '+o.type)}if(o.color!==undefined&&!/^#[0-9a-f]{6}$/i.test(o.color))throw Error('Invalid color');m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:o.type==='leaf',color:o.color||(o.type==='leaf'?'#549849':'#aaaaaa'),roughness:new URLSearchParams(location.search).get('world')==='off'?.7:.92,...finish}));if(finish)m.userData.finish=o.finish;if(o.finish==='clearPlastic')m.material.userData.clearShell=true;m.castShadow=o.finish!=='clearPlastic';m.receiveShadow=true}}m.position.set(...vec(o.position,[0,0,0]));m.rotation.set(...vec(o.rotation,[0,0,0]));if(o.id!==undefined){if(typeof o.id!=='string'||! /^[a-zA-Z0-9_-]{1,80}$/.test(o.id))throw Error('Invalid object ID');m.name=o.id}parent.add(m)}try{for(const o of items)add(o,root,0);return root}catch(e){disposeObjects(root);throw e}}
export function disposeObjects(root){const geometries=new Set();root.traverse(o=>{o.userData?.labelTexture?.dispose();if(o.geometry)geometries.add(o.geometry);o.material?.dispose()});for(const g of geometries)g.dispose();root.removeFromParent()}

// Deduplicate only immutable, byte-identical finished geometry within one project.
// Box UVs may be changed when surfaces are toggled, so exclude boxes for now.
export function optimizeGeometry(root){
 const buckets=new Map();let meshes=0,reused=0;
 const arrays=g=>[g.index?.array,...Object.keys(g.attributes).sort().map(k=>g.attributes[k].array)].filter(Boolean);
 const equal=(a,b)=>{const aa=arrays(a),bb=arrays(b);return aa.length===bb.length&&aa.every((v,i)=>v.length===bb[i].length&&v.every((n,j)=>n===bb[i][j]))};
 root.traverse(o=>{
  if(!o.isMesh||o.userData.labelTexture)return;
  meshes++;const g=o.geometry;
  if(!['SphereGeometry','CylinderGeometry','ConeGeometry'].includes(g.type))return;
  const a=arrays(g);let hash=2166136261;
  for(const v of a){const bytes=new Uint8Array(v.buffer,v.byteOffset,v.byteLength);for(const b of bytes)hash=Math.imul(hash^b,16777619)}
  const key=g.type+':'+hash;const list=buckets.get(key)||[];
  const same=list.find(x=>equal(x,g));
  if(same){o.geometry=same;g.dispose();reused++}else{list.push(g);buckets.set(key,list)}
 });
 return {meshes,reused};
}
