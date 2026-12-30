import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// Directions are in world space. Intensities below are incident direct light.
const sky={
 morning:[[-7,5,6],0xffd59c,4.1],noon:[[3,9,5],0xfff6e5,4.7],
 sunset:[[8,3,5],0xff9a52,4],night:[[-6,7,5],0x91bdff,.89]
};
const bounded=(x,hi)=>Number.isFinite(x)&&x>=0&&x<=hi;
const vector=v=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isFinite(x)&&Math.abs(x)<=1000);
export function validateSources(project){
 for(const s of project.shots){
  const cfg=s.sources;
  if(cfg===undefined)continue;
  if(!cfg||typeof cfg!=='object'||Array.isArray(cfg)||!bounded(cfg.skyPower===undefined?1:cfg.skyPower,4)||
   (cfg.shadowCenter!==undefined&&!vector(cfg.shadowCenter))||
   (cfg.direction!==undefined&&(!vector(cfg.direction)||cfg.direction[1]<=0))||
   (cfg.lamps!==undefined&&(!Array.isArray(cfg.lamps)||cfg.lamps.length>4)))throw Error('Invalid light sources');
  if(cfg.lamps?.filter(l=>l?.shadow===true).length>1)throw Error("Select one lamp shadow");
  for(const l of cfg.lamps??[]){
   if(!l||(l.shadow!==undefined&&typeof l.shadow!=="boolean")||!vector(l.position)||!bounded(l.power,300)||!bounded(l.range,100)||l.range<=0||
     (l.color!==undefined&&(typeof l.color!=='string'||!/^#[a-f\d]{6}$/i.test(l.color))))throw Error('Invalid lamp');
   if(l.keys===undefined)continue;
   if(!Array.isArray(l.keys)||!l.keys.length||l.keys.length>60||l.keys.some((k,i)=>
    !Array.isArray(k)||k.length!==2||!bounded(k[0],s.end-s.start+1e-6)||!bounded(k[1],1)||(i&&k[0]<=l.keys[i-1][0])))
    throw Error('Invalid lamp keys');
  }
 }
}
export function dimmer(keys,t){
 if(!keys)return 1;
 if(t<=keys[0][0])return keys[0][1];
 for(let i=1;i<keys.length;i++){
  const [b,y]=keys[i],[a,x]=keys[i-1];
  if(t<=b){const u=(t-a)/(b-a);return x+(y-x)*u*u*(3-2*u)}
 }
 return keys.at(-1)[1];
}
export function sourceLighting(scene,sun,shadowSize=512){
 // Use one stable cubemap slot. Never switch casters in response to a dimmer.
 sun.target.updateMatrixWorld();

 const lamps=Array.from({length:4},()=>{
  const bulb=new T.PointLight(0xffffff,0,8,2);
  bulb.shadow.mapSize.set(shadowSize,shadowSize);
  bulb.shadow.normalBias=.009;bulb.shadow.bias=-.00035;bulb.shadow.radius=1.7;
  bulb.visible=false;scene.add(bulb);return bulb;
 });
 return function paint(config,period,time,draw){
  if(!config)return draw();
  const [dir,color,power]=sky[period]??sky.noon;
  const previous=[sun.position.clone(),sun.color.clone(),sun.intensity,sun.visible];
  const target=sun.target.position.clone(),cast=sun.castShadow;
  const flames=[],hidden=[],maps=new Map(),original=scene.environment;
  let fireLamp,fireCast;
  const saved=scene.userData.directSources;
  try{
   scene.traverseVisible(o=>{
    if(o.isPointLight&&o.userData.fireSource){
     if(!fireLamp){fireLamp=o;fireCast=o.castShadow}
     flames.push({isPointLight:true,position:o.getWorldPosition(new T.Vector3()),color:o.color,intensity:o.intensity,distance:o.distance});
    }else if(o.isLight&&o!==sun)hidden.push(o);
    if(o.isMesh)for(const mat of [].concat(o.material)){
     if(mat.envMap&&mat.envMapIntensity&&!maps.has(mat))maps.set(mat,mat.envMapIntensity);
    }
   });
   for(const o of hidden)o.visible=false;
   for(const mat of maps.keys())mat.envMapIntensity=0;
   scene.environment=null;
   sun.visible=true;sun.position.set(...(config.direction??dir)).normalize().multiplyScalar(16);
   sun.target.position.fromArray(config.shadowCenter??[0,0,0]);
   sun.target.updateMatrixWorld(true);
   sun.position.add(sun.target.position);
   sun.color.set(color);sun.intensity=power*(config.skyPower??1);
   sun.castShadow=cast&&sun.intensity>0;
   const active=[sun,...flames];
   const fixtures=config.lamps??[];
   const caster=fixtures.find(l=>l.shadow===true)??fixtures.reduce((best,l)=>
    l.shadow!==false&&l.power>(best?.power??0)?l:best,null);
   if(!fixtures.length&&fireLamp){
    fireLamp.castShadow=flames[0].castShadow=true;
    fireLamp.shadow.mapSize.set(shadowSize,shadowSize);
    fireLamp.shadow.normalBias=.009;fireLamp.shadow.bias=-.00035;
    Object.assign(fireLamp.shadow.camera,{near:Math.min(.035,fireLamp.distance*.02),far:fireLamp.distance});
    fireLamp.shadow.camera.updateProjectionMatrix();
   }
   for(const [i,l] of fixtures.entries()){
    const lamp=lamps[i];lamp.position.set(...l.position);lamp.distance=l.range;
    lamp.color.set(l.color??'#ffd196');lamp.intensity=l.power*dimmer(l.keys,time);
    lamp.castShadow=l===caster&&lamp.intensity>0;
    if(lamp.castShadow){
     Object.assign(lamp.shadow.camera,{near:Math.min(.035,l.range*.02),far:l.range});
     lamp.shadow.camera.updateProjectionMatrix();
    }
    lamp.visible=true;active.push(lamp);
   }
   scene.userData.directSources=active;
   return draw();
  }finally{
   if(fireLamp)fireLamp.castShadow=fireCast;
   for(const lamp of lamps){lamp.visible=false;lamp.castShadow=false}
   sun.target.position.copy(target);sun.target.updateMatrixWorld(true);sun.castShadow=cast;
   for(const light of hidden)light.visible=true;
   for(const [m,k] of maps)m.envMapIntensity=k;
   scene.environment=original;
   if(saved===undefined)delete scene.userData.directSources;else scene.userData.directSources=saved;
   sun.position.copy(previous[0]);sun.color.copy(previous[1]);sun.intensity=previous[2];sun.visible=previous[3];
  }
 };
}
