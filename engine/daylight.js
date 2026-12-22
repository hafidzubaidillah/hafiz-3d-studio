import * as T from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
// World-space sun, sky and indirect fill. Preserve authored lights and special sets.
const profiles={
 // sky, ground, sky strength, sun, power, direction, background, rim, fill, fill power, window slope, window intensity
 morning:[0xfff5ec,0x9896ad,1.62,0xffd09b,3.15,[-8,5,4],0xbadbf2,0xffdfa6,0xc2deff,.56,[.66,-.46],1.12],
 noon:[0xe5f3ff,0xad9584,2.01,0xfff6e6,3.04,[3,10,3],0x93cafa,0xfff3dd,0xcfeeff,.38,[-.22,-1.25],.94],
 sunset:[0xffdfce,0x907c9f,1.15,0xff994a,3.45,[9,3.8,2],0xffb17d,0xffab50,0xabbfff,.69,[-.71,-.34],1.62],
 night:[0x829adb,0x635482,.65,0x83b6ff,1.14,[-6,7,2],0x142450,0x78baff,0xffc898,1.15,[.6,-.51],.56]
};
export function daylight(mode,shot,project,customLighting,special){
 const look=shot.look||project.look;
 if(mode==='off'||special||customLighting||(look&&look!=='original')||shot.light==='off')return null;
 const name=mode==='auto'?(shot.timeOfDay??project.timeOfDay??(shot.environment==='bedroom'?null:'noon')):mode;
 return Object.hasOwn(profiles,name)?name:null;
}
export function illuminate(name,ambient,sun,scene,edge,bounce,uniforms,set,camera){
 const [sky,ground,intensity,color,power,pos,bg,rim,fill,gain,slope,beam]=profiles[name];
 ambient.color.set(sky);ambient.groundColor.set(ground);ambient.intensity=intensity;
 sun.color.set(color);sun.intensity=power;sun.position.set(...pos);
 scene.background.set(bg);scene.fog.color.set(bg);
 edge.color.set(rim);edge.intensity=name==='night'?1.02:1.63;
 bounce.color.set(fill);bounce.intensity=gain;
 if(name==="night")bounce.position.copy(bounce.target.position).add(new T.Vector3(-2,1,5).applyQuaternion(camera.quaternion));
 const panes=set?.userData.panes;
 if(!panes?.length)return;
 set.updateWorldMatrix(true,false);camera.updateMatrixWorld();
 uniforms.localView.value.copy(set.matrixWorld).invert().multiply(camera.matrixWorld);
 uniforms.invProj.value.copy(camera.projectionMatrixInverse);
 uniforms.paneCount.value=Math.min(2,panes.length);
 for(let i=0;i<uniforms.paneCount.value;i++)uniforms.panes.value[i].set(...panes[i]);
 uniforms.raySlope.value.set(...slope);
 uniforms.sunTint.value.set(color).multiplyScalar(beam);
}
