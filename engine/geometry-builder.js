import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
// Rounded boxes retain the original bounding dimensions and UVs.
function roundedBox(s,r){
 const g=new T.BoxGeometry(...s,6,6,6),p=g.attributes.position;
 const h=s.map(x=>x/2-r),v=new T.Vector3(),c=new T.Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);c.set(T.MathUtils.clamp(v.x,-h[0],h[0]),T.MathUtils.clamp(v.y,-h[1],h[1]),T.MathUtils.clamp(v.z,-h[2],h[2]));
  v.sub(c).normalize().multiplyScalar(r).add(c);p.setXYZ(i,v.x,v.y,v.z);
 }
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
const vec=(v,d)=>{v=v??d;if(!Array.isArray(v)||v.length!==3||v.some(x=>!Number.isFinite(x)||Math.abs(x)>1000))throw Error('Invalid vector');return v};
export function buildObjects(items=[]){if(!Array.isArray(items))throw Error('objects must be array');const root=new T.Group();let count=0;function add(o,parent,depth){if(!o||++count>1000||depth>12)throw Error('Object limit');let m;if(o.type==='group'){m=new T.Group();if(!Array.isArray(o.children))throw Error('Missing children');for(const c of o.children)add(c,m,depth+1)}else{const s=vec(o.size,[1,1,1]);if(s.some(x=>x<=0))throw Error('Invalid size');let g;switch(o.type){case 'box':{const stylized=new URLSearchParams(location.search).get('world')!=='off';const radius=Math.min(...s)*.12;g=stylized&&Math.min(...s)>=.08?roundedBox(s,radius):new T.BoxGeometry(...s);break;}case 'sphere':g=new T.SphereGeometry(.5,24,16);g.scale(...s);break;case 'cylinder':g=new T.CylinderGeometry(.5,.5,1,24);g.scale(...s);break;case 'cone':g=new T.ConeGeometry(.5,1,24);g.scale(...s);break;default:throw Error('Unknown object type: '+o.type)}if(o.color!==undefined&&!/^#[0-9a-f]{6}$/i.test(o.color))throw Error('Invalid color');m=new T.Mesh(g,new T.MeshStandardMaterial({color:o.color||'#aaaaaa',roughness:new URLSearchParams(location.search).get('world')==='off'?.7:.92}));m.castShadow=m.receiveShadow=true}m.position.set(...vec(o.position,[0,0,0]));m.rotation.set(...vec(o.rotation,[0,0,0]));if(o.id!==undefined){if(typeof o.id!=='string'||! /^[a-zA-Z0-9_-]{1,80}$/.test(o.id))throw Error('Invalid object ID');m.name=o.id}parent.add(m)}try{for(const o of items)add(o,root,0);return root}catch(e){disposeObjects(root);throw e}}
export function disposeObjects(root){root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});root.removeFromParent()}
