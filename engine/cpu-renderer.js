// Canvas2D fallback for browsers without a WebGL context. Use the same posed
// Three scene, cameras and timeline. Clip near-plane intersections before division.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export function chooseRenderer(canvas,Renderer=T.WebGLRenderer){
 for(const antialias of [true,false]){
  const options={antialias,preserveDrawingBuffer:true,alpha:false,depth:true};
  for(const name of ['webgl2','webgl']){
   let context;
   try{context=canvas.getContext(name,options)}catch{continue}
   if(context){
    try{return new Renderer({canvas,context,...options})}
    catch(error){
     // Once a GL context is bound a fresh canvas is required for 2D.
     console.warn('WebGL initialization failed',error);
     const copy=canvas.cloneNode(false);canvas.replaceWith(copy);
     return new CpuRenderer(copy);
    }
   }
  }
 }
 return new CpuRenderer(canvas);
}

const clamp=x=>Math.max(0,Math.min(1,x));
export function uvCoord(t,wrap){
 if(wrap===T.RepeatWrapping)return t-Math.floor(t);
 if(wrap===T.MirroredRepeatWrapping)return 1-Math.abs(t-2*Math.floor(t/2)-1);
 return clamp(t);
}
function nearClip(vertices){
 const out=[];
 let a=vertices.at(-1);
 for(const b of vertices){
  const da=a[2]+a[3],db=b[2]+b[3];
  if((da<0)!==(db<0))out.push(a.map((v,i)=>v+(b[i]-v)*da/(da-db)));
  if(db>=0)out.push(b);
  a=b;
 }
 return out;
}

// Sample local lamps between the corners of large, unmodified planar boxes.
// Bound the extra work for both CPU previews and the water mirror camera.
const grids=new WeakMap();
function lightGrid(g){
 const a=g.parameters;
 if(g.type!=='BoxGeometry'||g.attributes.position.count!==24||
    g.attributes.position.version||g.attributes.uv.version||g.drawRange.count!==Infinity||
    Math.max(a.width,a.height,a.depth)<3)return g;
 if(!grids.has(g)){
  const count=d=>Math.min(32,Math.max(1,Math.ceil(d/.48)));
  grids.set(g,new T.BoxGeometry(a.width,a.height,a.depth,count(a.width),count(a.height),count(a.depth)));
 }
 return grids.get(g);
}

