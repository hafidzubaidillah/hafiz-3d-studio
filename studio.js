import {compileWearables} from './engine/wearables.js?v=5.3.73';
let wearTimeline;
import {outputPlan,selectEncoder,frameSource,exportDetails} from './engine/export-quality.js?v=5.3.58';
import {sourceLighting,validateSources} from './engine/source-light.js?v=5.3.74';
import {chooseRenderer} from './engine/cpu-renderer.js?v=5.3.74';
import {audioSelection,outputDuration,pictureTime,planarBlock} from './engine/audio-timeline.js?v=5.3.51.1';
import {createEffects,validateEffects} from './engine/effects.js?v=5.3.74';
let effects;
import {planContacts,roundedPathClear} from './engine/contact.js?v=5.3.43.1';
import {act,applyPoseTargets,expressiveAct,actingBlocked,validateActing} from './engine/acting.js?v=5.3.64';
import {worldTime,titleLayer,orbitAt,validateDirection,applyPov,applyRig,paintPov,cameraJoin,bridgeRig} from './engine/opening.js?v=5.3.63';
import {atmosphere} from './engine/atmosphere.js?v=5.3.57';
import {markSurfaces,finishSurfaces} from './engine/surfaces.js?v=5.3.69';
import {validateRoomLight,windowFrame,contactLayer} from './engine/room-light.js?v=5.3.63';
import {daylight} from './engine/daylight.js?v=534';
import {focusDepth,validateFocus} from './engine/focus.js?v=533';
import {cameraDirector} from './engine/camera-director.js?v=5.3.41.5-camera1';
const lens=cameraDirector();
const paintOpening=titleLayer(T);
import {livingSets,validateDressing} from './engine/scenery.js?v=5.3.68';
let scenery;
import {createVisual,polishObjects} from './engine/visual.js?v=5.3.74';
import {prepareDirection,reviseCatch} from "./engine/direction.js?v=527";
let direct;
import {planMotion,stridePose} from './engine/locomotion.js?v=5.3.60';
let motionPlan=new Map();
import {dancePose,validateDance} from './engine/dance.js?v=5.3.41.6';
import {makeBeat,detectBeat,wav} from './engine/rhythm.js?v=1';
import {danceProject,sunset} from './engine/dance-stage.js?v=5.3.46';
import {registry} from './engine/registry.js?v=5.3.46';
let stage52=null;
import {classroomDemo,classroomPlan,makeClassroom} from './engine/classroom.js?v=5.3.71';
let classroom=null;
import {renderLook,validateLook} from './engine/looks.js?v=528';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {Muxer,ArrayBufferTarget} from 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/+esm';
import JSZip from 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm';
import {buildObjects,disposeObjects,optimizeGeometry} from './engine/geometry-builder.js?v=5.3.69';
import {ENGINE_VERSION,snapshotPose,compileTracks,applyTracks,describeTracks} from './engine/animation-engine.js?v=5.3.73';
import {validateCinematics,cinematicAt} from './engine/cinematics.js?v=5.3.41.5';
import {validateCast,compileAttachments,poseSupporting} from './engine/cast.js?v=5.3.64';
import {validatePerformance,applyPerformance,dialogueAt} from './engine/performance.js?v=5.3.63';
import {applyPoseFrame} from './engine/motion-pipeline.js?v=5.3.41.6';
import {compileStory,compileLocations} from './engine/story.js?v=5.3.72';
import {hafizChibi} from './engine/hafiz-chibi.js?v=5.3.71';

import {checkRoster,castProfile} from './engine/registry.js?v=5.3.46';
import {bedroom} from './engine/bedroom.js?v=4.7.0';
import {world} from './engine/world.js?v=4.7.0';
import {demo,validate,shotAt} from './engine/project.js?v=4.7.0';
const $=id=>document.getElementById(id),status=s=>$('status').textContent=s;
let r,detailPass;
try{r=chooseRenderer($('canvas'))}
catch(error){
 $('engineVersion').textContent='Grafis tidak tersedia';
 $('trackInfo').textContent='WebGL dan Canvas 2D gagal dimuat. Coba browser lain atau muat ulang halaman.';
 status($('trackInfo').textContent);throw error;
}
const canvas=r.domElement;
if(r.isCPU){
 const notice=document.createElement('p');notice.setAttribute('role','status');
 notice.textContent='Mode CPU • WebGL tidak tersedia. Pratinjau 360p memakai pencahayaan sederhana. Ekspor resolusi tinggi lebih lambat.';
 $('safeViewport').before(notice);
}
r.shadowMap.enabled=!r.isCPU;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;
const scene=new T.Scene();scene.background=new T.Color(0xd6c9b8);scene.fog=new T.Fog(0xd6c9b8,15,40);const camera=new T.PerspectiveCamera(35,16/9,.1,100);const ambient=new T.HemisphereLight(0xfff4df,0x77849b,2);scene.add(ambient);const sun=new T.DirectionalLight(0xffe4bf,3);sun.position.set(4,8,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);const town=new T.Group();scene.add(town);world(town);const room=bedroom(scene);let actor=hafizChibi();scene.add(actor.root);let resetPose=snapshotPose(actor);const fadeScene=new T.Scene(),fadeCamera=new T.Camera();const fadeMaterial=new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false});const fadeQuad=new T.Mesh(new T.PlaneGeometry(2,2),fadeMaterial);fadeQuad.frustumCulled=false;fadeScene.add(fadeQuad);const subtitleScene=new T.Scene(),subtitleCanvas=document.createElement('canvas');subtitleCanvas.width=1024;subtitleCanvas.height=192;const subtitleCtx=subtitleCanvas.getContext('2d'),subtitleTex=new T.CanvasTexture(subtitleCanvas);subtitleTex.colorSpace=T.SRGBColorSpace;const subtitleMat=new T.MeshBasicMaterial({map:subtitleTex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});const subtitleQuad=new T.Mesh(new T.PlaneGeometry(1,1),subtitleMat);subtitleQuad.frustumCulled=false;subtitleScene.add(subtitleQuad);let lastSubtitle='';
$('air').onchange=$('dof').onchange=()=>{if(projectValid)draw(+$('seek').value)};
$('surfaces').onchange=()=>{if(projectValid&&dynamic){finishSurfaces(dynamic,$('surfaces').checked);lens.reset();draw(+$('seek').value)}};
$('sourcesOnly').onchange=$('day').onchange=$('cine').onchange=$('living').onchange=()=>{lens.reset();if(projectValid)draw(+$('seek').value)};
const weather=atmosphere(scene,camera,sun,ambient);
const roomFrame=windowFrame(),contacts=contactLayer(scene);
const paintSources=sourceLighting(scene,sun,matchMedia("(pointer: coarse)").matches?256:512);
const visual=createVisual(r,scene,camera,sun,$('visualMode'));
$('visualMode').onchange=async()=>{
 const mode=$('visualMode');
 lens.reset();visual.release();
 if(mode.value==='fxaa'){
  mode.disabled=true;
  try{await visual.prepareFX()}
  catch(err){console.warn(err);mode.value='light';status('FXAA tidak tersedia, memakai mode ringan')}
  finally{mode.disabled=false}
 }
 if(projectValid)draw(+$('seek').value);
};
function drawSubtitle(cue){
 if(!cue)return;
 const portrait=camera.aspect<1,ctx=subtitleCtx;
 const key=cue.actor+' '+cue.text+' '+portrait;
 if(key!==lastSubtitle){
  ctx.clearRect(0,0,1024,192);
  let font=53,rows;
  do{
   ctx.font='bold '+font+'px sans-serif';
   rows=[''];
   for(const word of cue.text.split(/\s+/)){
    const last=rows.length-1,line=(rows[last]+' '+word).trim();
    if(rows[last]&&ctx.measureText(line).width>925)rows.push(word);
    else rows[last]=line;
   }
   font--;
  }while(rows.length>2&&font>29);
  if(rows.length>2)rows=[rows[0],rows.slice(1).join(' ')];
  const actor=cue.actor.toUpperCase();
  const width=Math.min(1004,Math.max(240,...rows.map(x=>ctx.measureText(x).width+76)));
  const height=rows.length===1?119:177;
  ctx.fillStyle='rgba(9,17,34,.9)';ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(512-width/2,184-height,width,height,26);else ctx.rect(512-width/2,184-height,width,height);ctx.fill();
  ctx.textAlign='center';ctx.fillStyle='#ffffff';
  rows.forEach((x,i)=>ctx.fillText(x,512,157-58*(rows.length-i-1),926));
  ctx.font='bold 32px sans-serif';ctx.fillStyle='#ffda7b';
  ctx.fillText(actor,512,226-height,width-28);
  subtitleTex.needsUpdate=true;lastSubtitle=key;
 }
 const w=portrait?1.48:1.4,h=w*192/1024*camera.aspect;
 subtitleQuad.scale.set(w,h,1);subtitleQuad.position.set(portrait?-.133333:0,portrait?-.58+h/2:-1+h/2+.045,0);
 const auto=r.autoClear;r.autoClear=false;try{r.clearDepth();r.render(subtitleScene,fadeCamera)}finally{r.autoClear=auto}
}
$('engineVersion').textContent='HAFIZ 5.3.74'+(r.isCPU?' · CPU':' · WebGL');
let locations={select(){}};let audioRole="narration";let supporting=new Map(), attachments={reset(){},apply(){return 0}};let projectValid=false;let tracks=[];let dynamic=new T.Group();scene.add(dynamic);let p=demo,audio=null,buffer=null,playing=false,busy=false,preview=null,ctx=null;
let decoding=false;
function setAudio(data,name,role,pending=false){
 buffer=data;audioRole=role;decoding=pending;
 $('audio').value='';
 $('audioName').textContent=pending?'Membaca audio…':name||'Choose audio file';
 $('render').disabled=busy||pending||!projectValid;
 const duration=outputDuration(p.duration,data);
 $('seek').max=duration;
 const delta=(data?.duration??p.duration)-p.duration;
 $('audioTiming').textContent=!data?'':('Audio '+data.duration.toFixed(2)+' dtk · Video '+duration.toFixed(2)+' dtk'+
  (Math.abs(delta)<.005?'':delta>0?' · Gambar terakhir ditahan '+delta.toFixed(2)+' dtk.':' · Tanpa suara pada '+(-delta).toFixed(2)+' dtk terakhir.'));
}
const selection=audioSelection(setAudio);
function stop(){playing=false;if(preview){try{preview.stop()}catch{}preview=null}}
function exportPlan(){
 return outputPlan($('quality').value,$('ratio').value==='tall',Number($('rate').value),$('ssaa').checked);
}
function showPlan(){
 const q=exportPlan();
 $('spec').textContent=q.width+' × '+q.height+' · '+q.fps+' fps · target '+q.bitrate/1e6+' Mbps'+
  (q.renderWidth!==q.width?' · sampel '+q.renderWidth+' × '+q.renderHeight:'')+
  (q.renderWidth*q.renderHeight>3e6?' · Butuh memori besar. Gunakan Social HD jika perangkat lambat.':'');
}
for(const id of ['quality','rate','ssaa','sharpen'])$(id).onchange=()=>{clearOutput();showPlan()};
function size(){showPlan();lens.reset();const tall=$('ratio').value==='tall';const scale=r.isCPU ? 0.5 : 1;r.setSize((tall?720:1280)*scale,(tall?1280:720)*scale,false);camera.aspect=canvas.width/canvas.height;camera.updateProjectionMatrix()}
function level(t){if(!buffer||audioRole==="soundtrack")return .4+.3*Math.sin(t*12);const a=buffer.getChannelData(0),i=Math.floor(t*buffer.sampleRate),n=Math.min(512,a.length-i);if(n<=0)return 0;let sum=0;for(let j=0;j<n;j++)sum+=a[i+j]**2;return Math.min(1,Math.sqrt(sum/n)*5)}
// Opt-in phone inserts: capture existing 3D shots, then replay them on a physical screen.
let phoneClips=[],phoneFrames=new Map(),phoneTextures=new Map(),capturingPhone=false;
function clearPhoneScreens(){for(const x of phoneTextures.values()){x.mesh.removeFromParent();x.mesh.geometry.dispose();x.mesh.material.dispose();x.tex.dispose()}phoneTextures.clear();phoneFrames.clear();phoneClips=[]}
function preparePhoneScreens(spec){
 if(!Array.isArray(spec)||!spec.length)return;
 phoneClips=spec.slice(0,20).filter(x=>x&&typeof x.object==='string'&&Number.isFinite(x.start)&&Number.isFinite(x.end)&&x.end>x.start&&x.start>=0&&x.end<=p.duration&&['video','message'].includes(x.kind));
 capturingPhone=true;
 try{for(const x of phoneClips){if(x.kind!=='video'||!Number.isFinite(x.sourceStart)||!Number.isFinite(x.sourceEnd)||x.sourceStart<0||x.sourceEnd>p.duration||x.sourceEnd<=x.sourceStart)continue;
 const key=x.sourceStart+':'+x.sourceEnd;if(phoneFrames.has(key))continue;const frames=[];
 for(let i=0;i<36;i++){draw(x.sourceStart+(x.sourceEnd-x.sourceStart)*(i+.5)/36);const a=document.createElement('canvas');a.width=216;a.height=384;a.getContext('2d').drawImage(r.domElement,0,0,216,384);frames.push(a)}phoneFrames.set(key,frames)
 }}finally{capturingPhone=false}
}
function phoneScreenAt(t){
 if(capturingPhone)return false;
 const clip=phoneClips.find(x=>t>=x.start&&t<x.end);if(!clip)return false;
 const obj=dynamic.getObjectByName(clip.object);if(!obj)return false;
 let x=phoneTextures.get(obj);if(!x){const a=document.createElement('canvas');a.width=360;a.height=640;const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(.157,.282),new T.MeshBasicMaterial({map:tex,toneMapped:false}));mesh.position.set(0,-.008,.021);obj.add(mesh);x={a,tex,mesh};phoneTextures.set(obj,x)}
 const g=x.a.getContext('2d'),u=Math.max(0,Math.min(1,(t-clip.start)/(clip.end-clip.start)));g.fillStyle='#101827';g.fillRect(0,0,360,640);g.fillStyle='#ffffff';g.font='bold 23px sans-serif';g.fillText('08:17',18,34);g.font='20px sans-serif';g.fillText(clip.kind==='video'?'REKAMAN VIDEO':'PESAN BARU',18,80);
 if(clip.kind==='video'){const frames=phoneFrames.get(clip.sourceStart+':'+clip.sourceEnd);if(frames?.length)g.drawImage(frames[Math.min(frames.length-1,Math.floor(u*frames.length))],72,100,216,384);g.fillStyle='#fff';g.fillRect(20,510,5,22);g.fillRect(31,510,5,22);g.fillStyle='#475569';g.fillRect(50,518,290,6);g.fillStyle='#60a5fa';g.fillRect(50,518,290*u,6);g.font='bold 24px sans-serif';g.fillStyle='#fff';g.fillText('Tanggal: BESOK',20,580)}
 else{g.fillStyle='#26354c';g.fillRect(12,190,336,220);g.fillStyle='#fff';g.font='bold 34px sans-serif';g.fillText('Hafiz asli',32,280);g.fillText('ditemukan.',32,326);g.font='20px sans-serif';g.fillText('Baru saja',32,375)}
 x.tex.needsUpdate=true;
