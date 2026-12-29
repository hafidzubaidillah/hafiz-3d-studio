import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const palette={puddle:'#42b4df',ripple:'#d0faff',splash:'#59cffa',rain:'#a1dfff',steam:'#fff4e6',dust:'#c9a67f',sparkle:'#ffde61'};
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
  total+=count(e);
 }
 if(total>4096)throw Error('Too many effect particles');
}
const count=e=>e.type==='puddle'?1:e.count??(e.type==='ripple'?3:32);
const random=i=>{const x=Math.sin(12.9898*i+7.12)*43758.5453;return x-Math.floor(x)};
// Positions come exclusively from the timeline. Backwards seeks never integrate old velocities.
export function createEffects(scene,p){
 validateEffects(p);
 const temp=new T.Object3D();
 const layers=(p.effects??[]).map((e,index)=>{
  const kind=e.type,n=count(e),flat=kind==='ripple'||kind==='puddle';
  const geometry=kind==='ripple'?new T.RingGeometry(.965,1,64):flat?new T.CircleGeometry(1,64):new T.SphereGeometry(1,8,6);
  const Surface=kind==='splash'?T.MeshStandardMaterial:T.MeshBasicMaterial;
  const material=new Surface({color:e.color??palette[kind],transparent:true,depthWrite:false,side:kind==='splash'?T.FrontSide:T.DoubleSide,opacity:({splash:.69,puddle:.56,steam:.19,dust:.27,rain:.63})[kind]??.9});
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
 return {draw(t){for(const l of layers)l.draw(t)},dispose(){for(const {obj} of layers){scene.remove(obj);obj.dispose();obj.geometry.dispose();obj.material.dispose()}}};
}
