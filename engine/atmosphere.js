import {leafGeometry} from './foliage.js?v=5.3.57';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const modes=['rain','leaves','dust','fog','off'];
const fract=x=>x-Math.floor(x);
const hash=i=>fract(Math.sin(i*17.317+41.17)*27821.76);

// Immutable seeds + absolute timeline time keep playback, seeking and export aligned.
export function atmosphere(scene,camera,sun,ambient){
 const batches=new Map(),temp=new T.Object3D(),pos=new T.Vector3(),aim=new T.Vector3(),forward=new T.Vector3();
 function batch(mode){
  if(batches.has(mode))return batches.get(mode);
  const leaf=mode==='leaves',rain=mode==='rain';
  const geometry=leaf?leafGeometry(true).translate(0,-.42,-.32):rain?new T.CylinderGeometry(.35,1,1,4):new T.CircleGeometry(1,7);
  const material=leaf?new T.MeshStandardMaterial({vertexColors:true,roughness:.87}):new T.MeshBasicMaterial({color:rain?0xd9efff:0xffffff,transparent:true,
   opacity:rain?.51:.74,depthWrite:false,side:T.DoubleSide,
   blending:mode==='dust'?T.AdditiveBlending:T.NormalBlending});
  const total=leaf?128:rain?1500:240;
  const mesh=new T.InstancedMesh(geometry,material,total);
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const seeds=Array.from({length:total},(_,i)=>{
   const s=[0,1,2,3,4].map(j=>hash(5*i+j));
   if(leaf)mesh.setColorAt(i,new T.Color([0xffb52c,0xb36118,0x8fbd39,0xef692d,0xffdc64][i%5]));
   return s;
  });
  const entry={mesh,seeds};batches.set(mode,entry);return entry;
 }
 function particles(mode,t,film,panes,set,slope){
  const {mesh,seeds}=batch(mode);
  const rain=mode==='rain',dust=mode==='dust';
  mesh.count=film?seeds.length:Math.floor(seeds.length*.43);
  camera.getWorldDirection(forward);aim.copy(forward).multiplyScalar(6).add(camera.position);
  // Wrap at the perimeter, never teleport the whole field on a camera pan.
  const wrap=(x,center,size)=>x-size*Math.round((x-center)/size);
  const roomDust=dust&&panes?.length&&set?.userData.roomWindow;
  if(dust)mesh.material.opacity=roomDust?.32:.74;
  if(dust&&panes?.length)set.updateWorldMatrix(true,false);
  for(let i=0;i<mesh.count;i++){
   const [a,b,c,d,e]=seeds[i],phase=6.283*a;
   if(dust){
    const f=fract(d+t*(.032+.021*b));
    if(panes?.length){
     const [x,y,w,h]=panes[i%panes.length];
     const z=.4+4.6*c;
     pos.set(x+(a-.5)*w+z*slope.x+.16*Math.sin(t*.85+phase),y+(f-.5)*h+z*slope.y,z);
     pos.applyMatrix4(set.matrixWorld);
    }else pos.set(wrap(10*a+.16*Math.sin(t+phase),aim.x,10),4*f,wrap(6*c,aim.z,6));
    temp.quaternion.copy(camera.quaternion);
    temp.scale.setScalar((.006+.013*e)*Math.sin(Math.PI*f)*(roomDust?.45:1));
   }else{
    const f=fract(c+t*(rain?1.5+.65*b:.074+.062*b));
    const h=(1-f)*(rain?6:4.5);
    pos.set(wrap((a-.5)*15+f*(rain?1:2),aim.x,15),h,wrap((d-.5)*13,aim.z,13));
    if(rain){
     temp.rotation.set(0,0,.165);temp.scale.set(.006,.17+.22*e,.006);
    }else{
     pos.x+=.45*Math.sin(t*1.6+phase);pos.z+=.32*Math.sin(t*1.9+c*6);
     temp.rotation.set(t*2+phase,t*1.1+d*4,.55*Math.sin(t*3+phase));
     temp.scale.set(.085,.192,.045).multiplyScalar(.6+e);
    }
    temp.scale.multiplyScalar(Math.min(1,f*18,(1-f)*30));
   }
   // Fade near the lens and keep the central foreground clear for faces.
   temp.position.copy(pos);
   const range=pos.distanceTo(camera.position);
   const along=pos.sub(camera.position).dot(forward);
   const fade=T.MathUtils.smoothstep(temp.position.y,.8,1.4)*(1-T.MathUtils.smoothstep(along,5.2,6.6));
   const clear=(1-T.MathUtils.smoothstep(range*range-along*along,.36,1.04))*fade;
   temp.scale.multiplyScalar(T.MathUtils.smoothstep(range,1.4,3.7)*(1-.82*clear));
   temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;return mesh;
 }
 return function paint(mode,shot,project,t,film,day,set,visual,render){
  const panes=set?.userData.panes;
  const choice=mode==='auto'?(shot.atmosphere??project.atmosphere??'auto'):mode;
  const daylight=day&&day!=='night';
  const effect=modes.includes(choice)?choice:panes?.length&&daylight?'dust':'off';
  const dust=effect==='dust';
  visual.shafts(dust&&daylight?(choice==='auto'?.48:1):0);
  if(effect==='off')return render();
  const fog=scene.fog,near=fog.near,far=fog.far,color=fog.color.clone();
  const sunPower=sun.intensity,sky=ambient.color.clone(),bg=scene.background.clone();
  let mesh;
  try{
   if(effect==='fog'||effect==='rain'){
    fog.near=4.5;fog.far=effect==='fog'?13.5:19;
    if(daylight){
     const rain=effect==='rain';
     fog.color.set(rain?0x8297ac:0xe2e4d9);
     scene.background.copy(fog.color);
     sun.intensity*=rain?.21:.57;
     if(rain)ambient.color.set(0xabc8eb);
    }
   }
   if(effect!=='fog'){
    mesh=particles(effect,t,film,daylight?panes:null,set,visual.slope);scene.add(mesh);
   }
   return render();
  }finally{
   if(mesh)scene.remove(mesh);
   sun.intensity=sunPower;ambient.color.copy(sky);scene.background.copy(bg);
   fog.near=near;fog.far=far;fog.color.copy(color);
  }
 };
}
