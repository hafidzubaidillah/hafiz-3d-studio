import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {outputPlan,selectEncoder,sharpenPixels,exportDetails} from '../engine/export-quality.js';
test('portrait, landscape, sampling and bitrates',()=>{
 for(const [m,h] of Object.entries({preview:720,social:1080,ultra:1440,master:2160})){
  for(const fps of [30,60]){
   const a=outputPlan(m,true,fps,true),b=outputPlan(m,false,fps);
   assert.deepEqual([a.width,a.height],[h,h*16/9]);
   assert.equal(a.height,b.width);assert.equal(a.renderWidth,1.5*h);
   assert.equal(b.renderHeight,h);
  }
 }
 assert.equal(outputPlan('social',false,30).bitrate,16e6);
 assert.equal(outputPlan('social',false,60).bitrate,24e6);
 assert.throws(()=>outputPlan('bad',true,30));assert.throws(()=>outputPlan('social',true,120));
});
test('negotiate profile without silently changing dimensions',async()=>{
 const plan=outputPlan('master',true,60);
 const c=await selectEncoder(plan,{isConfigSupported:q=>({supported:q.codec==='avc1.4d0034'})});
 assert.equal(c.height,3840);assert.equal(c.framerate,60);
 await assert.rejects(selectEncoder(plan,{isConfigSupported:()=>({supported:false})}));
});
test('protect flat areas, alpha and hard edges',()=>{
 for(const value of [100,136,255]){
  const pixels=new Uint8ClampedArray(36).fill(100);
  pixels.fill(value,16,19);
  sharpenPixels(pixels,3,3,new Uint8Array(9));
  assert.equal(pixels[19],100);assert.equal(pixels[16],value===136?142:value);
 }
});
test('restore preview after improving textures and shadows',()=>{
 const sc=new T.Scene(),light=new T.DirectionalLight(),map=new T.Texture();
 light.castShadow=true;sc.add(light,new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({map})));
 const pass=exportDetails({capabilities:{getMaxAnisotropy:()=>4,maxTextureSize:4096}},outputPlan('social',true,30));
 pass.apply(sc);pass.apply(sc);
 assert.equal(map.anisotropy,4);assert.equal(light.shadow.mapSize.x,2048);
 pass.restore();assert.equal(map.anisotropy,1);assert.equal(light.shadow.mapSize.x,512);
});
