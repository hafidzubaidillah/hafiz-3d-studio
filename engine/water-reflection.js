import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {CpuRenderer} from './cpu-renderer.js?v=5.3.69';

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
