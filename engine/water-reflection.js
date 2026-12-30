import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {CpuRenderer} from './cpu-renderer.js?v=5.3.74';

// Project the posed scene straight into the pool's UV square. The virtual eye
// is reflected across the mean water level. Its off-axis near plane cuts away
// submerged geometry. The same small RGBA buffer serves CPU and WebGL.
export function reflectionPass(){
 const mirror=new T.PerspectiveCamera(),eye=new T.Vector3(),target=new T.Vector3();
 mirror.up.set(0,0,1);
 const context={
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(4*width*height)}),
  putImageData(){}
 };
 const renderer=new CpuRenderer({getContext:()=>context});
 return (scene,camera,center,r,n)=>{
  camera.getWorldPosition(eye);
  const [x,y,z]=center,h=eye.y-y;
  if(h<.025)return null;
  if(renderer.frame?.width!==n)renderer.setSize(n,n);
  mirror.position.set(eye.x,y-h,eye.z);
  mirror.lookAt(target.set(eye.x,y,eye.z));
  mirror.layers.mask=camera.layers.mask;
  const near=h+.004,k=near/h;
  mirror.projectionMatrix.makePerspective(
   (x-r-eye.x)*k,(x+r-eye.x)*k,(z+r-eye.z)*k,(z-r-eye.z)*k,near,h+Math.max(20,camera.far));
  mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
  renderer.render(scene,mirror);
  return {pixels:renderer.frame.data,eye};
 };
}

// The mirror contains visible geometry, not mathematical point lights.
// Evaluate their specular lobes separately in world space.
export function fresnelWater(cosine){
 const a=1-Math.max(0,Math.min(1,cosine));
 return .02037+.97963*a*a*a*a*a;
}
export function poolLights(scene,level){
 const lights=[];
 function add(l){
  if(l.intensity<=0)return;
  const p=l.getWorldPosition?l.getWorldPosition(new T.Vector3()):l.position.clone();
  if(l.isDirectionalLight)p.sub(l.target.getWorldPosition(new T.Vector3())).normalize();
  else p.y-=level;
  if(p.y<=0)return;
  const {r,g,b}=l.color;
  lights.push({x:p.x,y:p.y,z:p.z,r,g,b,point:!!l.isPointLight,shadow:l.castShadow,
   power:l.intensity,range2:l.distance?l.distance*l.distance:Infinity});
 }
 if(scene.userData.directSources)scene.userData.directSources.forEach(add);
 else scene.traverseVisible(l=>{
  // Exclude camera-relative fill and rim lights from legacy shots.
  if(l.isPointLight||(l.isDirectionalLight&&l.castShadow))add(l);
 });
 return lights;
}

// Linear irradiance and specular radiance, reused per texel. The local wave
// normal perturbs the mirror direction as well as the highlight.
export function waterLight(out,lights,x,z,vx,vy,vz,nx,nz,u=.5,v=.5){
 const ny=1/Math.sqrt(1+nx*nx+nz*nz);
 nx*=ny;nz*=ny;
 const ndv=Math.max(0,nx*vx+ny*vy+nz*vz);
 const rx=2*ndv*nx-vx,ry=2*ndv*ny-vy,rz=2*ndv*nz-vz;
 let red=0,green=0,blue=0,glowR=0,glowG=0,glowB=0;
 for(let i=0;i<lights.length;i++){
  const l=lights[i];
  let dx=l.x,dy=l.y,dz=l.z,power=l.power;
  if(l.point){
   dx-=x;dz-=z;
   const d2=dx*dx+dy*dy+dz*dz;
   if(d2>=l.range2)continue;
   const inv=1/Math.sqrt(d2),fall=1-(d2/l.range2)**2;
   dx*=inv;dy*=inv;dz*=inv;
   power*=fall*fall/Math.max(.01,d2);
  }
  if(l.mask)power*=transmission(l.mask,u,v);
  const diffuse=power*Math.max(0,dx*nx+dy*ny+dz*nz)/Math.PI;
  red+=l.r*diffuse;green+=l.g*diffuse;blue+=l.b*diffuse;
  const alignment=Math.max(0,1-(dx*rx+dy*ry+dz*rz));
  const highlight=power/(1+alignment*(l.point?52:110))**2;
  glowR+=l.r*highlight;glowG+=l.g*highlight;glowB+=l.b*highlight;
 }
 out[0]=red;out[1]=green;out[2]=blue;
 out[3]=glowR;out[4]=glowG;out[5]=glowB;
 return fresnelWater(ndv);
}

// Coarse per-pool visibility for large opaque obstacles. Test the ray in each
// box's local space so a rotated wall doesn't cast an axis-aligned shadow.
const cells=32,stride=cells+1;
export function waterShadows(scene,lights,[cx,y,cz],r){
 if(!lights.length)return;
 const blockers=[],size=new T.Vector3();
 scene.traverseVisible(o=>{
  if(!o.castShadow||o.isInstancedMesh||o.geometry?.type!=='BoxGeometry'||
     o.material?.transparent||o.material?.visible===false)return;
  const g=o.geometry;
  if(!g.boundingBox)g.computeBoundingBox();
  const world=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
  if(world.max.y<=y+.016)return;
  world.getSize(size);
  const area=Math.max(size.x*size.y,size.x*size.z,size.y*size.z);
  if(area<.025)return;
  blockers.push({area,box:g.boundingBox,inverse:o.matrixWorld.clone().invert()});
 });
 if(!blockers.length)return;
 blockers.sort((a,b)=>b.area-a.area);
 blockers.length=Math.min(32,blockers.length);
 const origin=new T.Vector3(),to=new T.Vector3(),ray=new T.Ray(),hit=new T.Vector3();
 for(const l of lights){
  if(!l.shadow)continue;
  l.mask=new Uint8Array(stride*stride);
  for(let j=0;j<=cells;j++)for(let i=0;i<=cells;i++){
   origin.set(cx+r*(2*i/cells-1),y+.012,cz+r*(1-2*j/cells));
   if(l.point)to.set(l.x,y+l.y,l.z);
   else to.set(l.x,l.y,l.z).multiplyScalar(120).add(origin);
   for(const b of blockers){
    ray.origin.copy(origin).applyMatrix4(b.inverse);
    ray.direction.copy(to).applyMatrix4(b.inverse).sub(ray.origin);
    if(ray.intersectBox(b.box,hit)&&hit.distanceToSquared(ray.origin)<ray.direction.lengthSq()){
     l.mask[j*stride+i]=1;break;
    }
   }
  }
 }
}
function transmission(m,u,v){
 const x=u*cells,z=v*cells,i=Math.floor(x),j=Math.floor(z),a=x-i,b=z-j,k=j*stride+i;
 return 1-((1-a)*m[k]+a*m[k+1])*(1-b)-((1-a)*m[k+stride]+a*m[k+stride+1])*b;
}
