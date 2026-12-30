import {register} from 'node:module';
import {execFileSync} from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
register('./three-cdn-loader.mjs',import.meta.url);
const {sourceLighting,validateSources}=await import('../engine/source-light.js');
const {waterLight,poolLights,fresnelWater,waterShadows}=await import('../engine/water-reflection.js');
const {createEffects}=await import('../engine/effects.js');
const {atmosphere}=await import('../engine/atmosphere.js');
const lamp={position:[0,2,0],range:5,power:10,color:'#ff3300'};
const fixture=()=>{
 const scene=new T.Scene(),sun=new T.DirectionalLight(),ambient=new T.HemisphereLight();
 scene.background=new T.Color('blue');scene.fog=new T.Fog(0,1,10);sun.castShadow=true;
 scene.add(sun,ambient);
 return {scene,sun,ambient,paint:sourceLighting(scene,sun)};
};
test('one stable point shadow, centered sun, restored on failure',()=>{
 const {scene,sun,paint}=fixture();
 const cfg={shadowCenter:[10,0,-5],direction:[1,2,3],lamps:[lamp,{...lamp,shadow:true,power:3}]};
 const validate=sources=>validateSources({shots:[{start:0,end:2,sources}]});
 validate(cfg);
 for(const bad of [{shadowCenter:[1]},{lamps:[{...lamp,shadow:1}]},{lamps:Array(2).fill({...lamp,shadow:true})}])assert.throws(()=>validate(bad));
 assert.throws(()=>paint(cfg,'night',0,()=>{
  const [,a,b]=scene.userData.directSources;
  assert.ok(!a.castShadow&&b.castShadow);
  assert.equal(b.shadow.camera.far,5);
  assert.deepEqual(sun.target.position.toArray(),cfg.shadowCenter);
  assert.ok(sun.position.clone().sub(sun.target.position).normalize().distanceTo(new T.Vector3(1,2,3).normalize())<1e-6);
  throw Error('exit');
 }),/exit/);
 assert.equal(sun.target.position.length(),0);assert.ok(sun.castShadow);
 paint({skyPower:0,lamps:[lamp]},'noon',0,()=>{
  assert.equal(sun.castShadow,false);assert.equal(scene.userData.directSources[1].castShadow,true);
 });
});
test('fog attenuates both direct light and pool highlight and resets after draw',()=>{
 const {scene,sun,ambient,paint}=fixture();
 const weather=atmosphere(scene,new T.PerspectiveCamera(),sun,ambient);
 paint({},'noon',0,()=>{
  const full=sun.intensity;
  weather('fog',{}, {},0,false,'noon',null,{shafts(){}},()=>{
   assert.equal(poolLights(scene,0)[0].power,full*.57);
  });
  assert.equal(sun.intensity,full);
 });
});
test('grazing angle, colored lamp attenuation, occlusion and range',()=>{
 assert.ok(fresnelWater(.1)>fresnelWater(.9));assert.equal(fresnelWater(1),.02037);
 const {scene,paint}=fixture(),rgb=new Float64Array(6);
 paint({skyPower:0,lamps:[lamp]},'night',0,()=>{
  const lights=poolLights(scene,0);
  const sample=x=>waterLight(rgb,lights,x,0,0,1,0,0,0);
  sample(0);const peak=rgb[3];assert.ok(peak>rgb[4]&&rgb[4]>rgb[5]);
  sample(1);assert.ok(rgb[3]<peak);
  sample(6);assert.ok(rgb.every(n=>n===0));
  const box=new T.Mesh(new T.BoxGeometry(1,.2,1),new T.MeshStandardMaterial());
  box.position.y=1;box.rotation.z=.2;box.castShadow=true;scene.add(box);scene.updateMatrixWorld();
  waterShadows(scene,lights,[0,0,0],2);sample(0);assert.ok(rgb.every(n=>n===0));
 });
});
test('direct source blackout has no fake sky glint, even with reflection disabled',()=>{
 for(const reflection of [0,.85]){
  const {scene,paint}=fixture(),camera=new T.PerspectiveCamera();camera.position.set(0,2,3);
  const fx=createEffects(scene,{duration:2,effects:[{type:'water',position:[0,0,0],size:2,depth:1,start:0,end:2,reflection}]});
  const read=()=>scene.getObjectByName('Water').children[0].material.map.image.data.slice();
  fx.draw(.5,'noon');
  const sample=lamps=>paint({skyPower:0,lamps},'noon',0,()=>{fx.reflect(camera);return read()});
  const dark=sample([]);assert.ok(dark.every((v,i)=>i%4===3||!v));
  assert.notDeepEqual(sample([lamp]),dark);assert.deepEqual(sample([]),dark);
  assert.equal(scene.background.getHex(),255);fx.dispose();
 }
});
test('Python preflight checks both lighting schemas and all historical scene structures',()=>{
 execFileSync(process.platform==='win32'?'python':'python3',['-c',`
from pathlib import Path
import sys,json
d=Path('skills/hafiz-3d-director')
sys.path.insert(0,str(d/'scripts'))
from pack_project import check_custom_lights,check_sources,validate
lamp=dict(position=[0,2,0],range=6,power=20,shadow=True)
check_sources(dict(sources=dict(lamps=[lamp],shadowCenter=[1,0,2])))
for f in [lambda:check_sources(dict(sources=dict(lamps=[lamp,lamp]))),
          lambda:check_custom_lights(dict(visual=dict(lights=[dict(type='spot',keys=[dict(time=5)])])),3),
          lambda:check_custom_lights(dict(visual=dict(lights=[dict(type='point',shadow=True)]*3)),3)]:
 try:f()
 except ValueError:continue
 raise AssertionError('accepted invalid lighting')
for folder in (d/'examples',Path('templates'),Path('examples')):
 for file in folder.glob('*.json'):
  validate(json.loads(file.read_text(encoding='utf8')),file.parent)
`]);
});
test('fire shadows follow the active flame and stop after splash',()=>{
 const {scene,paint}=fixture();
 const fire={type:'fire',start:0,end:4,position:[0,.2,0],size:.5};
 const fx=createEffects(scene,{duration:4,effects:[fire,{...fire,type:'splash',start:1}]});
 const lamp=scene.getObjectByName('Fire').children[0];
 for(const t of [.5,2,.5]){
  fx.draw(t,'night');
  paint({skyPower:0},'night',t,()=>{
   assert.equal(lamp.castShadow,t<1);
   assert.equal(poolLights(scene,0).length,t<1?1:0);
  });
  assert.equal(lamp.castShadow,false);
 }
 fx.dispose();
});
