import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {reflectionPass} from './water-reflection.js?v=5.3.69';
const palette={water:'#239bbd',fire:'#ff651e',puddle:'#42b4df',ripple:'#d0faff',splash:'#59cffa',rain:'#a1dfff',steam:'#fff4e6',dust:'#c9a67f',sparkle:'#ffde61'};
export function validateEffects(p){
 const rows=p.effects===undefined?[]:p.effects;
 if(!Array.isArray(rows)||rows.length>128)throw Error('Invalid effects list');
 let total=0;
 for(const e of rows){
  if(!e||typeof e.type!=='string'||!Object.hasOwn(palette,e.type)||
    !Number.isFinite(e.start)||!Number.isFinite(e.end)||e.start<0||e.end<=e.start||e.end>p.duration||
    !Array.isArray(e.position)||e.position.length!==3||e.position.some(x=>!Number.isFinite(x)||Math.abs(x)>1000)||
    (e.size!==undefined&&(!Number.isFinite(e.size)||e.size<.05||e.size>20))||
    (e.count!==undefined&&(!Number.isInteger(e.count)||e.count<1||e.count>256))||
    (e.color!==undefined&&(typeof e.color!=='string'||!/^#[a-f0-9]{6}$/i.test(e.color))))throw Error('Invalid effect');
  if(e.type==='water'&&(!Number.isFinite(e.depth)||e.depth<=0||e.depth>20))throw Error('Invalid water depth');
  if(e.reflection!==undefined&&(e.type!=='water'||!Number.isFinite(e.reflection)||e.reflection<0||e.reflection>1))
   throw Error('Invalid water reflection');
  total+=count(e);
 }
 if(total>4096)throw Error('Too many effect particles');
}
const count=e=>e.type==='water'?96:e.type==='fire'?12+(e.count??24):e.type==='puddle'?1:e.count??(e.type==='ripple'?3:32);
const random=i=>{const x=Math.sin(12.9898*i+7.12)*43758.5453;return x-Math.floor(x)};
// Positions come exclusively from the timeline. Backwards seeks never integrate old velocities.
export function createEffects(scene,p){
 validateEffects(p);
 const temp=new T.Object3D();
 const rows=p.effects??[],pools=rows.filter(e=>e.type==='water');
 const active=(e,t)=>e.start<=t&&(t<e.end||t===e.end&&t===p.duration);
 const layers=rows.map((e,index)=>{
  if(e.type==='water')return waterLayer(scene,e,active);
  if(e.type==='fire')return fireLayer(scene,e,rows,active);
  const kind=e.type,n=count(e),flat=kind==='ripple'||kind==='puddle';
  const geometry=kind==='ripple'?new T.RingGeometry(.965,1,64):flat?new T.CircleGeometry(1,64):new T.SphereGeometry(1,8,6);
  const Surface=kind==='splash'||kind==='steam'?T.MeshStandardMaterial:T.MeshBasicMaterial;
  const material=new Surface({color:e.color??palette[kind],transparent:true,depthWrite:false,side:kind==='splash'?T.FrontSide:T.DoubleSide,opacity:({splash:.69,puddle:.56,steam:.19,dust:.27,rain:.63})[kind]??.9});
  if(kind==='steam'){
   // Approximate optical thickness through overlapping lit ellipsoids.
   material.side=T.FrontSide;material.roughness=1;material.opacity=.14;
   material.emissive.set(material.color).multiplyScalar(.075);
   material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     float chord=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
     diffuseColor.a*=chord*chord*chord;
     #include <opaque_fragment>`);
   };
  }
  const obj=new T.InstancedMesh(geometry,material,n);obj.frustumCulled=false;obj.visible=false;
  obj.position.fromArray(e.position);obj.renderOrder=kind==='puddle'?1:2;scene.add(obj);
  const seeds=Array.from({length:n},(_,i)=>[1,2,3,4].map(k=>random(index*1024+i*4+k)));
  return {obj,draw(t){
   obj.visible=t>=e.start&&t<e.end;if(!obj.visible)return;
   const u=(t-e.start)/(e.end-e.start),s=e.size??1;
   for(let i=0;i<n;i++){
    const [a,b,c,d]=seeds[i],angle=a*2*Math.PI,x=Math.cos(angle),z=Math.sin(angle);
    const f=(u*(kind==='rain'?5:2)+d)%1,fade=Math.sin(f*Math.PI);
    temp.rotation.set(0,0,0);temp.position.set(0,0,0);
    if(flat){
     const ring=kind==='ripple',r=ring?(u+i/n)%1:1;
     temp.rotation.x=-Math.PI/2;temp.position.y=ring?.018:.007;
     temp.scale.set(r,ring?r:.69,1);
    }else if(kind==='splash'){
     const q=Math.max(0,Math.min(1,(u-.11*d)/(.60+.28*c))),r=(.5+.85*b)*q;
     temp.position.set(x*r,4*q*(1-q)*(.36+1.1*c),z*r);
     temp.scale.setScalar((.018+.032*d)*Math.sin(Math.PI*q)**.45);temp.scale.y*=1.6;
    }else if(kind==='steam'){
     const drift=.12*f*Math.sin(t*1.4-5*f);
     temp.position.set(x*b*(.05+.22*f)+drift,f*1.42,z*b*(.06+.17*f));
     temp.scale.setScalar(fade*(.08+.22*f+.055*c));temp.scale.y*=1.52;
    }else if(kind==='rain'){
     temp.position.set((a-.5)*2+.07*f,1-f,(b-.5)*2);
     temp.scale.set(.0018,.027+c*.024,.0018);temp.rotation.z=.07;
    }else{
     const dust=kind==='dust',r=dust?f*b:.24*b;
     temp.position.set(x*r+.11*Math.sin(f*5+a*6),f*(dust?.3:1.3),z*r);
     temp.scale.setScalar(fade*(kind==='sparkle'?.045:(.09+.18*c)));if(kind==='sparkle')temp.scale.y*=2;
    }
    temp.position.multiplyScalar(s);temp.scale.multiplyScalar(s);temp.updateMatrix();obj.setMatrixAt(i,temp.matrix);
   }
   obj.instanceMatrix.needsUpdate=true;
  }};
 });
 const water=layers.filter(l=>l.isWater);
 let capture;
 return {
  reflect(camera){
   if(!camera)return;
   if(!water.length)return;
   const visible=water.filter(l=>l.obj.visible);
   if(!visible.some(l=>l.reflect))return;
   // Hide every water surface to prevent reflection feedback across pools.
   for(const l of visible)l.obj.visible=false;
   try{
    capture??=reflectionPass();
    for(const l of visible)l.reflect?.(camera,capture);
   }finally{for(const l of visible)l.obj.visible=true}
  },
  // Sample after base locomotion on a fresh pose, before manual upper poses and grips.
  immerse(t,actors,owners){
   if(!pools.length)return;
   for(const layer of layers)layer.clear?.();
   for(const [id,{root,joints}] of actors){
    if(!root.visible)continue;
    const pos=root.position,h=root.scale.y;
    const clip=owners?.get(id)?.clip;
    // A jump adds height above the immersed baseline. Keep its arc intact.
    const base=clip&&(!clip.to||clip.position[1]===clip.to[1])?clip.position[1]:pos.y;
    let depth=0,zone;
    for(const e of pools){
     if(!active(e,t))continue;
     const [x,y,z]=e.position,r=e.size??1;
     const shore=r-Math.hypot(x-pos.x,z-pos.z);
     const d=e.depth*T.MathUtils.smoothstep(shore,0,Math.min(.7*r,1.7*h));
     if(d>depth&&base>=y-e.depth-.05&&base<=y+.16*h){depth=d;zone=e}
    }
    if(!zone)continue;
    const [x,y,z]=zone.position;
    const strength=T.MathUtils.smoothstep(depth/h,1.12,1.72);
    const bob=.055*Math.sin(t*3.6)*strength;
    const sub=Math.min(depth/h,1.48)-bob;
    // Preserve airborne paths and already authored bottom heights.
    const weight=1-T.MathUtils.smoothstep((base-y)/h,.06,.16);
    pos.y+=Math.min(0,y-sub*h-base)*weight;
    if(pos.y>y+.06*h)continue;
    const w=strength*weight;
    if(w){
     for(const side of ['left','right']){
      const sign=side==='left'?-1:1,beat=sign*Math.sin(5*t);
      const turn=(key,rx,rz=0)=>{
       const node=joints[side+key];if(!node)return;
       const q=node.quaternion.clone().setFromEuler(new T.Euler(rx,0,rz));
       node.quaternion.slerp(q,w);
      };
      turn('Leg',-.36+.44*beat,sign*.12);
      turn('Knee',.68-.32*beat);
      turn('Arm',-.66+.4*beat,sign*(1.05+.25*Math.cos(5*t)));
      turn('Elbow',-.55+.22*beat);
     }
    }
    const moving=owners?.get(id)?.owner==='stride';
    layers[rows.indexOf(zone)].wake(t,pos.x-x,pos.z-z,h,moving||w>.1);
   }
  },
  draw(t,period){
   let lights=0;
   for(const l of layers){
    l.draw(t,period);
    if(l.lamp)l.lamp.visible=l.obj.visible&&l.lamp.intensity>0&&lights++<4;
   }
  },
  dispose(){for(const {obj} of layers){
   scene.remove(obj);
   const maps=new Set();
   obj.traverse(o=>{o.dispose?.();o.geometry?.dispose();if(o.material?.map)maps.add(o.material.map);o.material?.dispose()});
   for(const map of maps)map.dispose();
  }}
 };
}

function mesh(parent,geometry,color,opacity=1){
 const mat=new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1});
 const m=new T.Mesh(geometry,mat);parent.add(m);return m;
}
// Shared deterministic noise. Both render paths sample the same RGBA fields.
const noiseTable=Float32Array.from({length:65536},(_,i)=>random(i));
const ease=q=>q*q*(3-2*q);
function noise(x,y){
 const a=Math.floor(x),b=Math.floor(y),u=ease(x-a),v=ease(y-b);
 const k=(a&255),j=(a+1)&255,h=(b&255)*256,l=((b+1)&255)*256;
 return (noiseTable[h+k]*(1-u)+noiseTable[h+j]*u)*(1-v)+(noiseTable[l+k]*(1-u)+noiseTable[l+j]*u)*v;
}
function field(w,h){
 const map=new T.DataTexture(new Uint8Array(w*h*4),w,h);
 map.colorSpace=T.SRGBColorSpace;map.magFilter=map.minFilter=T.LinearFilter;
 map.needsUpdate=true;return map;
}
function waterLayer(scene,e,active){
 const obj=new T.Group(),r=e.size??1;
 obj.name='Water';obj.position.fromArray(e.position);scene.add(obj);
 const N=288,map=field(N,N),data=new Uint8ClampedArray(map.image.data.buffer);
 const water=new T.Color(e.color??palette.water).convertLinearToSRGB().multiplyScalar(255);
 const surface=mesh(obj,new T.RingGeometry(0,r,80,28),'#ffffff',.98);
 surface.material.map=map;surface.rotation.x=-Math.PI/2;surface.renderOrder=1;
 // Wave crests separate into short arcs as they propagate.
 const arc=new T.RingGeometry(.87,1,128,3),uv=arc.attributes.uv;
 const foam=field(192,12);
 for(let i=0;i<uv.count;i++)uv.setXY(i,(i%129)/128,Math.floor(i/129)/3);
 for(let y=0;y<12;y++)for(let x=0;x<192;x++){
  const i=(y*192+x)*4,q=6.283*x/192,k=noise(7*Math.cos(q),7*Math.sin(q));
  foam.image.data.set([198,249,250,230*Math.max(0,k-.24)*Math.exp(-((y-6)**2)/4)],i);
 }
 const rings=new T.InstancedMesh(arc,new T.MeshBasicMaterial({map:foam,transparent:true,opacity:.9,depthWrite:false}),62);
 rings.count=0;rings.frustumCulled=false;rings.renderOrder=3;obj.add(rings);
 const tmp=new T.Object3D(),contacts=[];
 const strength=e.reflection??.62;
 // Keep the unreflected image for camera blends and multiple passes per frame.
 const base=new Uint8Array(data.length);
 const distortion=new Float32Array(N*N*2);
 function reflect(camera,capture){
  data.set(base);
  const frame=strength?capture(scene,camera,e.position,r,N):null;
  map.needsUpdate=true;
  const eye=frame?.eye??camera.getWorldPosition(new T.Vector3());
  const pixels=frame?.pixels,[x,y,z]=e.position,dy=eye.y-y;
  if(dy<=.025)return;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const k=j*N+i,q=4*k;
   if(!base[q+3])continue;
   const dx=x+r*((i+.5)*2/N-1)-eye.x,dz=z+r*(1-(j+.5)*2/N)-eye.z;
   const grazing=1-dy/Math.sqrt(dx*dx+dy*dy+dz*dz);
   const weight=frame?strength*(.35+.65*grazing)*(base[q+3]/245):0;
   // Snell's law for a horizontal interface. Sample a stable pebble bed in
   // lake coordinates, with a small normal perturbation from the wave field.
   const u=((i+.5)*2/N-1)*r,v=(1-(j+.5)*2/N)*r;
   const depth=e.depth*Math.min(1,Math.max(0,3*(1-Math.hypot(u,v)/r)));
   const travel=depth/Math.sqrt(1.333**2*dy*dy+(1.333**2-1)*(dx*dx+dz*dz));
   const bend=Math.min(.04,depth*.07);
   const bx=u+dx*travel+bend*distortion[2*k],bz=v+dz*travel+bend*distortion[2*k+1];
   const grain=noise(bx*9,bz*9),sand=noise(bx*3,bz*3);
   const bed=.55+.36*sand+.35*grain+.16*T.MathUtils.smoothstep(grain,.48,.55);
   const clarity=.66*Math.exp(-depth*1.24)*(1-grazing*grazing);
   const irradiance=Math.min(1,(base[q+1]+base[q+2])/275);
   for(let c=0;c<3;c++)data[q+c]=base[q+c]*(1-clarity)+clarity*irradiance*bed*(c===0?161:c===1?174:141);
   if(!frame)continue;
   const sx=Math.max(0,Math.min(N-1.001,i+distortion[2*k]));
   const sy=Math.max(0,Math.min(N-1.001,j+distortion[2*k+1]));
   const ix=Math.floor(sx),iy=Math.floor(sy),fu=sx-ix,fv=sy-iy;
   const src=4*(iy*N+ix),below=src+4*N;
   for(let c=0;c<3;c++){
    const a=pixels[src+c]*(1-fu)+pixels[src+c+4]*fu;
    const b=pixels[below+c]*(1-fu)+pixels[below+c+4]*fu;
    data[q+c]=data[q+c]*(1-weight)+(a*(1-fv)+b*fv)*weight;
   }
  }
 }
 return {obj,isWater:true,reflect,clear(){rings.count=0;contacts.length=0},wake(t,x,z,h,moving){
  const limit=r-Math.hypot(x,z);
  contacts.push([x,z,h]);
  for(let i=0;i<2&&rings.count<62;i++){
   const f=(t*(moving?1.1:.52)+i*.5)%1;
   const radius=Math.min(limit,(.37+f*(moving?.97:.54))*h);
   if(radius<.08)continue;
   tmp.rotation.set(-Math.PI/2,0,t*.28+i*2);
   tmp.position.set(x,.023,z);tmp.scale.set(radius,radius*.94,1);tmp.updateMatrix();
   rings.setMatrixAt(rings.count,tmp.matrix);
   rings.setColorAt(rings.count++,new T.Color().setScalar(.65+.35*Math.sin(Math.PI*f)));
  }
  rings.instanceMatrix.needsUpdate=true;
  if(rings.instanceColor)rings.instanceColor.needsUpdate=true;
 },draw(t,period){
  obj.visible=active(e,t);if(!obj.visible)return;
  const verts=surface.geometry.attributes.position;
  const night=period==='night',sunset=period==='sunset';
  for(let k=0;k<verts.count;k++){
   const x=verts.getX(k),z=-verts.getY(k);
   let h=.009*Math.sin(3*x+6*z-2*t)+.005*Math.sin(7*x-4*z+3*t);
   for(const [cx,cz,scale] of contacts){
    const dist=Math.hypot(x-cx,z-cz)/scale;
    h+=.021*scale*Math.sin(16*dist-8*t)*(1-T.MathUtils.smoothstep(dist,.4,1.9));
   }
   verts.setZ(k,h*Math.min(1,r/1.2)*(1-T.MathUtils.smoothstep(Math.hypot(x,z)/r,.82,1)));
  }
  verts.needsUpdate=true;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const u=(i+.5)*2/N-1,v=1-(j+.5)*2/N,d=Math.hypot(u,v);
   if(d>1.012)continue;
   const a=noise(u*5+t*.32,v*8-t*.39),b=noise(u*14-a+t*.6,v*32+3*a+t*.79);
   const fine=noise(u*29+b-t*.66,v*78+a*5+b+t*1.4);
   const slope=.3*a+.45*b+.25*fine;
   const shallow=T.MathUtils.smoothstep(d+.035*(a-.5),.58,1);
   let shimmer=0,shadow=0;
   for(const [x,z,h] of contacts){
    const dist=Math.hypot(u*r-x,v*r-z)/h;
    if(dist>2.15)continue;
    const wave=Math.sin(16*dist-8*t+2.7*b+.95*fine);
    shimmer+=(wave*28+Math.max(0,wave-.82)*175)*(1-T.MathUtils.smoothstep(dist,.32,2.15));
    shadow+=Math.max(0,1-dist*1.28);
   }
   const sun=137*T.MathUtils.smoothstep(slope,.715,.86);
   const sky=40*T.MathUtils.smoothstep(slope+.06*v,.5,.75);
   const glint=shimmer+sun+sky+32*(b-.5);
   const light=.58+.36*a-.46*shadow;
   const k=4*(j*N+i);
   data[k]=(water.r*light+shallow*39+glint+(sunset?sky*1.75:0))*(night?.29:1);
   data[k+1]=(water.g*light+shallow*56+glint)*(night?.37:sunset?.85:1);
   data[k+2]=(water.b*light+shallow*29+glint)*(night?.54:sunset?.73:1);
   data[k+3]=245-shallow*55;
   if(distortion){
    distortion[k/2]=(fine-.5)*5+(b-.5)*4+shimmer*.055;
    distortion[k/2+1]=(b-.5)*6+(a-.5)*4+shimmer*.095;
   }
  }
  base?.set(data);map.needsUpdate=true;
 }};
}