export class CpuRenderer{
 constructor(canvas){
  this.domElement=canvas;
  this.ctx=canvas.getContext('2d',{alpha:false});
  if(!this.ctx)throw Error('Canvas 2D unavailable');
  this.isCPU=true;this.capabilities={isWebGL2:false};this.shadowMap={};
  this.autoClear=true;this.maps=new WeakMap();
 }
 getContext(){return this.ctx}
 setRenderTarget(target){if(target)throw Error('CPU mode requires the canvas target')}
 setSize(w,h){
  const c=this.domElement;c.width=w;c.height=h;
  this.frame=this.ctx.createImageData(w,h);
  this.depth=new Float32Array(w*h);this.clear();
 }
 clearDepth(){this.depth.fill(Infinity)}
 clear(color){
  this.clearDepth();
  const rgb=color?.isColor?color.getHex():0;
  const d=this.frame.data;
  for(let i=0;i<d.length;i+=4){
   d[i]=rgb>>16;d[i+1]=(rgb>>8)&255;d[i+2]=rgb&255;d[i+3]=255;
  }
 }
 texture(map){
  if(!map?.image?.width||!map.image.height)return null;
  let rec=this.maps.get(map);
  if(rec?.version===map.version)return rec.data;
  const image=map.image;
  let data=null;
  try{
   if(image.data&&image.data.length===4*image.width*image.height)data=image;
   else{
    const temp=document.createElement('canvas');
    temp.width=image.width;temp.height=image.height;
    const ctx=temp.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(image,0,0);data=ctx.getImageData(0,0,temp.width,temp.height);
   }
  }catch{/* A cross-origin image cannot be sampled. Use material color. */}
  this.maps.set(map,{version:map.version,data});return data;
 }
 render(scene,camera){
  if(!this.frame)this.setSize(this.domElement.width,this.domElement.height);
  if(this.autoClear)this.clear(scene.background);
  scene.updateMatrixWorld();camera.updateWorldMatrix(true,false);
  const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const frustum=new T.Frustum().setFromProjectionMatrix(vp);
  const list=[];
  scene.traverseVisible(o=>{
   if(!o.isMesh||!o.layers.test(camera.layers)||!o.geometry.attributes.position)return;
   if(o.frustumCulled&&!o.isInstancedMesh&&!frustum.intersectsObject(o))return;
   const g=o.geometry;
   const groups=Array.isArray(o.material)?g.groups:[{start:0,count:Infinity}];
   for(const group of groups){
    const m=Array.isArray(o.material)?o.material[group.materialIndex]:o.material;
    if(!m?.visible||m.opacity<=0)continue;
    list.push({o,m,group});
   }
  });
  list.sort((a,b)=>Number(a.m.transparent)-Number(b.m.transparent)||a.o.renderOrder-b.o.renderOrder);
  const instance=new T.Matrix4(),model=new T.Matrix4(),tint=new T.Color();
  for(const {o,m,group} of list){
   const tex=this.texture(m.map);
   for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    model.copy(o.matrixWorld);tint.copy(m.color??new T.Color());
    if(o.isInstancedMesh){
     o.getMatrixAt(i,instance);model.multiply(instance);
     if(o.instanceColor)tint.multiply(new T.Color().fromBufferAttribute(o.instanceColor,i));
    }
    this.mesh(o,m,group,model,vp,tex,tint.convertLinearToSRGB(),scene.userData.directSources);
   }
  }
  this.ctx.putImageData(this.frame,0,0);
 }
 mesh(o,m,group,model,vp,tex,tint,sources){
  const world=new T.Vector3(),dir=new T.Vector3();
  const g=sources?.some(l=>l.isPointLight&&l.intensity>0)&&group.count===Infinity&&!o.isInstancedMesh
   ?lightGrid(o.geometry):o.geometry;
  const {position,uv,normal}=g.attributes,index=g.index;
  const transform=new T.Matrix4().multiplyMatrices(vp,model);
  const normals=new T.Matrix3().getNormalMatrix(model);
  const p=new T.Vector4(),n=new T.Vector3(),points=new Array(position.count);
  const lit=normal&&!m.isMeshBasicMaterial&&!m.isShaderMaterial;
  const clear=o.userData.finish==='clearPlastic'||(o.userData.surface==='glass'&&m.transparent);
  const shine=clear?.89:({brass:.48,steel:.51,enamel:.37,ceramic:.32,plastic:.15}[o.userData.finish]??0);
  const view=new T.Vector3(),half=new T.Vector3();
  if(shine){
   const eye=new T.Matrix4().copy(vp).invert();
   view.set(0,0,-1).applyMatrix4(eye).sub(new T.Vector3().setFromMatrixPosition(model)).normalize();
   half.set(-.48,.76,.44).add(view).normalize();
  }
  const vertex=i=>{
   if(points[i])return points[i];
   if(o.isSkinnedMesh){
    const v=o.getVertexPosition(i,new T.Vector3());p.set(v.x,v.y,v.z,1);
   }else p.set(position.getX(i),position.getY(i),position.getZ(i),1);
   if(sources&&lit)world.set(p.x,p.y,p.z).applyMatrix4(model);
   p.applyMatrix4(transform);
   let light=1,gloss=0,green=1,blue=1;
   if(lit){
    n.fromBufferAttribute(normal,i).applyNormalMatrix(normals);
    if(sources){
     let r=0,g=0,b=0;
     for(const l of sources){
      dir.copy(l.position);
      let power=l.intensity;
      if(l.isDirectionalLight)dir.sub(l.target.position);
      if(l.isPointLight){
       dir.sub(world);
       const d2=dir.lengthSq();
       power*=Math.max(0,1-(d2/(l.distance*l.distance))**2)**2/Math.max(.01,d2);
      }
      const f=power*Math.max(0,n.dot(dir.normalize()))/Math.PI;
      if(shine&&f>0){
       const spec=Math.max(0,n.dot(half.copy(dir).add(view).normalize()))**(clear?44:24);
       gloss+=shine*spec*Math.min(1.4,power*.32);
      }
      r+=l.color.r*f;g+=l.color.g*f;b+=l.color.b*f;
     }
     if(clear)gloss+=.64*(1-clamp(n.dot(view)))**3;
     gloss=Math.min(1,gloss);
     light=Math.sqrt(r);green=Math.sqrt(g);blue=Math.sqrt(b);
    }else{
    if(shine){
     const rim=(1-clamp(n.dot(view)))**4;
     gloss=shine*(Math.max(0,n.dot(half))**20+.3*rim);
    }
    light=green=blue=.78+.28*Math.max(0,.4*n.x+.8*n.y+.44*n.z);
    }
   }
   if(m.vertexColors&&g.attributes.color){
    const color=g.attributes.color;
    light*=Math.sqrt(color.getX(i));green*=Math.sqrt(color.getY(i));blue*=Math.sqrt(color.getZ(i));
   }
   return points[i]=[p.x,p.y,p.z,p.w,uv?uv.getX(i):0,uv?uv.getY(i):0,light,gloss,green,blue];
  };
  const end=Math.min(index?.count??position.count,group.start+group.count,g.drawRange.start+g.drawRange.count);
  const flip=model.determinant()<0;
  for(let i=Math.max(group.start,g.drawRange.start);i+2<end;i+=3){
   const a=vertex(index?index.getX(i):i),b=vertex(index?index.getX(i+1):i+1),c=vertex(index?index.getX(i+2):i+2);
   if(a[2]<-a[3]||b[2]<-b[3]||c[2]<-c[3]){
    const q=nearClip([a,b,c]);
    for(let j=2;j<q.length;j++)this.triangle(q[0],q[j-1],q[j],m,tex,tint,flip);
   }else this.triangle(a,b,c,m,tex,tint,flip);
  }
 }
 triangle(a,b,c,m,tex,color,flip){
  const {width:w,height:h,data}=this.frame;
  const ia=1/a[3],ib=1/b[3],ic=1/c[3];
  const ax=(1+a[0]*ia)*w/2,ay=(1-a[1]*ia)*h/2;
  const bx=(1+b[0]*ib)*w/2,by=(1-b[1]*ib)*h/2;
  const cx=(1+c[0]*ic)*w/2,cy=(1-c[1]*ic)*h/2;
  const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
  if(!Number.isFinite(det)||Math.abs(det)<1e-7)return;
  if(m.side!==T.DoubleSide&&((det>0)!==flip)===(m.side===T.FrontSide))return;
  const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)-.5));
  const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)-.5));
  // Shared edges belong to only one triangle, including translucent POV overlays.
  const include=(x,y)=>det>0?(y>0||y===0&&x<0):(y<0||y===0&&x>0);
  const edgeA=include(cx-bx,cy-by),edgeB=include(ax-cx,ay-cy),edgeC=include(bx-ax,by-ay);
  const az=a[2]*ia,bz=b[2]*ib,cz=c[2]*ic;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const dx=x+.5-cx,dy=y+.5-cy;
   const u=((by-cy)*dx+(cx-bx)*dy)/det,v=((cy-ay)*dx+(ax-cx)*dy)/det,s=1-u-v;
   if(u< -1e-8||v< -1e-8||s< -1e-8)continue;
   if((u<=1e-8&&!edgeA)||(v<=1e-8&&!edgeB)||(s<=1e-8&&!edgeC))continue;
   const z=u*az+v*bz+s*cz,id=y*w+x;
   if(z>1||(m.depthTest&&z>this.depth[id]+1e-7))continue;
   const shine=u*a[7]+v*b[7]+s*c[7];
   const gain=u*a[6]+v*b[6]+s*c[6];
   let red=color.r*gain,green=color.g*(u*a[8]+v*b[8]+s*c[8]),blue=color.b*(u*a[9]+v*b[9]+s*c[9]),alpha=m.opacity;
   // CPU equivalent of the instanced sole-contact shader. Instance red
   // contains linear contact strength, not an opaque grayscale surface.
   if(m.userData?.soleContact){
    const f=u*ia,g=v*ib,k=s*ic,total=f+g+k;
    const px=2*(a[4]*f+b[4]*g+c[4]*k)/total-1;
    const py=2*(a[5]*f+b[5]*g+c[5]*k)/total-1;
    const d=px*px+py*py;
    if(d>=1)continue;
    const strength=color.r<=.04045?color.r/12.92:((color.r+.055)/1.055)**2.4;
    alpha=strength*(.33*Math.exp(-5*d)+.18*Math.exp(-14*d))*(1-T.MathUtils.smoothstep(d,.5,1));
    red=.028;green=.016;blue=.024;
   }
   if(tex){
    const f=u*ia,g=v*ib,k=s*ic,d=f+g+k;
    const tx=uvCoord((a[4]*f+b[4]*g+c[4]*k)/d,m.map.wrapS),ty=uvCoord((a[5]*f+b[5]*g+c[5]*k)/d,m.map.wrapT);
    const i=4*(Math.min(tex.width-1,Math.floor(tx*tex.width))+tex.width*Math.min(tex.height-1,Math.floor((m.map.flipY?1-ty:ty)*tex.height)));
    red*=tex.data[i]/255;green*=tex.data[i+1]/255;blue*=tex.data[i+2]/255;alpha*=tex.data[i+3]/255;
   }
   if(m.userData?.clearShell)alpha+=(1-alpha)*Math.min(1,shine*.88);
   red+=shine*(1-red);green+=shine*(1-green);blue+=shine*(1-blue);
   if(alpha<=0||alpha<m.alphaTest)continue;
   if(m.depthWrite)this.depth[id]=z;
   const j=4*id;
   data[j]=data[j]*(1-alpha)+255*red*alpha;
   data[j+1]=data[j+1]*(1-alpha)+255*green*alpha;
   data[j+2]=data[j+2]*(1-alpha)+255*blue*alpha;
  }
 }
}
