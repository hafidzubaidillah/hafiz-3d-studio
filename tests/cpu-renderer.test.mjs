import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import * as T from 'three';
register('./three-cdn-loader.mjs',import.meta.url);
const {chooseRenderer}=await import('../engine/cpu-renderer.js');
function target(){
 const ctx={createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(4*width*height)}),putImageData(image){this.image=image}};
 return {getContext:name=>name==='2d'?ctx:null};
}
test('Retries GL without MSAA before falling back to CPU',()=>{
 const calls=[];
 const canvas={getContext:(type,opts)=>{
  calls.push(type);return !opts.antialias&&type==='webgl2'?{}:null;
 }};
 const r=chooseRenderer(canvas,class{constructor(opts){this.options=opts}});
 assert.deepEqual(calls,['webgl2','webgl','webgl2']);
 assert.equal(r.options.antialias,false);
 assert.equal(r.options.preserveDrawingBuffer,true);
});
test('CPU depth, back face culling, animated transforms and near clipping',()=>{
 const r=chooseRenderer(target()),s=new T.Scene(),c=new T.PerspectiveCamera(60,1,.1,10);
 r.setSize(32,32);assert.equal(r.isCPU,true);
 const square=(color,z)=>{
  const o=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({color}));
  o.position.z=z;s.add(o);return o;
 };
 const pixel=()=>{r.render(s,c);return [...r.frame.data.slice(2112,2115)]};
 const red=square(0xff0000,-1);square(0x00ff00,-2);
 assert.deepEqual(pixel(),[255,0,0]);
 red.rotation.y=Math.PI;assert.deepEqual(pixel(),[0,255,0]);
 red.rotation.y=.6;red.position.z=-.25;assert.deepEqual(pixel(),[255,0,0]);
 red.position.z=2;assert.deepEqual(pixel(),[0,255,0]);
});
test('CPU samples textures and blends overlays over the previous view',()=>{
 const r=chooseRenderer(target()),s=new T.Scene(),c=new T.OrthographicCamera(-1,1,1,-1,0,2);
 r.setSize(8,8);c.position.z=1;
 r.clear(new T.Color(0x0000ff));r.autoClear=false;
 const map=new T.DataTexture(new Uint8Array([255,0,0,255]),1,1);
 s.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map,opacity:.5,transparent:true,depthTest:false})));
 r.render(s,c);
 for(let i=0;i<r.frame.data.length;i+=4){
  const [red,green,blue,alpha]=r.frame.data.slice(i,i+4);
  // Linear-to-sRGB conversion may round a half-intensity channel either way.
  assert.ok(Math.abs(red-127.5)<=.5&&green===0&&Math.abs(blue-127.5)<=.5&&alpha===255);
 }
});