function fireLayer(scene,e,rows,active){
 const obj=new T.Group(),s=e.size??1,[x,y,z]=e.position;
 obj.name='Fire';obj.position.fromArray(e.position);obj.scale.setScalar(s);scene.add(obj);
 let wet=Infinity;
 for(const a of rows){
  const [ax,ay,az]=a.position;
  if(a.end<=e.start||a.start>=e.end||Math.hypot(ax-x,az-z)>(a.size??1))continue;
  if(a.type==='water'?y<=ay&&y>=ay-a.depth:a.type==='splash'&&Math.abs(y-ay)<.45*(a.size??1))
   wet=Math.min(wet,Math.max(a.start,e.start));
 }
 const lamp=new T.PointLight(0xff852f,0,4*s);lamp.position.y=.53;obj.add(lamp);
 lamp.userData.fireSource=true;
 const tint=new T.Color(e.color??palette.fire).convertLinearToSRGB();
 const W=120,H=156,flameMap=field(W,H),pixels=new Uint8ClampedArray(flameMap.image.data.buffer);
 // Crossed sheets have distinct offsets in the volume. Temperature drives alpha and emission.
 const flames=Array.from({length:4},(_,i)=>{
  const m=mesh(obj,new T.PlaneGeometry(1.48,1.64),'#ffffff',.89);
  m.material.map=flameMap;m.material.side=T.DoubleSide;m.material.forceSinglePass=true;
  m.position.set(.085*Math.sin(i*2),.74,.085*Math.cos(i*2));
  m.rotation.y=i*.785;m.renderOrder=3;
  return m;
 });
 const haze=field(48,48);
 for(let y=0;y<48;y++)for(let x=0;x<48;x++){
  const d=Math.hypot(x-23.5,y-23.5)/24;
  haze.image.data.set([255,255,255,255*Math.max(0,1-d*d)**3],4*(y*48+x));
 }
 const smokeColor=new T.Color('#685f59'),steamColor=new T.Color('#f4fbff');
 const motes=Array.from({length:e.count??24},(_,i)=>{
  const smoke=i%3===0;
  const m=mesh(obj,smoke?new T.SphereGeometry(1,9,7):new T.IcosahedronGeometry(1,0),smoke?'#685f59':'#ffcd50',.8);
  if(smoke){
   const {uv,position}=m.geometry.attributes;
   for(let k=0;k<uv.count;k++)uv.setXY(k,.5+.5*position.getX(k),uv.getY(k));
   m.material.map=haze;
  }
  m.renderOrder=5;return m;
 });
 return {obj,lamp,draw(t){
  obj.visible=active(e,t)&&t<wet+1.55;if(!obj.visible)return;
  const elapsed=t-e.start,after=t-wet;
  const power=wet===e.start?0:1-T.MathUtils.smoothstep(after,0,.28);
  lamp.intensity=power*s*s*(3.8+.62*Math.sin(t*17)+.38*Math.sin(t*25));
  if(power>0){
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const h=j/H,x=i/W*2-1,y=h*4.7-t*3.55;
    const a=noise(x*3.1+.45*t,y),b=noise(x*6+1.9*a,y*1.65-t*.8);
    const curl=noise(x*14-2*b,y*3+a*3);
    const offset=.3*h*Math.sin(5*h-4*t)+(.09+.44*h)*(b-.5);
    const edge=Math.abs(x+offset);
    const heat=.81-h-1.04*edge-.8*Math.max(0,Math.abs(x)-.48)+.74*(a-.5)+.4*(b-.5)+.21*(curl-.5);
    const k=4*(j*W+i),core=T.MathUtils.smoothstep(heat,.08,.68);
    const alpha=T.MathUtils.smoothstep(heat,-.19,.19);
    pixels[k]=255*(tint.r+(1-tint.r)*core);
    pixels[k+1]=255*(tint.g*(.47+.63*alpha)*(1-core)+.99*core);
    pixels[k+2]=255*(tint.b*.38+.78*core*core);
    pixels[k+3]=255*ease(Math.min(1,h*13))*Math.min(1,(1-h)*6)*Math.min(1,(1-Math.abs(x))*7)*(.09*Math.max(0,1-edge-h)+alpha*.92);
   }
   flameMap.needsUpdate=true;
  }
  flames.forEach((m,i)=>{
   m.visible=power>0;
   m.scale.set((i%2?-1:1)*(.87+.1*Math.sin(i*2+t*4)),(.82+.14*Math.cos(3*i+t*5))*power,1);
   m.position.y=.82*m.scale.y-.08;
  });
  motes.forEach((m,i)=>{
   const smoke=i%3===0,f=(elapsed*(smoke?.72:1.4)+random(i))%1;
   const steam=T.MathUtils.smoothstep(after-.39*f,0,.32);
   m.visible=smoke||power>0;
   const a=i*2.4,r=.13+f*.28;
   m.position.set(r*Math.cos(a)+.16*Math.sin(4*f+t),.42+1.65*f,r*Math.sin(a));
   if(smoke)m.material.color.copy(smokeColor).lerp(steamColor,steam);
   m.material.opacity=Math.sin(f*Math.PI)*(smoke?.16+steam*.16:power)*(1-T.MathUtils.smoothstep(after,.48,1.55));
   m.scale.setScalar(smoke?.14+f*.36:.0065);if(!smoke)m.scale.y*=2.7;
  });
 }};
}