// Dedicated insert scene: no character geometry can intersect the lens.
const insert=new T.Scene();insert.background=new T.Color('#26303d');
const phone=obj.clone(true);phone.position.set(0,0,0);phone.rotation.set(0,0,0);phone.scale.set(1,1,1);insert.add(phone);
const light=new T.HemisphereLight(0xffffff,0x778899,2.5);insert.add(light);
const key=new T.DirectionalLight(0xffffff,2);key.position.set(2,3,4);insert.add(key);
const cam=new T.PerspectiveCamera(35,camera.aspect,.01,10);
const distance=Math.max(.35/(2*Math.tan(35*Math.PI/360)*.78),.19/(2*Math.tan(35*Math.PI/360)*camera.aspect*.82));
cam.position.set(.012,.005,distance*(1-.035*u));cam.lookAt(0,0,0);
r.setRenderTarget(null);r.clear();r.render(insert,cam);return true
}
// Blend two live viewpoints at the same story time. Keep titles and captions sharp.
let dissolve;
function saveView(){
 if(!dissolve){
  const surface=document.createElement('canvas'),texture=new T.CanvasTexture(surface);
  texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
  const mat=new T.MeshBasicMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
  const layer=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
  ortho.position.z=1;layer.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));
  dissolve={surface,texture,mat,layer,ortho};
 }
 const {surface,texture}=dissolve;
 if(surface.width!==canvas.width||surface.height!==canvas.height){
  texture.dispose();surface.width=canvas.width;surface.height=canvas.height;
 }
 surface.getContext('2d').drawImage(canvas,0,0);texture.needsUpdate=true;
}
function mixView(alpha){
 const {mat,layer,ortho}=dissolve,clear=r.autoClear;
 mat.opacity=alpha;r.autoClear=false;
 try{r.render(layer,ortho)}finally{r.autoClear=clear}
}
function finishFrame(t,screen,shot){poseSupporting(supporting,shot,t,level(screen));const clips=p.performance??[];const castActors=new Map([["hafiz",actor],...[...supporting].map(([id,e])=>[id,e.actor])]);const owners=applyPoseFrame({actors:castActors,clips,motionPlan,t,duration:p.duration,fallbackAction:id=>id==="hafiz"?shot.motion:shot.cast?.[id]?.motion,applyPerformance,secondary:(id,a,info)=>(id==="hafiz"||a.root.visible)&&a.secondary?.(t,info.action),stridePose,dancePose});
const cue=dialogueAt(p.dialogue??[],screen,p.duration);
if(!classroom){if(p.acting==='expressive')expressiveAct(castActors,owners,t,p.attachments,cue,shot,clips,p.dialogue);else act(castActors,owners,t,p.attachments);}
if(p.dialogue?.length){for(const [id,a] of castActors){const active=id===cue?.actor;const mouthLevel=active?(buffer?level(screen):.25+.65*Math.abs(Math.sin(screen*13))):0;if(a.speak)a.speak(mouthLevel);else a.joints.mouth.scale.y=.025+.09*mouthLevel}}effects?.immerse(t,castActors,owners);if(!classroom)applyPoseTargets(castActors,owners,t,p.attachments);attachments.reset();applyTracks(tracks,t,(id,target)=>actingBlocked(id,owners.get(id),t,p.attachments)||(target.endsWith('.head')&&owners.get(id)?.clip?.lookAt));const activeAttachments=attachments.apply(t);wearTimeline?.apply(t);
for(const [id,{clip}] of owners)if(clip?.faceIntensity&&castActors.get(id).root.visible)castActors.get(id).accent(t,clip);

if(classroom){
 for(const [id,a] of castActors)if(id!=='guru'){for(const side of ['left','right']){a.joints[side+'Arm'].rotation.x=-1.36;a.joints[side+'Elbow'].rotation.x=-.52}}
 const guru=castActors.get('guru');guru.speak(.22+.54*Math.abs(Math.sin(t*8)));
 classroom.draw(t,shot,camera);
 ambient.intensity=2.35;sun.intensity=2.1;sun.position.set(-5,8,5);
}
const c=cinematicAt(shot,screen);
if(c.camera){camera.position.set(...c.camera.eye);camera.lookAt(...c.camera.target);camera.fov=c.camera.fov;camera.updateProjectionMatrix()}
if(c.lighting){const l=c.lighting;sun.intensity=l.sun;ambient.intensity=l.ambient;sun.position.set(...l.sunPosition);sun.color.setRGB(...l.sunColor,T.SRGBColorSpace);scene.background.setRGB(...l.background,T.SRGBColorSpace);scene.fog.color.copy(scene.background)}
if(stage52){
 const beatClip=p.performance?.find(k=>k.action==='dance');
 stage52.update(t-(beatClip?.offset??0),beatClip?.bpm??120);
 sun.intensity=2.62;sun.position.set(-3,5,4);ambient.intensity=2.28;
}
$('trackInfo').textContent=(shot.sceneTitle?shot.sceneTitle+' · ':'')+describeTracks(tracks,t)+' · '+(classroom?classroom.count+1:stage52&&p.performance?new Set(p.performance.map(c=>c.actor)).size:1+supporting.size)+' cast · '+activeAttachments+' attached'+(c.camera?' · Camera keys':'')+(c.lighting?' · Light keys':'')+(c.fade>0?' · Fade '+Math.round(c.fade*100)+'%':'');
direct?.(shot,t,camera,castActors,scene);
const sourceConfig=shot.sources??($('sourcesOnly').checked?
 (shot.environment==='bedroom'&&shot.light!=='off'?{lamps:[{position:room.lamp.position.toArray(),color:'#ffc58a',power:12,range:8}]}:{}):null);
const mode=$('day').value;
const day=sourceConfig?(['morning','noon','sunset','night'].includes(mode)?mode:shot.timeOfDay??p.timeOfDay??(shot.environment==='bedroom'?'night':'noon')):daylight(mode,shot,p,c.lighting,stage52);
effects?.draw(t,day);
const extras=scenery?.frame(shot,t,$('living').checked,!visual.useFilm(),day);
if(!shot.pov&&!shot.rig&&!capturingPhone&&phoneScreenAt(screen))return;
if(!shot.orbit&&!shot.pov&&!shot.rig&&!capturingPhone&&lens.capture(camera,castActors,dynamic,extras,c.camera?.target??shot.target,shot))return;
const join=(shot.rig||shot.pov)?cameraJoin(p.shots,shot,screen):null;
const phoneInsert=false;
function paintView(view){
let orbitFocus;
if(join&&!join.mix)orbitFocus=bridgeRig(join,camera,castActors,dynamic,screen);else if(view.pov){orbitFocus=applyPov(view.pov,camera,castActors,dynamic,screen-view.start)}else if(view.rig){orbitFocus=applyRig(view.rig,camera,castActors,dynamic,screen-view.start)}else if(shot.orbit){
 const pose=orbitAt(shot,screen,castActors.get(shot.orbit.actor).root.position.toArray());
 camera.position.set(...pose.eye);camera.lookAt(...pose.target);orbitFocus=pose.target;
}
const focus=orbitFocus??(!capturingPhone&&$('cine').checked?lens.apply(shot,screen,camera):null)??c.camera?.target;
const aperture=!phoneInsert&&$('dof').checked&&visual.useFilm()?(shot.cinematic?.aperture??1):0;
const distance=aperture?focusDepth(camera,shot,screen,castActors,dynamic,focus):0;
visual.light(focus,shot.environment==='bedroom'||shot.light==='off');
const noSky=sourceConfig?.skyPower===0;
const lightSet=noSky?null:roomFrame(day&&shot.windowLight,extras);
visual.daylight(day,ambient,lightSet,noSky?null:shot.windowLight,sourceConfig);
contacts(castActors,shot.contactFloor);
detailPass?.apply(scene);
// Explicit sources own the light rig. Weather attenuates that rig before
// both the mirror pass and the main view, including during camera blends.
paintPov(view.pov&&castActors.get(view.pov.actor).joints.head,()=>
 renderLook(r,scene,t,sourceConfig?'original':shot.look||p.look,shot.lightOrigin??p.lightOrigin,()=>
  paintSources(sourceConfig,day,t-shot.start,()=>
   weather($('air').value,shot,p,t,visual.useFilm(),noSky?null:day,lightSet,visual,()=>{
    effects?.reflect(camera);
    visual.paint(distance,aperture);
   }))));
}
if(join?.mix){
 paintView(join.a);saveView();paintView(join.b);mixView(1-join.u);
}else paintView(shot);
if(!capturingPhone)paintOpening(r,fadeCamera,shot,screen,camera.aspect);if(cue&&!capturingPhone&&!phoneInsert)drawSubtitle(cue);camera.up.set(0,1,0);
if(c.fade>0){fadeMaterial.opacity=c.fade;const auto=r.autoClear;r.autoClear=false;try{r.clearDepth();r.render(fadeScene,fadeCamera)}finally{r.autoClear=auto}}}
let independent=null;
function draw(t){
 t=pictureTime(t,p.duration);
if(independent){
 visual.release();independent.draw(t,r,camera,(sc,paint)=>{detailPass?.apply(sc);renderLook(r,sc,t,p.look,p.lightOrigin,paint)});
 $('trackInfo').textContent='Custom 3D · '+(p.models?.length??0)+' GLB · '+describeTracks(tracks,t);
 return
}
const active=shotAt(p,t);
if(!active.orbit&&!active.pov&&!active.rig&&!capturingPhone&&$('cine').checked&&!classroom&&!stage52&&(!direct||active.cinematic?.subject||active.cinematic?.subjects?.length))lens.prepare(active,camera,draw);
const screen=t; t=worldTime(active,screen);
resetPose();ambient.intensity=2;sun.color.set(0xffe4bf);sun.position.set(4,8,5);if(camera.fov!==35){camera.fov=35;camera.updateProjectionMatrix()}const s=active,u=screen-s.start;const custom=s.environment==='custom';dynamic.visible=custom;locations.select(s.location);if(custom){town.visible=false;room.group.visible=false;scene.background.set(0xbfcddd);scene.fog.color.copy(scene.background);sun.intensity=3;actor.root.visible=s.hideCharacter!==true;actor.pose(t,s.motion,s.expression,level(screen));actor.root.position.set(...(s.position||[2,0,0]));actor.root.rotation.set(0,s.yaw||0,0);const a=s.eye||[5,3,7],b=s.eyeEnd||a;const q=Math.max(0,Math.min(1,u/(s.end-s.start)));camera.position.set(...a.map((v,i)=>v+(b[i]-v)*q));camera.lookAt(...(s.target||[0,1,0]));finishFrame(t,screen,active);return}const night=s.environment==='bedroom';town.visible=!night;room.group.visible=night;scene.background.set(night?0x11182b:0xd6c9b8);scene.fog.color.copy(scene.background);sun.intensity=night?.45:3;if(night){const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};const q=smooth(u/Math.max(.1,s.end-s.start));actor.pose(t,s.motion,s.expression,level(screen));actor.root.visible=s.framing!=='clock';actor.root.position.set(...(s.position||[-.8,0,-.5]));actor.root.rotation.set(0,s.yaw||0,0);if(s.action==='wake'){actor.root.rotation.x=-Math.PI/2*(1-smooth((t-s.start)/3));actor.root.position.y=.9*(1-smooth((t-s.start)/3));}const from=s.eye||[3,2.7,5],to=s.eyeEnd||from;camera.position.set(...from.map((v,i)=>v+(to[i]-v)*q));camera.lookAt(...(s.target||[-.8,1.5,-.5]));room.lamp.intensity=s.light==='off'?0:12;finishFrame(t,screen,active);return}actor.root.visible=true;actor.root.rotation.set(0,0,0);let x=0;for(const k of p.shots){if(k.start>t)break;if(k.motion==='walk')x+=Math.min(t-k.start,k.end-k.start)*.4}actor.root.position.x=x;actor.pose(t,s.motion,s.expression,level(screen));const a=s.camera==='orbit'?.35*Math.sin((t-s.start)*.7):.15,d=s.camera==='close'?4.6:7;camera.position.set(x+Math.sin(a)*d,s.camera==='close'?2.3:2.8,Math.cos(a)*d);camera.lookAt(x,s.camera==='close'?2.155:1.51,0);finishFrame(t,screen,active)}
function load(q){
if(q.bake)throw Error("Run tools/bake.mjs before loading this project");
selection.reset();
if(q.environment==='classroom'&&(q.wearables!==undefined||q.clothPanels!==undefined))throw Error('Wearables require a built-in cast');
const plan=q.environment==='classroom'?classroomPlan(q):null;
if(plan)q=plan.project;
else if(q.crowd!==undefined)throw Error('Crowd requires classroom');

validateLook(q);
const next=checkRoster(validatePerformance(validateCast(validateCinematics(validate(migrateCharacters(compileStory(reviseCatch(q))))))));next.shots.forEach(validateFocus);validateDance(next);validateActing(next);validateEffects(next);validateDressing(next);validateDirection(next);validateSources(next);validateRoomLight(next);planMotion({...next,motionTransitions:'off'});
next.performance=next.performance?.map(c=>({...c}));
const contacts=planContacts(next,id=>id==='hafiz'?1:castProfile(next.cast.find(a=>a.id===id)).height);
const planned=planMotion(next,{pathClear:(c,path)=>roundedPathClear(next,c,path,c.actor==='hafiz'?1:castProfile(next.cast.find(a=>a.id===c.actor)).height)});next.shots.forEach(validateLook);next.look=q.look;next.lightOrigin=q.lightOrigin;const objects=buildObjects(next.objects);markSurfaces(objects,next.objects);polishObjects(objects);finishSurfaces(objects,$('surfaces').checked);console.info('HAFIZ geometry',optimizeGeometry(objects));
const candidate=new Map();let nextTracks,nextAttachments,nextLocations;let nextWear;
const requested=id=>Array.isArray(next.wearables)?next.wearables.filter(x=>x?.actor===id).map(x=>x.slot):[];
const nextActor=hafizChibi(next.outfit,null,next.wardrobe,requested('hafiz'));
try{
  for(const style of next.cast??[]){const a=hafizChibi(style.outfit,castProfile(style),style.wardrobe,requested(style.id));candidate.set(style.id,{actor:a,reset:snapshotPose(a)})}
  const castActors=new Map([...candidate].map(([id,e])=>[id,e.actor]));
  nextTracks=compileTracks(next.tracks,objects,nextActor,next.duration,castActors);
  const allActors=new Map([['hafiz',nextActor],...castActors]);
  nextWear=compileWearables(next.wearables,allActors,next.duration,next.attachments,next.clothPanels);
  nextAttachments=compileAttachments(next.attachments,objects,allActors,next.duration);nextLocations=compileLocations(next,objects);
}catch(e){nextWear?.dispose();disposeObjects(objects);disposeObjects(nextActor.root);for(const e2 of candidate.values())disposeObjects(e2.actor.root);throw e}
stop();independent?.dispose();independent=null;
stage52?.dispose();stage52=next.stage==='sunset'?sunset():null;if(stage52)scene.add(stage52.root);
classroom?.dispose();classroom=plan?makeClassroom(plan):null;
scene.fog.near=classroom?110:15;scene.fog.far=classroom?140:40;
if(classroom){scene.add(classroom.root);classroom.count=plan.seats.length}
disposeObjects(actor.root);actor=nextActor;resetPose=snapshotPose(actor);scene.add(actor.root);for(const e of supporting.values())disposeObjects(e.actor.root);
wearTimeline?.dispose();wearTimeline=nextWear;scene.add(wearTimeline.root);
supporting=candidate;for(const e of supporting.values())scene.add(e.actor.root);attachments=nextAttachments;locations=nextLocations;
scenery?.dispose();tracks=nextTracks;clearPhoneScreens();disposeObjects(dynamic);dynamic=objects;scene.add(dynamic);p=next;lens.reset();motionPlan=planned;
effects?.dispose();effects=createEffects(scene,p);scenery=livingSets(scene,p,dynamic,plan);direct=prepareDirection(p,dynamic);
if(p.aspect==='portrait'||p.aspect==='landscape'){$('ratio').value=p.aspect==='portrait'?'tall':'wide';size()}
$('seek').max=p.duration;$('seek').value=0;preparePhoneScreens(q.phoneScreens);draw(0);projectValid=true;$('render').disabled=false;status('Ready • '+p.duration+' seconds • '+tracks.length+' tracks • '+(classroom?classroom.count+' siswa + 1 guru':(stage52&&p.performance?new Set(p.performance.map(c=>c.actor)).size:supporting.size+1)+' cast')+(contacts.length?' • '+contacts.join(' • '):''))}
async function decode(blob){if(!ctx)ctx=new AudioContext({sampleRate:48000});return ctx.decodeAudioData(await blob.arrayBuffer())}
function clearOutput(){
 const a=$('download');if(a.href.startsWith('blob:'))URL.revokeObjectURL(a.href);
 a.removeAttribute('href');a.textContent='';$('progress').value=0;
}
$('project').onchange=async()=>{
 const controls=['air','surfaces','day','sourcesOnly','dof','cine','living','visualMode','dance52','save52','music52','rigDemo','kelas','zipKelas','castDemo','chibiDemo','project','demo','play','audio','ratio','seek'];
 try{const f=$('project').files[0];if(!f||busy)return;controls.forEach(id=>$(id).disabled=true);clearOutput();projectValid=false;selection.reset();status('Loading project…');stop();$('render').disabled=true;if(f.size>100*1024*1024)throw Error('File too large');let q,b=null,audioLabel="",role="narration";let z;
if(/\.zip$/i.test(f.name)){
 z=await JSZip.loadAsync(f);
 if(Object.values(z.files).reduce((n,e)=>n+(e.dir?0:e._data.uncompressedSize),0)>150*1024*1024)throw Error('Expanded ZIP exceeds 150 MiB');const entry=z.file('project.json');if(!entry)throw Error('ZIP needs project.json');q=JSON.parse(await entry.async('string'));let a=z.file('audio/narration.mp3')||z.file('audio/narration.wav');if(!a){a=z.file('audio/soundtrack.mp3')||z.file('audio/soundtrack.wav');role='soundtrack'}if(a){audioLabel=a.name; b=await decode(await a.async('blob'))}}else q=JSON.parse(await f.text());if(q.format==='hafiz-custom-v1'){
 if((q.wearables!==undefined||q.clothPanels!==undefined))throw Error('Wearables require a built-in cast');
 const {customScene}=await import('./engine/custom.js?v=5.3.74');
 validateLook(q);const candidate=await customScene(q,z);
 stage52?.dispose();stage52=null;classroom?.dispose();classroom=null;independent?.dispose();scenery?.dispose();scenery=null;effects?.dispose();effects=null;independent=candidate;p=q;tracks=candidate.tracks;
 $('ratio').value=p.aspect==='portrait'?'tall':'wide';size();
 $('seek').max=p.duration;$('seek').value=0;
 projectValid=true;$('render').disabled=false;status('Ready • Custom 3D • '+p.duration+' seconds');
}else load(q);
setAudio(b,audioLabel,role);draw(0)}catch(e){projectValid=false;selection.reset();status('Project error: '+e.message)}finally{controls.forEach(id=>$(id).disabled=false);$('project').value=''}};
$('audio').onchange=async()=>{
 if(busy)return;
 stop();clearOutput();
 try{
  await selection.select($('audio').files[0],decode);
  if(!decoding)status(buffer?'Audio '+buffer.duration.toFixed(2)+' s':'Audio cleared');
 }catch(e){status('Audio gagal dibaca. Rekaman sebelumnya dilepas. '+e.message)}
};
$('removeAudio').onclick=()=>{
 if(busy||$('audio').disabled)return;
 stop();clearOutput();selection.reset();status('Audio dilepas');
};
function classForm(){
 if(busy||!$('jumlah').reportValidity()||!$('seed').reportValidity())return;
 const count=$('jumlah').valueAsNumber,seed=$('seed').valueAsNumber;
 return {...classroomDemo,aspect:$('ratio').value==='tall'?'portrait':'landscape',
   crowd:{...classroomDemo.crowd,count,seed,students:classroomDemo.crowd.students.slice(0,count)}};
}
if($('kelas'))$('kelas').onclick=()=>{
 const project=classForm();if(!project)return;
 clearOutput();$('projectName').textContent=project.title;load(project)
};
if($('zipKelas'))$('zipKelas').onclick=async()=>{
 const project=classForm();if(!project)return;
 const zip=new JSZip();zip.file('project.json',JSON.stringify(project,null,2));
 const link=document.createElement('a');link.download='Kelas-'+project.crowd.count+'.zip';
 link.href=URL.createObjectURL(await zip.generateAsync({type:'blob'}));link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
};
let song52=null;
if($('dance52')){
 for(const c of registry)$('lead52').add(new Option(c.name,c.id));
 $('lead52').value='HAFIZ_001';
 $('reset52').onclick=()=>{
  if(busy)return; song52=null;$('song52').textContent='Pilih musik sendiri';
  $('music52').value='';$('bpm52').value=120;$('offset52').value=0;$('hint52').textContent='Musik bawaan • 16 ketukan';
 };
 $('music52').onchange=async()=>{
  const file=$('music52').files[0];
  if(!file)return;
  $('reset52').disabled=$('music52').disabled=$('dance52').disabled=$('save52').disabled=true;
  try{
   if(file.size>25*1024*1024)throw Error('Maksimum 25 MB');
   const song=await decode(file);
   if(song.numberOfChannels>2)throw Error('Gunakan audio mono atau stereo');
   if(song.duration<3||song.duration>120)throw Error('Pilih musik 3–120 detik');
   const guess=detectBeat(song);
   song52=song;$('song52').textContent=file.name;
   if(guess){$('bpm52').value=guess.bpm;$('offset52').value=guess.offset}
   $('hint52').textContent=guess?'Perkiraan '+guess.bpm+' BPM. Sesuaikan bila perlu.':'Tempo belum terbaca. Masukkan BPM manual.';
  }catch(e){$('hint52').textContent=e.message}
  finally{$('reset52').disabled=$('music52').disabled=$('dance52').disabled=$('save52').disabled=false}
 };
 function buildDance(){
  if(busy||!$('bpm52').reportValidity()||!$('offset52').reportValidity())return;
  const bpm=$('bpm52').valueAsNumber,lead=$('lead52').value;
  const project=danceProject({lead,count:lead==='team'?3:1,bpm,offset:$('offset52').valueAsNumber,duration:song52?.duration??960/bpm,style:$('style52').value,aspect:$('ratio').value==='tall'?'portrait':'landscape'});
  let song=song52;
  if(!song){
   const samples=makeBeat(bpm);
   song=new AudioBuffer({length:samples.length,numberOfChannels:1,sampleRate:48000});song.copyToChannel(samples,0)
  }
  stop();clearOutput();load(project);setAudio(song,song52?$('song52').textContent:'Senja · Instrumental','soundtrack');
  $('projectName').textContent=project.title;
  return project;
 }
 $('dance52').onclick=buildDance;
 $('save52').onclick=async()=>{
  const project=buildDance();if(!project)return;
  const zip=new JSZip();zip.file('project.json',JSON.stringify(project,null,2));
  zip.file('audio/soundtrack.wav',wav(buffer));
  const a=document.createElement('a');a.download='Joget-'+project.performance[0].bpm+'.zip';
  a.href=URL.createObjectURL(await zip.generateAsync({type:'blob'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 };
}

const transitionDemo={"version": 1, "character": "HAFIZ_001", "universe": "hafiz-v1", "motionRig": "articulated", "title": "Hafiz \u2022 Jalan, lari, balik arah", "duration": 7, "aspect": "landscape", "cast": [], "performance": [{"actor": "hafiz", "action": "walk", "position": [-2.85, 0, 0], "to": [-1.15, 0, 0], "start": 0, "end": 1.6, "expression": "happy", "locomotion": "grounded"}, {"actor": "hafiz", "action": "run", "position": [-1.15, 0, 0], "to": [2.25, 0, 0], "start": 1.6, "end": 3.7, "expression": "happy", "locomotion": "grounded"}, {"actor": "hafiz", "action": "walk", "position": [2.25, 0, 0], "to": [-1.45, 0, 0], "start": 3.7, "end": 7, "expression": "happy", "locomotion": "grounded"}], "shots": [{"start": 0, "end": 7, "hideCharacter": false, "cast": {}, "position": [-2.85, 0, 0], "motion": "idle", "camera": "wide", "environment": "custom", "cinematic": {"camera": [{"time": 0, "eye": [0.25, 2.85, 7.45], "target": [-0.25, 1.42, 0], "fov": 34}, {"time": 7, "eye": [0.25, 2.85, 7.45], "target": [-0.25, 1.42, 0], "fov": 34}]}}], "objects": [{"id": "mark0", "type": "box", "size": [24, 0.14, 24], "position": [0, -0.07, 0], "color": "#abc6db"}, {"id": "mark1", "type": "box", "size": [0.013, 0.003, 16], "position": [-8, 0.002, 0], "color": "#87a6c0"}, {"id": "mark2", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, -8], "color": "#87a6c0"}, {"id": "mark3", "type": "box", "size": [0.013, 0.003, 16], "position": [-7, 0.002, 0], "color": "#87a6c0"}, {"id": "mark4", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, -7], "color": "#87a6c0"}, {"id": "mark5", "type": "box", "size": [0.013, 0.003, 16], "position": [-6, 0.002, 0], "color": "#87a6c0"}, {"id": "mark6", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, -6], "color": "#87a6c0"}, {"id": "mark7", "type": "box", "size": [0.013, 0.003, 16], "position": [-5, 0.002, 0], "color": "#87a6c0"}, {"id": "mark8", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, -5], "color": "#87a6c0"}, {"id": "mark9", "type": "box", "size": [0.013, 0.003, 16], "position": [-4, 0.002, 0], "color": "#87a6c0"}, {"id": "mark10", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, -4], "color": "#87a6c0"}, {"id": "mark11", "type": "box", "size": [0.013, 0.003, 16], "position": [-3, 0.002, 0], "color": "#87a6c0"}, {"id": "mark12", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, -3], "color": "#87a6c0"}, {"id": "mark13", "type": "box", "size": [0.013, 0.003, 16], "position": [-2, 0.002, 0], "color": "#87a6c0"}, {"id": "mark14", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, -2], "color": "#87a6c0"}, {"id": "mark15", "type": "box", "size": [0.013, 0.003, 16], "position": [-1, 0.002, 0], "color": "#87a6c0"}, {"id": "mark16", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, -1], "color": "#87a6c0"}, {"id": "mark17", "type": "box", "size": [0.013, 0.003, 16], "position": [0, 0.002, 0], "color": "#87a6c0"}, {"id": "mark18", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, 0], "color": "#87a6c0"}, {"id": "mark19", "type": "box", "size": [0.013, 0.003, 16], "position": [1, 0.002, 0], "color": "#87a6c0"}, {"id": "mark20", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, 1], "color": "#87a6c0"}, {"id": "mark21", "type": "box", "size": [0.013, 0.003, 16], "position": [2, 0.002, 0], "color": "#87a6c0"}, {"id": "mark22", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, 2], "color": "#87a6c0"}, {"id": "mark23", "type": "box", "size": [0.013, 0.003, 16], "position": [3, 0.002, 0], "color": "#87a6c0"}, {"id": "mark24", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, 3], "color": "#87a6c0"}, {"id": "mark25", "type": "box", "size": [0.013, 0.003, 16], "position": [4, 0.002, 0], "color": "#87a6c0"}, {"id": "mark26", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, 4], "color": "#87a6c0"}, {"id": "mark27", "type": "box", "size": [0.013, 0.003, 16], "position": [5, 0.002, 0], "color": "#87a6c0"}, {"id": "mark28", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, 5], "color": "#87a6c0"}, {"id": "mark29", "type": "box", "size": [0.013, 0.003, 16], "position": [6, 0.002, 0], "color": "#87a6c0"}, {"id": "mark30", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, 6], "color": "#87a6c0"}, {"id": "mark31", "type": "box", "size": [0.013, 0.003, 16], "position": [7, 0.002, 0], "color": "#87a6c0"}, {"id": "mark32", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, 7], "color": "#87a6c0"}, {"id": "mark33", "type": "box", "size": [0.013, 0.003, 16], "position": [8, 0.002, 0], "color": "#87a6c0"}, {"id": "mark34", "type": "box", "size": [16, 0.003, 0.013], "position": [0, 0.002, 8], "color": "#87a6c0"}, {"id": "mark35", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.25, 0.006, 1.05], "color": "#fa5f27"}, {"id": "mark36", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.387052501831054, 0.006, 1.041017104442501], "color": "#087c88"}, {"id": "mark37", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.5217599973576466, 0.006, 1.0142221176035218], "color": "#087c88"}, {"id": "mark38", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.651817603983344, 0.006, 0.9700735091368511], "color": "#087c88"}, {"id": "mark39", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.775, 0.006, 0.9093266739736606], "color": "#087c88"}, {"id": "mark40", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.889199500459157, 0.006, 0.833021007305797], "color": "#087c88"}, {"id": "mark41", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.9924621202458748, 0.006, 0.742462120245875], "color": "#087c88"}, {"id": "mark42", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [3.083021007305797, 0.006, 0.6391995004591567], "color": "#087c88"}, {"id": "mark43", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [3.1593266739736605, 0.006, 0.5250000000000001], "color": "#087c88"}, {"id": "mark44", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [3.220073509136851, 0.006, 0.4018176039833444], "color": "#087c88"}, {"id": "mark45", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [3.2642221176035218, 0.006, 0.2717599973576468], "color": "#087c88"}, {"id": "mark46", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [3.291017104442501, 0.006, 0.1370525018310543], "color": "#087c88"}, {"id": "mark47", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [3.3, 0.006, 6.429395695523605e-17], "color": "#fa5f27"}, {"id": "mark48", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [3.291017104442501, 0.006, -0.1370525018310542], "color": "#087c88"}, {"id": "mark49", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [3.2642221176035218, 0.006, -0.27175999735764667], "color": "#087c88"}, {"id": "mark50", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [3.220073509136851, 0.006, -0.401817603983344], "color": "#087c88"}, {"id": "mark51", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [3.1593266739736605, 0.006, -0.5249999999999998], "color": "#087c88"}, {"id": "mark52", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [3.083021007305797, 0.006, -0.6391995004591567], "color": "#087c88"}, {"id": "mark53", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.992462120245875, 0.006, -0.7424621202458749], "color": "#087c88"}, {"id": "mark54", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.889199500459157, 0.006, -0.8330210073057969], "color": "#087c88"}, {"id": "mark55", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.775, 0.006, -0.9093266739736606], "color": "#087c88"}, {"id": "mark56", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.6518176039833445, 0.006, -0.9700735091368511], "color": "#087c88"}, {"id": "mark57", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.521759997357647, 0.006, -1.0142221176035215], "color": "#087c88"}, {"id": "mark58", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.3870525018310547, 0.006, -1.041017104442501], "color": "#087c88"}, {"id": "mark59", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.25, 0.006, -1.05], "color": "#fa5f27"}, {"id": "mark60", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.112947498168946, 0.006, -1.041017104442501], "color": "#087c88"}, {"id": "mark61", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.9782400026423532, 0.006, -1.0142221176035218], "color": "#087c88"}, {"id": "mark62", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.848182396016656, 0.006, -0.9700735091368512], "color": "#087c88"}, {"id": "mark63", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.7250000000000003, 0.006, -0.9093266739736608], "color": "#087c88"}, {"id": "mark64", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.6108004995408431, 0.006, -0.833021007305797], "color": "#087c88"}, {"id": "mark65", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.5075378797541255, 0.006, -0.7424621202458753], "color": "#087c88"}, {"id": "mark66", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.4169789926942031, 0.006, -0.639199500459157], "color": "#087c88"}, {"id": "mark67", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.3406733260263395, 0.006, -0.5250000000000005], "color": "#087c88"}, {"id": "mark68", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.279926490863149, 0.006, -0.401817603983344], "color": "#087c88"}, {"id": "mark69", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.2357778823964782, 0.006, -0.27175999735764667], "color": "#087c88"}, {"id": "mark70", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.208982895557499, 0.006, -0.13705250183105422], "color": "#087c88"}, {"id": "mark71", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.2, 0.006, -1.9288187086570813e-16], "color": "#fa5f27"}, {"id": "mark72", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.208982895557499, 0.006, 0.13705250183105383], "color": "#087c88"}, {"id": "mark73", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.235777882396478, 0.006, 0.27175999735764633], "color": "#087c88"}, {"id": "mark74", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.2799264908631487, 0.006, 0.40181760398334365], "color": "#087c88"}, {"id": "mark75", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.3406733260263395, 0.006, 0.5250000000000001], "color": "#087c88"}, {"id": "mark76", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.4169789926942025, 0.006, 0.6391995004591559], "color": "#087c88"}, {"id": "mark77", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.5075378797541248, 0.006, 0.7424621202458748], "color": "#087c88"}, {"id": "mark78", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.6108004995408431, 0.006, 0.8330210073057968], "color": "#087c88"}, {"id": "mark79", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.7249999999999996, 0.006, 0.9093266739736603], "color": "#087c88"}, {"id": "mark80", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.848182396016656, 0.006, 0.9700735091368512], "color": "#087c88"}, {"id": "mark81", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [1.9782400026423523, 0.006, 1.0142221176035215], "color": "#087c88"}, {"id": "mark82", "type": "cylinder", "size": [0.052, 0.009, 0.052], "position": [2.112947498168946, 0.006, 1.041017104442501], "color": "#087c88"}, {"id": "mark83", "type": "box", "size": [0.6, 0.07, 0.6], "position": [-3.75, 0.035, -0.6], "color": "#19364f"}, {"id": "mark84", "type": "cylinder", "size": [0.28, 0.22, 0.28], "position": [-3.75, 0.18, -0.6], "color": "#f6601c"}, {"id": "mark85", "type": "cylinder", "size": [0.28, 0.22, 0.28], "position": [-3.75, 0.4, -0.6], "color": "#fffafa"}, {"id": "mark86", "type": "cylinder", "size": [0.28, 0.22, 0.28], "position": [-3.75, 0.62, -0.6], "color": "#f6601c"}, {"id": "mark87", "type": "box", "size": [0.6, 0.07, 0.6], "position": [3.28, 0.035, -0.6], "color": "#19364f"}, {"id": "mark88", "type": "cylinder", "size": [0.28, 0.22, 0.28], "position": [3.28, 0.18, -0.6], "color": "#0a98a6"}, {"id": "mark89", "type": "cylinder", "size": [0.28, 0.22, 0.28], "position": [3.28, 0.4, -0.6], "color": "#fffafa"}, {"id": "mark90", "type": "cylinder", "size": [0.28, 0.22, 0.28], "position": [3.28, 0.62, -0.6], "color": "#0a98a6"}]};
if($('transitionDemo'))$('transitionDemo').onclick=()=>{
 if(busy)return;
 stop();clearOutput();
 $('projectName').textContent=transitionDemo.title;load(transitionDemo);
};
const pivotDemo={"version":1,"character":"HAFIZ_001","universe":"hafiz-v1","motionRig":"articulated","title":"Hafiz • Balik badan 180°","duration":5,"aspect":"landscape","cast":[],"performance":[{"actor":"hafiz","action":"idle","position":[0,0,0],"start":0,"end":2.5,"yaw":0,"yawEnd":3.141592653589793,"locomotion":"pivot","expression":"happy"},{"actor":"hafiz","action":"idle","position":[0,0,0],"start":2.5,"end":5,"yaw":3.141592653589793,"yawEnd":0,"locomotion":"pivot","expression":"happy"}],"shots":[{"start":0,"end":5,"hideCharacter":false,"cast":{},"position":[0,0,0],"motion":"idle","camera":"wide","environment":"custom","cinematic":{"camera":[{"time":0,"eye":[1.5,2.95,6],"target":[0,1.46,0],"fov":38},{"time":5,"eye":[1.5,2.95,6],"target":[0,1.46,0],"fov":38}]}}],"objects":[{"id":"mark0","type":"box","size":[24,0.14,24],"position":[0,-0.07,0],"color":"#abc6db"},{"id":"mark1","type":"box","size":[0.013,0.003,16],"position":[-8,0.002,0],"color":"#87a6c0"},{"id":"mark2","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-8],"color":"#87a6c0"},{"id":"mark3","type":"box","size":[0.013,0.003,16],"position":[-7,0.002,0],"color":"#87a6c0"},{"id":"mark4","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-7],"color":"#87a6c0"},{"id":"mark5","type":"box","size":[0.013,0.003,16],"position":[-6,0.002,0],"color":"#87a6c0"},{"id":"mark6","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-6],"color":"#87a6c0"},{"id":"mark7","type":"box","size":[0.013,0.003,16],"position":[-5,0.002,0],"color":"#87a6c0"},{"id":"mark8","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-5],"color":"#87a6c0"},{"id":"mark9","type":"box","size":[0.013,0.003,16],"position":[-4,0.002,0],"color":"#87a6c0"},{"id":"mark10","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-4],"color":"#87a6c0"},{"id":"mark11","type":"box","size":[0.013,0.003,16],"position":[-3,0.002,0],"color":"#87a6c0"},{"id":"mark12","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-3],"color":"#87a6c0"},{"id":"mark13","type":"box","size":[0.013,0.003,16],"position":[-2,0.002,0],"color":"#87a6c0"},{"id":"mark14","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-2],"color":"#87a6c0"},{"id":"mark15","type":"box","size":[0.013,0.003,16],"position":[-1,0.002,0],"color":"#87a6c0"},{"id":"mark16","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-1],"color":"#87a6c0"},{"id":"mark17","type":"box","size":[0.013,0.003,16],"position":[0,0.002,0],"color":"#87a6c0"},{"id":"mark18","type":"box","size":[16,0.003,0.013],"position":[0,0.002,0],"color":"#87a6c0"},{"id":"mark19","type":"box","size":[0.013,0.003,16],"position":[1,0.002,0],"color":"#87a6c0"},{"id":"mark20","type":"box","size":[16,0.003,0.013],"position":[0,0.002,1],"color":"#87a6c0"},{"id":"mark21","type":"box","size":[0.013,0.003,16],"position":[2,0.002,0],"color":"#87a6c0"},{"id":"mark22","type":"box","size":[16,0.003,0.013],"position":[0,0.002,2],"color":"#87a6c0"},{"id":"mark23","type":"box","size":[0.013,0.003,16],"position":[3,0.002,0],"color":"#87a6c0"},{"id":"mark24","type":"box","size":[16,0.003,0.013],"position":[0,0.002,3],"color":"#87a6c0"},{"id":"mark25","type":"box","size":[0.013,0.003,16],"position":[4,0.002,0],"color":"#87a6c0"},{"id":"mark26","type":"box","size":[16,0.003,0.013],"position":[0,0.002,4],"color":"#87a6c0"},{"id":"mark27","type":"box","size":[0.013,0.003,16],"position":[5,0.002,0],"color":"#87a6c0"},{"id":"mark28","type":"box","size":[16,0.003,0.013],"position":[0,0.002,5],"color":"#87a6c0"},{"id":"mark29","type":"box","size":[0.013,0.003,16],"position":[6,0.002,0],"color":"#87a6c0"},{"id":"mark30","type":"box","size":[16,0.003,0.013],"position":[0,0.002,6],"color":"#87a6c0"},{"id":"mark31","type":"box","size":[0.013,0.003,16],"position":[7,0.002,0],"color":"#87a6c0"},{"id":"mark32","type":"box","size":[16,0.003,0.013],"position":[0,0.002,7],"color":"#87a6c0"},{"id":"mark33","type":"box","size":[0.013,0.003,16],"position":[8,0.002,0],"color":"#87a6c0"},{"id":"mark34","type":"box","size":[16,0.003,0.013],"position":[0,0.002,8],"color":"#87a6c0"},{"id":"mark35","type":"cylinder","size":[0.052,0.009,0.052],"position":[0,0.006,1.05],"color":"#fa5f27"},{"id":"mark36","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.13705250183105416,0.006,1.041017104442501],"color":"#087c88"},{"id":"mark37","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.2717599973576468,0.006,1.0142221176035218],"color":"#087c88"},{"id":"mark38","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.40181760398334426,0.006,0.9700735091368511],"color":"#087c88"},{"id":"mark39","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.5249999999999999,0.006,0.9093266739736606],"color":"#087c88"},{"id":"mark40","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.6391995004591567,0.006,0.833021007305797],"color":"#087c88"},{"id":"mark41","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.7424621202458749,0.006,0.742462120245875],"color":"#087c88"},{"id":"mark42","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.833021007305797,0.006,0.6391995004591567],"color":"#087c88"},{"id":"mark43","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.9093266739736605,0.006,0.5250000000000001],"color":"#087c88"},{"id":"mark44","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.9700735091368511,0.006,0.4018176039833444],"color":"#087c88"},{"id":"mark45","type":"cylinder","size":[0.052,0.009,0.052],"position":[1.0142221176035218,0.006,0.2717599973576468],"color":"#087c88"},{"id":"mark46","type":"cylinder","size":[0.052,0.009,0.052],"position":[1.041017104442501,0.006,0.1370525018310543],"color":"#087c88"},{"id":"mark47","type":"cylinder","size":[0.052,0.009,0.052],"position":[1.05,0.006,6.429395695523605e-17],"color":"#fa5f27"},{"id":"mark48","type":"cylinder","size":[0.052,0.009,0.052],"position":[1.041017104442501,0.006,-0.1370525018310542],"color":"#087c88"},{"id":"mark49","type":"cylinder","size":[0.052,0.009,0.052],"position":[1.0142221176035218,0.006,-0.27175999735764667],"color":"#087c88"},{"id":"mark50","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.9700735091368512,0.006,-0.401817603983344],"color":"#087c88"},{"id":"mark51","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.9093266739736606,0.006,-0.5249999999999998],"color":"#087c88"},{"id":"mark52","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.833021007305797,0.006,-0.6391995004591567],"color":"#087c88"},{"id":"mark53","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.742462120245875,0.006,-0.7424621202458749],"color":"#087c88"},{"id":"mark54","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.639199500459157,0.006,-0.8330210073057969],"color":"#087c88"},{"id":"mark55","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.5249999999999999,0.006,-0.9093266739736606],"color":"#087c88"},{"id":"mark56","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.40181760398334443,0.006,-0.9700735091368511],"color":"#087c88"},{"id":"mark57","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.27175999735764705,0.006,-1.0142221176035215],"color":"#087c88"},{"id":"mark58","type":"cylinder","size":[0.052,0.009,0.052],"position":[0.1370525018310546,0.006,-1.041017104442501],"color":"#087c88"},{"id":"mark59","type":"cylinder","size":[0.052,0.009,0.052],"position":[1.285879139104721e-16,0.006,-1.05],"color":"#fa5f27"},{"id":"mark60","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.13705250183105436,0.006,-1.041017104442501],"color":"#087c88"},{"id":"mark61","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.27175999735764683,0.006,-1.0142221176035218],"color":"#087c88"},{"id":"mark62","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.40181760398334415,0.006,-0.9700735091368512],"color":"#087c88"},{"id":"mark63","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.5249999999999997,0.006,-0.9093266739736608],"color":"#087c88"},{"id":"mark64","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.6391995004591567,0.006,-0.833021007305797],"color":"#087c88"},{"id":"mark65","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.7424621202458745,0.006,-0.7424621202458753],"color":"#087c88"},{"id":"mark66","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.8330210073057968,0.006,-0.639199500459157],"color":"#087c88"},{"id":"mark67","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.9093266739736604,0.006,-0.5250000000000005],"color":"#087c88"},{"id":"mark68","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.9700735091368512,0.006,-0.401817603983344],"color":"#087c88"},{"id":"mark69","type":"cylinder","size":[0.052,0.009,0.052],"position":[-1.0142221176035218,0.006,-0.27175999735764667],"color":"#087c88"},{"id":"mark70","type":"cylinder","size":[0.052,0.009,0.052],"position":[-1.041017104442501,0.006,-0.13705250183105422],"color":"#087c88"},{"id":"mark71","type":"cylinder","size":[0.052,0.009,0.052],"position":[-1.05,0.006,-1.9288187086570813e-16],"color":"#fa5f27"},{"id":"mark72","type":"cylinder","size":[0.052,0.009,0.052],"position":[-1.041017104442501,0.006,0.13705250183105383],"color":"#087c88"},{"id":"mark73","type":"cylinder","size":[0.052,0.009,0.052],"position":[-1.014222117603522,0.006,0.27175999735764633],"color":"#087c88"},{"id":"mark74","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.9700735091368513,0.006,0.40181760398334365],"color":"#087c88"},{"id":"mark75","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.9093266739736605,0.006,0.5250000000000001],"color":"#087c88"},{"id":"mark76","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.8330210073057975,0.006,0.6391995004591559],"color":"#087c88"},{"id":"mark77","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.7424621202458751,0.006,0.7424621202458748],"color":"#087c88"},{"id":"mark78","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.639199500459157,0.006,0.8330210073057968],"color":"#087c88"},{"id":"mark79","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.5250000000000005,0.006,0.9093266739736603],"color":"#087c88"},{"id":"mark80","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.40181760398334404,0.006,0.9700735091368512],"color":"#087c88"},{"id":"mark81","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.27175999735764766,0.006,1.0142221176035215],"color":"#087c88"},{"id":"mark82","type":"cylinder","size":[0.052,0.009,0.052],"position":[-0.13705250183105427,0.006,1.041017104442501],"color":"#087c88"},{"id":"mark83","type":"box","size":[0.6,0.07,0.6],"position":[-1.77,0.035,-0.6],"color":"#19364f"},{"id":"mark84","type":"cylinder","size":[0.28,0.22,0.28],"position":[-1.77,0.18,-0.6],"color":"#f6601c"},{"id":"mark85","type":"cylinder","size":[0.28,0.22,0.28],"position":[-1.77,0.4,-0.6],"color":"#fffafa"},{"id":"mark86","type":"cylinder","size":[0.28,0.22,0.28],"position":[-1.77,0.62,-0.6],"color":"#f6601c"},{"id":"mark87","type":"box","size":[0.6,0.07,0.6],"position":[1.77,0.035,-0.6],"color":"#19364f"},{"id":"mark88","type":"cylinder","size":[0.28,0.22,0.28],"position":[1.77,0.18,-0.6],"color":"#0a98a6"},{"id":"mark89","type":"cylinder","size":[0.28,0.22,0.28],"position":[1.77,0.4,-0.6],"color":"#fffafa"},{"id":"mark90","type":"cylinder","size":[0.28,0.22,0.28],"position":[1.77,0.62,-0.6],"color":"#0a98a6"}]};
if($('pivotDemo'))$('pivotDemo').onclick=()=>{
 if(busy)return;
 stop();clearOutput();
 $('projectName').textContent=pivotDemo.title;load(pivotDemo);
};
const turnDemo={"version":1,"character":"HAFIZ_001","universe":"hafiz-v1","motionRig":"articulated","title":"Hafiz • Belok 90°","duration":8,"aspect":"landscape","cast":[],"performance":[{"actor":"hafiz","action":"walk","start":0,"end":2.9,"position":[-2,0,-2.7],"to":[-2,0,0.75],"locomotion":"grounded","expression":"happy"},{"actor":"hafiz","action":"walk","start":2.9,"end":5,"position":[-2,0,0.75],"to":[-0.65,0,2.1],"curve":[-2,0,2.1],"locomotion":"grounded","expression":"happy"},{"actor":"hafiz","action":"walk","start":5,"end":8,"position":[-0.65,0,2.1],"to":[3,0,2.1],"locomotion":"grounded","expression":"happy"}],"shots":[{"start":0,"end":8,"hideCharacter":false,"cast":{},"position":[-2,0,-2.7],"motion":"idle","camera":"wide","environment":"custom","cinematic":{"camera":[{"time":0,"eye":[2,8,8],"target":[-0.35,1,0],"fov":42},{"time":8,"eye":[2,8,8],"target":[-0.35,1,0],"fov":42}]}}],"objects":[{"id":"mark0","type":"box","size":[24,0.14,24],"position":[0,-0.07,0],"color":"#abc6db"},{"id":"mark1","type":"box","size":[0.013,0.003,16],"position":[-8,0.002,0],"color":"#87a6c0"},{"id":"mark2","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-8],"color":"#87a6c0"},{"id":"mark3","type":"box","size":[0.013,0.003,16],"position":[-7,0.002,0],"color":"#87a6c0"},{"id":"mark4","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-7],"color":"#87a6c0"},{"id":"mark5","type":"box","size":[0.013,0.003,16],"position":[-6,0.002,0],"color":"#87a6c0"},{"id":"mark6","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-6],"color":"#87a6c0"},{"id":"mark7","type":"box","size":[0.013,0.003,16],"position":[-5,0.002,0],"color":"#87a6c0"},{"id":"mark8","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-5],"color":"#87a6c0"},{"id":"mark9","type":"box","size":[0.013,0.003,16],"position":[-4,0.002,0],"color":"#87a6c0"},{"id":"mark10","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-4],"color":"#87a6c0"},{"id":"mark11","type":"box","size":[0.013,0.003,16],"position":[-3,0.002,0],"color":"#87a6c0"},{"id":"mark12","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-3],"color":"#87a6c0"},{"id":"mark13","type":"box","size":[0.013,0.003,16],"position":[-2,0.002,0],"color":"#87a6c0"},{"id":"mark14","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-2],"color":"#87a6c0"},{"id":"mark15","type":"box","size":[0.013,0.003,16],"position":[-1,0.002,0],"color":"#87a6c0"},{"id":"mark16","type":"box","size":[16,0.003,0.013],"position":[0,0.002,-1],"color":"#87a6c0"},{"id":"mark17","type":"box","size":[0.013,0.003,16],"position":[0,0.002,0],"color":"#87a6c0"},{"id":"mark18","type":"box","size":[16,0.003,0.013],"position":[0,0.002,0],"color":"#87a6c0"},{"id":"mark19","type":"box","size":[0.013,0.003,16],"position":[1,0.002,0],"color":"#87a6c0"},{"id":"mark20","type":"box","size":[16,0.003,0.013],"position":[0,0.002,1],"color":"#87a6c0"},{"id":"mark21","type":"box","size":[0.013,0.003,16],"position":[2,0.002,0],"color":"#87a6c0"},{"id":"mark22","type":"box","size":[16,0.003,0.013],"position":[0,0.002,2],"color":"#87a6c0"},{"id":"mark23","type":"box","size":[0.013,0.003,16],"position":[3,0.002,0],"color":"#87a6c0"},{"id":"mark24","type":"box","size":[16,0.003,0.013],"position":[0,0.002,3],"color":"#87a6c0"},{"id":"mark25","type":"box","size":[0.013,0.003,16],"position":[4,0.002,0],"color":"#87a6c0"},{"id":"mark26","type":"box","size":[16,0.003,0.013],"position":[0,0.002,4],"color":"#87a6c0"},{"id":"mark27","type":"box","size":[0.013,0.003,16],"position":[5,0.002,0],"color":"#87a6c0"},{"id":"mark28","type":"box","size":[16,0.003,0.013],"position":[0,0.002,5],"color":"#87a6c0"},{"id":"mark29","type":"box","size":[0.013,0.003,16],"position":[6,0.002,0],"color":"#87a6c0"},{"id":"mark30","type":"box","size":[16,0.003,0.013],"position":[0,0.002,6],"color":"#87a6c0"},{"id":"mark31","type":"box","size":[0.013,0.003,16],"position":[7,0.002,0],"color":"#87a6c0"},{"id":"mark32","type":"box","size":[16,0.003,0.013],"position":[0,0.002,7],"color":"#87a6c0"},{"id":"mark33","type":"box","size":[0.013,0.003,16],"position":[8,0.002,0],"color":"#87a6c0"},{"id":"mark34","type":"box","size":[16,0.003,0.013],"position":[0,0.002,8],"color":"#87a6c0"},{"id":"mark35","type":"cylinder","size":[0.116,0.015,0.116],"position":[-2,0.012,-2.7],"color":"#007b83"},{"id":"mark36","type":"cylinder","size":[0.116,0.015,0.116],"position":[-2,0.012,-2.3984254402717005],"color":"#007b83"},{"id":"mark37","type":"cylinder","size":[0.116,0.015,0.116],"position":[-2,0.012,-2.084443920200398],"color":"#007b83"},{"id":"mark38","type":"cylinder","size":[0.116,0.015,0.116],"position":[-2,0.012,-1.7860597813107897],"color":"#007b83"},{"id":"mark39","type":"cylinder","size":[0.116,0.015,0.116],"position":[-2,0.012,-1.5021508450235044],"color":"#007b83"},{"id":"mark40","type":"cylinder","size":[0.116,0.015,0.116],"position":[-2,0.012,-1.199892531964425],"color":"#007b83"},{"id":"mark41","type":"cylinder","size":[0.116,0.015,0.116],"position":[-2,0.012,-0.8865191906085346],"color":"#007b83"},{"id":"mark42","type":"cylinder","size":[0.116,0.015,0.116],"position":[-2,0.012,-0.5692651694308162],"color":"#007b83"},{"id":"mark43","type":"cylinder","size":[0.116,0.015,0.116],"position":[-2,0.012,-0.2553648169062521],"color":"#007b83"},{"id":"mark44","type":"cylinder","size":[0.116,0.015,0.116],"position":[-2,0.012,0.04794751849017276],"color":"#007b83"},{"id":"mark45","type":"cylinder","size":[0.116,0.015,0.116],"position":[-2,0.012,0.33343748828347897],"color":"#007b83"},{"id":"mark46","type":"cylinder","size":[0.116,0.015,0.116],"position":[-2,0.012,0.6343322498238493],"color":"#007b83"},{"id":"mark47","type":"cylinder","size":[0.116,0.015,0.116],"position":[-1.9933785977033915,0.012,0.9324273616993792],"color":"#007b83"},{"id":"mark48","type":"cylinder","size":[0.116,0.015,0.116],"position":[-1.95186421581448,0.012,1.2116399454367883],"color":"#007b83"},{"id":"mark49","type":"cylinder","size":[0.116,0.015,0.116],"position":[-1.8493368060668718,0.012,1.501279043088999],"color":"#007b83"},{"id":"mark50","type":"cylinder","size":[0.116,0.015,0.116],"position":[-1.6763586594875945,0.012,1.7483136248570008],"color":"#007b83"},{"id":"mark51","type":"cylinder","size":[0.116,0.015,0.116],"position":[-1.43623227986858,0.012,1.931011666860359],"color":"#007b83"},{"id":"mark52","type":"cylinder","size":[0.116,0.015,0.116],"position":[-1.1493870976938787,0.012,2.0425630360700713],"color":"#007b83"},{"id":"mark53","type":"cylinder","size":[0.116,0.015,0.116],"position":[-0.8703143089223037,0.012,2.09018600856439],"color":"#007b83"},{"id":"mark54","type":"cylinder","size":[0.116,0.015,0.116],"position":[-0.5730679859098308,0.012,2.1],"color":"#007b83"},{"id":"mark55","type":"cylinder","size":[0.116,0.015,0.116],"position":[-0.2748023954022202,0.012,2.1],"color":"#007b83"},{"id":"mark56","type":"cylinder","size":[0.116,0.015,0.116],"position":[0.010456110822160247,0.012,2.1],"color":"#007b83"},{"id":"mark57","type":"cylinder","size":[0.116,0.015,0.116],"position":[0.3156656286353824,0.012,2.1],"color":"#007b83"},{"id":"mark58","type":"cylinder","size":[0.116,0.015,0.116],"position":[0.6338400972330088,0.012,2.1],"color":"#007b83"},{"id":"mark59","type":"cylinder","size":[0.116,0.015,0.116],"position":[0.9579934558106012,0.012,2.1],"color":"#007b83"},{"id":"mark60","type":"cylinder","size":[0.116,0.015,0.116],"position":[1.2811396435637223,0.012,2.1],"color":"#007b83"},{"id":"mark61","type":"cylinder","size":[0.116,0.015,0.116],"position":[1.5962925996879327,0.012,2.1],"color":"#007b83"},{"id":"mark62","type":"cylinder","size":[0.116,0.015,0.116],"position":[1.896466263378795,0.012,2.1],"color":"#007b83"},{"id":"mark63","type":"cylinder","size":[0.116,0.015,0.116],"position":[2.2184165715299398,0.012,2.1],"color":"#007b83"},{"id":"mark64","type":"cylinder","size":[0.116,0.015,0.116],"position":[2.499375987515196,0.012,2.1],"color":"#007b83"},{"id":"mark65","type":"cylinder","size":[0.116,0.015,0.116],"position":[2.7825247408338893,0.012,2.1],"color":"#007b83"},{"id":"mark66","type":"cylinder","size":[0.77,0.018,0.77],"position":[-2,0.014,-2.7],"color":"#007b83"},{"id":"mark67","type":"cylinder","size":[0.54,0.01,0.54],"position":[-2,0.024,-2.7],"color":"#e9fffc"},{"id":"mark68","type":"cylinder","size":[0.77,0.018,0.77],"position":[3,0.014,2.1],"color":"#007b83"},{"id":"mark69","type":"cylinder","size":[0.54,0.01,0.54],"position":[3,0.024,2.1],"color":"#e9fffc"},{"id":"mark70","type":"box","size":[0.46,0.09,0.46],"position":[-2.8,0.045,2.9],"color":"#ed5525"},{"id":"mark71","type":"cylinder","size":[0.32,0.105,0.32],"position":[-2.8,0.145,2.9],"color":"#fb6029"},{"id":"mark72","type":"cylinder","size":[0.27,0.105,0.27],"position":[-2.8,0.249,2.9],"color":"#fff8ef"},{"id":"mark73","type":"cylinder","size":[0.22,0.105,0.22],"position":[-2.8,0.353,2.9],"color":"#fb6029"},{"id":"mark74","type":"cylinder","size":[0.16999999999999998,0.105,0.16999999999999998],"position":[-2.8,0.45699999999999996,2.9],"color":"#fff8ef"},{"id":"mark75","type":"cylinder","size":[0.12,0.105,0.12],"position":[-2.8,0.5609999999999999,2.9],"color":"#fb6029"},{"id":"mark76","type":"box","size":[0.46,0.09,0.46],"position":[-1.1,0.045,1.18],"color":"#ed5525"},{"id":"mark77","type":"cylinder","size":[0.32,0.105,0.32],"position":[-1.1,0.145,1.18],"color":"#fb6029"},{"id":"mark78","type":"cylinder","size":[0.27,0.105,0.27],"position":[-1.1,0.249,1.18],"color":"#fff8ef"},{"id":"mark79","type":"cylinder","size":[0.22,0.105,0.22],"position":[-1.1,0.353,1.18],"color":"#fb6029"},{"id":"mark80","type":"cylinder","size":[0.16999999999999998,0.105,0.16999999999999998],"position":[-1.1,0.45699999999999996,1.18],"color":"#fff8ef"},{"id":"mark81","type":"cylinder","size":[0.12,0.105,0.12],"position":[-1.1,0.5609999999999999,1.18],"color":"#fb6029"},{"id":"mark82","type":"box","size":[0.46,0.09,0.46],"position":[4.1,0.045,2.1],"color":"#ed5525"},{"id":"mark83","type":"cylinder","size":[0.32,0.105,0.32],"position":[4.1,0.145,2.1],"color":"#fb6029"},{"id":"mark84","type":"cylinder","size":[0.27,0.105,0.27],"position":[4.1,0.249,2.1],"color":"#fff8ef"},{"id":"mark85","type":"cylinder","size":[0.22,0.105,0.22],"position":[4.1,0.353,2.1],"color":"#fb6029"},{"id":"mark86","type":"cylinder","size":[0.16999999999999998,0.105,0.16999999999999998],"position":[4.1,0.45699999999999996,2.1],"color":"#fff8ef"},{"id":"mark87","type":"cylinder","size":[0.12,0.105,0.12],"position":[4.1,0.5609999999999999,2.1],"color":"#fb6029"},{"id":"mark88","type":"box","size":[0.46,0.09,0.46],"position":[-2.8,0.045,-2.7],"color":"#ed5525"},{"id":"mark89","type":"cylinder","size":[0.32,0.105,0.32],"position":[-2.8,0.145,-2.7],"color":"#fb6029"},{"id":"mark90","type":"cylinder","size":[0.27,0.105,0.27],"position":[-2.8,0.249,-2.7],"color":"#fff8ef"},{"id":"mark91","type":"cylinder","size":[0.22,0.105,0.22],"position":[-2.8,0.353,-2.7],"color":"#fb6029"},{"id":"mark92","type":"cylinder","size":[0.16999999999999998,0.105,0.16999999999999998],"position":[-2.8,0.45699999999999996,-2.7],"color":"#fff8ef"},{"id":"mark93","type":"cylinder","size":[0.12,0.105,0.12],"position":[-2.8,0.5609999999999999,-2.7],"color":"#fb6029"}]};
if($('turnDemo'))$('turnDemo').onclick=()=>{
 if(busy)return;
 stop();clearOutput();
 $('projectName').textContent=turnDemo.title;load(turnDemo);
};
const strideDemo={"version":1,"character":"HAFIZ_001","universe":"hafiz-v1","motionRig":"articulated","title":"Langkah Hafiz \u00b7 Jalan, lari, sapa","duration":8,"aspect":"landscape","stage":"sunset","cast":[],"performance":[{"actor":"hafiz","action":"walk","start":0,"end":2.4,"position":[-3.6,0,-2.25],"expression":"happy","to":[-1.68,0,-0.81],"locomotion":"grounded","gesture":"wave"},{"actor":"hafiz","action":"run","start":2.4,"end":4.6,"position":[-1.68,0,-0.81],"expression":"happy","to":[2.16,0,2.07],"locomotion":"grounded"},{"actor":"hafiz","action":"walk","start":4.6,"end":6.6,"position":[2.16,0,2.07],"expression":"happy","to":[3.6,0,3.15],"locomotion":"grounded"},{"actor":"hafiz","action":"wave","start":6.6,"end":8,"position":[3.6,0,3.15],"expression":"happy","yaw":0.9272952180016123,"yawEnd":0.1}],"shots":[{"start":0,"end":8,"hideCharacter":false,"cast":{},"position":[0,0,0],"motion":"idle","camera":"wide","environment":"custom","cinematic":{"camera":[{"time":0,"eye":[-4.8,1.64,4.32],"target":[-3.24,1.52,-2.25],"fov":38},{"time":0.8,"eye":[-4.248,1.5754694895766326,4.290925368185167],"target":[-2.944,1.52,-2.028],"fov":38},{"time":1.6,"eye":[-3.2720000000000002,1.4139101642719176,4.732149238935474],"target":[-2.224,1.52,-1.488],"fov":38},{"time":2.4,"eye":[-2.112,1.2355182219748406,5.523587886807097],"target":[-1.3199999999999998,1.52,-0.81],"fov":38},{"time":3.5,"eye":[0.2400000000000002,1.120009188797451,7.3827741296913665],"target":[0.6799999999999999,1.52,0.69],"fov":38},{"time":4.6,"eye":[2.4320000000000004,1.2391731341227183,8.987791851271712],"target":[2.52,1.52,2.07],"fov":38},{"time":5.6,"eye":[3.7359999999999998,1.4636633276049276,9.598943323255313],"target":[3.504,1.52,2.808],"fov":38},{"time":6.6,"eye":[4.512,1.624838782713116,9.610960522770318],"target":[3.8520000000000003,1.52,3.15],"fov":38},{"time":7.4,"eye":[4.768,1.6217587686843422,9.405452166465931],"target":[3.708,1.52,3.15],"fov":38},{"time":8,"eye":[4.96,1.538171341778386,9.373724613681818],"target":[3.6,1.52,3.15],"fov":38}],"easing":"linear"}}]};
if($('strideDemo'))$('strideDemo').onclick=()=>{
 if(busy)return;
 clearOutput();
 $('projectName').textContent=strideDemo.title;load(strideDemo);
};
const rigDemo={"version":1,"character":"HAFIZ_001","universe":"hafiz-v1","motionRig":"articulated","title":"Hafiz \u2022 Latihan keseimbangan","aspect":"landscape","duration":5,"objects":[{"id":"ground","type":"cylinder","size":[28,0.1,28],"position":[0,-0.05,0],"color":"#a1bace"}],"shots":[{"start":0,"end":5,"environment":"custom","motion":"idle","expression":"happy","position":[0,0,0],"camera":"wide","cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[1.6,2.2,5.45],"target":[0,1.64,0.05],"fov":39},{"time":2.65,"eye":[5.55,1.7,1.32],"target":[0,1.64,0.05],"fov":39},{"time":5,"eye":[2.55,1.8,5.1],"target":[0,1.64,0.05],"fov":39}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[3,6,5],"sunColor":"#ffe4cb","background":"#9fcdd7"}]}}],"performance":[],"tracks":[{"target":"hafiz.root","property":"position","easing":"smooth","keys":[{"time":0,"value":[0,0.006,0]},{"time":0.68,"value":[-0.1,-0.00039,0]},{"time":1.25,"value":[-0.18,-0.01489,0]},{"time":3.39,"value":[-0.18,-0.01489,0]},{"time":4,"value":[-0.1,-0.00039,0]},{"time":4.62,"value":[0,0.006,0]}]},{"target":"hafiz.rightArm","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[-0.06,0,0.17]},{"time":0.9,"value":[-0.52,0,0.24]},{"time":1.73,"value":[-0.67,0,0.24]},{"time":2.55,"value":[-0.68,0,0.23]},{"time":3.32,"value":[-0.49,0,0.24]},{"time":4.25,"value":[-0.03,0,0.16]},{"time":5,"value":[-0.11,0,0.18]}]},{"target":"hafiz.rightElbow","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[-0.12,0,0]},{"time":0.84,"value":[-1.09,0,0]},{"time":1.77,"value":[-1.56,0,0]},{"time":2.6,"value":[-0.47,0,0]},{"time":3.33,"value":[-1.52,0,0]},{"time":4.41,"value":[-0.13,0,0]},{"time":5,"value":[-0.16,0,0]}]},{"target":"hafiz.leftArm","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[0,0,-0.16]},{"time":1.2,"value":[-0.54,0,-0.71]},{"time":3.43,"value":[-0.74,0,-0.76]},{"time":4.41,"value":[0,0,-0.17]}]},{"target":"hafiz.leftElbow","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[-0.06,0,0]},{"time":1.15,"value":[-0.48,0,0]},{"time":3.64,"value":[-0.33,0,0]},{"time":4.53,"value":[-0.1,0,0]}]},{"target":"hafiz.rightLeg","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[0,0,0]},{"time":0.65,"value":[0,0,0]},{"time":1.8,"value":[-1.43,0,0.07]},{"time":2.6,"value":[-1.34,0,0.065]},{"time":3.25,"value":[-1.43,0,0.07]},{"time":4.25,"value":[0,0,0]}]},{"target":"hafiz.rightKnee","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[0,0,0]},{"time":0.65,"value":[0,0,0]},{"time":1.8,"value":[1.55,0,0]},{"time":2.6,"value":[0.38,0,0]},{"time":3.25,"value":[1.53,0,0]},{"time":4.25,"value":[0,0,0]}]},{"target":"hafiz.head","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[0.22,0,0]},{"time":1.52,"value":[0.07,0.28,0.015]},{"time":2.8,"value":[0.04,0.35,0.065]},{"time":3.8,"value":[0.15,0.23,0]},{"time":4.6,"value":[-0.02,0.25,0]},{"time":5,"value":[0.025,0.26,0]}]},{"target":"hafiz.leftLeg","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[0,0,0.0]},{"time":0.68,"value":[0,0,0.127572]},{"time":1.25,"value":[0,0,0.231058]},{"time":3.39,"value":[0,0,0.231058]},{"time":4,"value":[0,0,0.127572]},{"time":4.62,"value":[0,0,0.0]}]},{"target":"hafiz.leftFoot","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[0,0,-0.0]},{"time":0.68,"value":[0,0,-0.127572]},{"time":1.25,"value":[0,0,-0.231058]},{"time":3.39,"value":[0,0,-0.231058]},{"time":4,"value":[0,0,-0.127572]},{"time":4.62,"value":[0,0,-0.0]}]}]};
if($('rigDemo'))$('rigDemo').onclick=()=>{
 if(busy)return;
 clearOutput();
 $('projectName').textContent=rigDemo.title;load(rigDemo);
};
const castDemo={"version":1,"character":"HAFIZ_001","universe":"hafiz-v1","motionRig":"articulated","title":"Hafiz dan Kawan","aspect":"landscape","duration":12,"objects":[{"id":"ground","type":"cylinder","size":[28,0.1,28],"position":[0,-0.05,0],"color":"#bdcfea"}],"shots":[{"start":0,"end":3,"environment":"custom","motion":"idle","expression":"neutral","position":[0,0,0],"hideCharacter":false,"camera":"wide","cast":{"mama":{"position":[-2.13,0,0]},"papa":{"position":[2.13,0,0]}},"cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[-0.46,2.16,7.16],"target":[0,1.77,0],"fov":34},{"time":3,"eye":[0.46,2.16,7.16],"target":[0,1.77,0],"fov":34}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[-3,5,5],"sunColor":"#ffe4cb","background":"#c9e2e0"}]}},{"start":3,"end":6,"environment":"custom","motion":"idle","expression":"neutral","position":[0,0,0],"hideCharacter":true,"camera":"wide","cast":{"hana":{"position":[-2.15,0,0]},"atqo":{"position":[0,0,0]},"raka":{"position":[2.15,0,0]}},"cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[-0.46,2.16,7.16],"target":[0,1.69,0],"fov":34},{"time":3,"eye":[0.46,2.16,7.16],"target":[0,1.69,0],"fov":34}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[-3,5,5],"sunColor":"#ffe4cb","background":"#ffdfcd"}]}},{"start":6,"end":9,"environment":"custom","motion":"idle","expression":"neutral","position":[0,0,0],"hideCharacter":true,"camera":"wide","cast":{"naufal":{"position":[-2.15,0,0]},"bu_ratna":{"position":[0,0,0]},"pak_bayu":{"position":[2.15,0,0]}},"cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[-0.46,2.16,7.16],"target":[0,1.73,0],"fov":34},{"time":3,"eye":[0.46,2.16,7.16],"target":[0,1.73,0],"fov":34}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[-3,5,5],"sunColor":"#ffe4cb","background":"#d3dff9"}]}},{"start":9,"end":12,"environment":"custom","motion":"idle","expression":"neutral","position":[0,0,0],"hideCharacter":true,"camera":"wide","cast":{"bu_sari":{"position":[-2.15,0,0]},"nisa":{"position":[0,0,0]},"bimo":{"position":[2.15,0,0]}},"cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[-0.46,2.16,7.16],"target":[0,1.62,0],"fov":34},{"time":3,"eye":[0.46,2.16,7.16],"target":[0,1.62,0],"fov":34}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[-3,5,5],"sunColor":"#ffe4cb","background":"#e7d9ed"}]}}],"performance":[{"actor":"hafiz","start":0,"end":3,"position":[0,0,0],"action":"wave","expression":"happy","yaw":-0.075,"yawEnd":0.07},{"actor":"mama","start":0,"end":3,"position":[-2.13,0,0],"action":"idle","expression":"neutral","yaw":0.15077999999999997,"yawEnd":0.29578},{"actor":"papa","start":0,"end":3,"position":[2.13,0,0],"action":"idle","expression":"happy","yaw":-0.30078,"yawEnd":-0.15577999999999997},{"actor":"hana","start":3,"end":6,"position":[-2.15,0,0],"action":"wave","expression":"happy","yaw":0.15289999999999998,"yawEnd":0.2979},{"actor":"atqo","start":3,"end":6,"position":[0,0,0],"action":"idle","expression":"happy","yaw":-0.075,"yawEnd":0.07},{"actor":"raka","start":3,"end":6,"position":[2.15,0,0],"action":"idle","expression":"neutral","yaw":-0.3029,"yawEnd":-0.15789999999999998},{"actor":"naufal","start":6,"end":9,"position":[-2.15,0,0],"action":"idle","expression":"happy","yaw":0.15289999999999998,"yawEnd":0.2979},{"actor":"bu_ratna","start":6,"end":9,"position":[0,0,0],"action":"wave","expression":"neutral","yaw":-0.075,"yawEnd":0.07},{"actor":"pak_bayu","start":6,"end":9,"position":[2.15,0,0],"action":"idle","expression":"happy","yaw":-0.3029,"yawEnd":-0.15789999999999998},{"actor":"bu_sari","start":9,"end":12,"position":[-2.15,0,0],"action":"idle","expression":"neutral","yaw":0.15289999999999998,"yawEnd":0.2979},{"actor":"nisa","start":9,"end":12,"position":[0,0,0],"action":"wave","expression":"happy","yaw":-0.075,"yawEnd":0.07},{"actor":"bimo","start":9,"end":12,"position":[2.15,0,0],"action":"idle","expression":"neutral","yaw":-0.3029,"yawEnd":-0.15789999999999998}],"cast":[{"id":"mama","identity":"MAMA_002"},{"id":"papa","identity":"PAPA_003"},{"id":"hana","identity":"HANA_004"},{"id":"atqo","identity":"ATQO_005"},{"id":"raka","identity":"RAKA_006"},{"id":"naufal","identity":"NAUFAL_007"},{"id":"bu_ratna","identity":"BU_RATNA_008"},{"id":"pak_bayu","identity":"PAK_BAYU_009"},{"id":"bu_sari","identity":"BU_SARI_010"},{"id":"nisa","identity":"NISA_011"},{"id":"bimo","identity":"BIMO_012"}]};
if($('castDemo'))$('castDemo').onclick=()=>{if(busy)return;clearOutput();$('projectName').textContent='Hafiz dan Kawan';load(castDemo)};
const chibiDemo={"version":1,"character":"HAFIZ_001","universe":"hafiz-v1","motionRig":"articulated","title":"Hafiz Chibi C","aspect":"landscape","duration":8,"objects":[{"id":"ground","type":"cylinder","size":[28,0.1,28],"position":[0,-0.05,0],"color":"#bdcfea"}],"shots":[{"start":0,"end":3,"environment":"custom","motion":"walk","expression":"neutral","position":[0,0,0],"camera":"wide","cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[2.9,2.1,4.8],"target":[0,1.55,-1.55],"fov":34},{"time":3,"eye":[0.6,2,6.2],"target":[0,1.55,0],"fov":35}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[-3,5,5],"sunColor":"#ffe4cb","background":"#b9cff0"}]}},{"start":3,"end":5,"environment":"custom","motion":"idle","expression":"surprised","position":[0,0,0],"camera":"wide","cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[-1.4,2.33,4.18],"target":[0,2.22,0],"fov":33},{"time":2,"eye":[0.3,2.36,4.35],"target":[0,2.22,0],"fov":33}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[-3,5,5],"sunColor":"#ffe4cb","background":"#b9cff0"}]}},{"start":5,"end":8,"environment":"custom","motion":"wave","expression":"happy","position":[0,0,0],"camera":"wide","cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[-1.05,1.95,5.9],"target":[0,1.565,0],"fov":36},{"time":3,"eye":[1.25,2.1,5.9],"target":[0,1.565,0],"fov":36}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[-3,5,5],"sunColor":"#ffe4cb","background":"#b9cff0"}]}}],"performance":[{"actor":"hafiz","start":0,"end":3,"position":[0,0,-1.55],"to":[0,0,0],"action":"walk","expression":"neutral"},{"actor":"hafiz","start":3,"end":5,"position":[0,0,0],"action":"idle","expression":"surprised","yaw":-0.25,"yawEnd":0.025},{"actor":"hafiz","start":5,"end":8,"position":[0,0,0],"action":"wave","expression":"happy","yaw":-0.13,"yawEnd":0.19}]};
if($('chibiDemo'))$('chibiDemo').onclick=()=>{if(busy)return;clearOutput();$('projectName').textContent='Hafiz Chibi C';load(chibiDemo)};
$('demo').onclick=()=>{clearOutput();$('projectName').textContent='Sample project';load({...demo,universe:'hafiz-v1',motionRig:'articulated'})};$('ratio').onchange=()=>{stop();clearOutput();size();draw(0)};$('seek').oninput=()=>{stop();draw(+$('seek').value)};
$('play').onclick=async()=>{if(busy||decoding||!projectValid)return;if(playing){stop();return}playing=true;if(buffer){if(!ctx)ctx=new AudioContext({sampleRate:48000});await ctx.resume();if(!playing)return;preview=ctx.createBufferSource();preview.buffer=buffer;preview.connect(ctx.destination);preview.start()}const clock=buffer?()=>ctx.currentTime:()=>performance.now()/1000;
 const start=clock();function tick(){if(!playing)return;const t=clock()-start;if(t>=outputDuration(p.duration,buffer)){stop();return}draw(t);$('seek').value=t;requestAnimationFrame(tick)}tick()};
$('render').onclick=async()=>{if(busy||decoding||!projectValid)return;busy=true;stop();clearOutput();let enc,ae,resized=false;const ids=['quality','rate','ssaa','sharpen','air','surfaces','day','sourcesOnly','dof','cine','living','visualMode','dance52','save52','music52','rigDemo','kelas','zipKelas','castDemo','chibiDemo','project','audio','ratio','demo','play','render','seek'];ids.forEach(id=>$(id).disabled=true);try{if(!window.VideoEncoder)throw Error('Use Chrome with WebCodecs over HTTPS');const plan=exportPlan(),{fps,width,height,renderWidth,renderHeight}=plan;
const n=Math.ceil(outputDuration(p.duration,buffer)*fps),ab=buffer;
const config=await selectEncoder(plan,VideoEncoder);
if(!r.isCPU){
 const gl=r.getContext(),limit=Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),gl.getParameter(gl.MAX_TEXTURE_SIZE));
 if(Math.max(renderWidth,renderHeight)>limit)throw Error('Ukuran melebihi batas GPU. Matikan supersampling atau turunkan resolusi.');
}
let audioBitrate=256000;
let audioCodec='aac';
if(ab){
  if(!window.AudioEncoder)throw Error('AudioEncoder unavailable');
  const supports=async codec=>(await AudioEncoder.isConfigSupported({codec,sampleRate:ab.sampleRate,numberOfChannels:ab.numberOfChannels,bitrate:audioBitrate})).supported;
  if(!await supports('mp4a.40.2')){
    audioBitrate=128000;
    if(!await supports('mp4a.40.2')){
      audioCodec='opus';audioBitrate=256000;
      if(!await supports('opus')){audioBitrate=128000;if(!await supports('opus'))throw Error('AAC and Opus unsupported')}
    }
  }
}
resized=true;
if(!r.isCPU&&Math.min(width,height)>=1080)detailPass=exportDetails(r,plan);
visual.release();lens.reset();
r.setSize(renderWidth,renderHeight,false);
camera.aspect=width/height;camera.updateProjectionMatrix();
const frame=frameSource(canvas,plan,$('sharpen').checked);
const mux=new Muxer({firstTimestampBehavior:'offset',target:new ArrayBufferTarget(),video:{codec:'avc',width,height},...(ab?{audio:{codec:audioCodec,sampleRate:ab.sampleRate,numberOfChannels:ab.numberOfChannels}}:{}),fastStart:'in-memory'});let err;enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>err=e});enc.configure(config);if(ab){const cfg={codec:audioCodec==='aac'?'mp4a.40.2':'opus',sampleRate:ab.sampleRate,numberOfChannels:ab.numberOfChannels,bitrate:audioBitrate};ae=new AudioEncoder({output:(c,m)=>mux.addAudioChunk(c,m),error:e=>err=e});ae.configure(cfg);const samples=Math.max(ab.length,Math.round(p.duration*ab.sampleRate));for(let i=0;i<samples;i+=1024){const len=Math.min(1024,samples-i),data=planarBlock(ab,i,len);const a=new AudioData({format:'f32-planar',sampleRate:ab.sampleRate,numberOfFrames:len,numberOfChannels:ab.numberOfChannels,timestamp:Math.round(i*1e6/ab.sampleRate),data});ae.encode(a);a.close();while(ae.encodeQueueSize>20&&!err)await new Promise(resolve=>setTimeout(resolve,1));if(err)throw err}await ae.flush()}for(let i=0;i<n;i++){if(err)throw err;if(i/fps<p.duration)draw(i/fps);
if(!r.isCPU&&(r.getContext().isContextLost()||r.getContext().drawingBufferWidth!==renderWidth||r.getContext().drawingBufferHeight!==renderHeight))throw Error('GPU tidak cukup. Matikan supersampling atau turunkan resolusi.');
const timestamp=Math.round(i*1e6/fps);
const f=new VideoFrame(frame(),{timestamp,duration:Math.round((i+1)*1e6/fps)-timestamp});
try{enc.encode(f,{keyFrame:i%(2*fps)===0})}finally{f.close()}if(enc.encodeQueueSize>(width*height>4000000?1:5))await enc.flush();$('progress').value=(i+1)/n;status('Rendering '+(i+1)+'/'+n);if(i%5===0)await new Promise(resolve=>setTimeout(resolve,0))}await enc.flush();if(err)throw err;mux.finalize();const a=$('download');if(a.href.startsWith('blob:'))URL.revokeObjectURL(a.href);a.href=URL.createObjectURL(new Blob([mux.target.buffer],{type:'video/mp4'}));a.download=(p.title?p.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'hafiz':'hafiz')+'.mp4';a.textContent='Download MP4';status('Export complete • HAFIZ 5.3.74'+' • '+width+'×'+height+' '+fps+' fps • '+config.codec+' • '+tracks.length+' tracks'+(ab?' • '+audioCodec.toUpperCase()+' '+audioBitrate/1000+' kbps':''))}catch(e){status(e.message)}finally{if(enc&&enc.state!=='closed')enc.close();if(ae&&ae.state!=='closed')ae.close();busy=false;ids.forEach(id=>$(id).disabled=false);
if(resized){detailPass?.restore();detailPass=null;visual.release();size();draw(+$('seek').value)}
}};size();if($('dance52')&&new URLSearchParams(location.search).get('demo')==='dance')$('dance52').click();else if($('rigDemo')&&new URLSearchParams(location.search).get('demo')==='rig')$('rigDemo').click();else if($('kelas')&&new URLSearchParams(location.search).get('demo')==='kelas')$('kelas').click();else if($('castDemo')&&new URLSearchParams(location.search).get('demo')==='cast')$('castDemo').click();else if($('chibiDemo')&&new URLSearchParams(location.search).get('demo')==='chibi')$('chibiDemo').click();else load({...demo,universe:'hafiz-v1',motionRig:'articulated'});


function migrateCharacters(p){if(p.universe!==undefined)return p;if(p.cast?.some(c=>c.npc||c.wardrobe))throw Error('Use universe: hafiz-v1 for NPCs and wardrobe');const used=new Set();const pool=registry.filter(c=>c.id!=="HAFIZ_001");const cast=(p.cast??[]).map(c=>{const key=c.id.toLowerCase().replace(/[^a-z0-9]/g,"");const v=pool.find(x=>!used.has(x.id)&&x.name.toLowerCase().replace(/[^a-z0-9]/g,"")===key)??pool.find(x=>!used.has(x.id));if(!v)throw Error("Character limit exceeded");used.add(v.id);return {id:c.id,identity:v.id,outfit:c.outfit??"default"}});return {...p,universe:"hafiz-v1",motionRig:"articulated",cast};}
