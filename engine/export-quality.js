// Final dimensions are independent of the preview and device pixel ratio.
const modes = {
 preview:[720,6,10], social:[1080,16,24], ultra:[1440,24,36], master:[2160,45,68]
};
export function outputPlan(mode,tall,fps,ssaa=false){
 if(!Object.hasOwn(modes,mode)||![30,60].includes(fps))throw Error('Pilihan ekspor tidak valid');
 const [h,low,high]=modes[mode],w=h*16/9;
 const [width,height]=tall?[h,w]:[w,h];
 const scale=ssaa?1.5:1;
 const level=h===720?'20':h===1080?(fps===30?'28':'2a'):h===1440?(fps===30?'32':'33'):(fps===30?'33':'34');
 return {width,height,renderWidth:width*scale,renderHeight:height*scale,fps,
  bitrate:(fps===30?low:high)*1e6,level};
}
export async function selectEncoder(plan,encoder){
 const {width,height,fps,bitrate,level}=plan;
 for(const profile of ['6400','4d00','4200']){
  const config={codec:'avc1.'+profile+level,width,height,bitrate,framerate:fps};
  if((await encoder.isConfigSupported(config)).supported)return config;
 }
 throw Error('H.264 tidak tersedia untuk ukuran ini. Coba 30 fps atau resolusi lebih kecil.');
}

// Apply the same luma correction to RGB. Protect flat regions and high-contrast outlines.
export function sharpenPixels(data,w,h,luma){
 for(let i=0,j=0;i<luma.length;i++,j+=4)
  luma[i]=(54*data[j]+183*data[j+1]+19*data[j+2])>>8;
 for(let y=1;y<h-1;y++)for(let i=y*w+1;i<(y+1)*w-1;i++){
  const a=luma[i-1],b=luma[i+1],c=luma[i-w],d=luma[i+w],v=luma[i];
  const span=Math.max(v,a,b,c,d)-Math.min(v,a,b,c,d);
  if(span<5||span>=128)continue;
  const gain=.32*Math.min(1,(128-span)/72,(span-4)/16);
  const delta=Math.round(Math.max(-6,Math.min(6,gain*(v-(a+b+c+d)*.25))));
  const j=i*4;
  data[j]+=delta;data[j+1]+=delta;data[j+2]+=delta;
 }
}

export function frameSource(canvas,{width,height},sharpen){
 if(!sharpen&&width===canvas.width&&height===canvas.height)return ()=>canvas;
 const dst=document.createElement('canvas');
 dst.width=width;dst.height=height;
 const ctx=dst.getContext('2d',{alpha:false,willReadFrequently:sharpen});
 if(!ctx)throw Error('Memori kanvas tidak cukup. Nonaktifkan filter ekspor.');
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 const luma=sharpen?new Uint8Array(width*height):null;
 return ()=>{
  ctx.drawImage(canvas,0,0,width,height);
  if(sharpen){
   const image=ctx.getImageData(0,0,width,height);
   sharpenPixels(image.data,width,height,luma);
   ctx.putImageData(image,0,0);
  }
  return dst;
 };
}

// Revisit visible objects when a location changes. Restore shared textures after export.
export function exportDetails(renderer,plan){
 const textures=new Map(),shadows=new Map();
 const anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const target=Math.min(renderer.capabilities.maxTextureSize,Math.min(plan.width,plan.height)>=1440?4096:2048);
 function resize(s,x,y){
  s.map?.dispose();s.map=null;s.mapSize.set(x,y);s.needsUpdate=true;
 }
 return {
  apply(scene){
   scene.traverseVisible(o=>{
    const s=o.shadow;
    if(o.isDirectionalLight&&o.castShadow&&s&&!shadows.has(s)&&s.mapSize.x===s.mapSize.y&&s.mapSize.x<target){
     shadows.set(s,s.mapSize.clone());resize(s,target,target);
    }
    if(!o.material)return;
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
     const t=m?.map;
     if(!t||t.isRenderTargetTexture||!t.generateMipmaps||t.anisotropy>=anisotropy)continue;
     textures.set(t,t.anisotropy);t.anisotropy=anisotropy;t.needsUpdate=true;
    }
   });
  },
  restore(){
   textures.forEach((value,t)=>{t.anisotropy=value;t.needsUpdate=true});
   shadows.forEach(({x,y},s)=>resize(s,x,y));
   textures.clear();shadows.clear();
  }
 };
}
