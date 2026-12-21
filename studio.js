import {planMotion,stridePose} from './engine/locomotion.js?v=1';
let motionPlan=new Map();
import {dancePose,validateDance} from './engine/dance.js?v=1';
import {makeBeat,detectBeat,wav} from './engine/rhythm.js?v=1';
import {danceProject,sunset} from './engine/dance-stage.js?v=1';
import {registry} from './engine/registry.js?v=4.7.0';
let stage52=null;
import {classroomDemo,classroomPlan,makeClassroom} from './engine/classroom.js?v=1';
let classroom=null;
import {renderLook,validateLook} from './engine/looks.js?v=4.7.6';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {Muxer,ArrayBufferTarget} from 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/+esm';
import JSZip from 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm';
import {buildObjects,disposeObjects} from './engine/geometry-builder.js?v=4.7.0';
import {ENGINE_VERSION,snapshotPose,compileTracks,applyTracks,describeTracks} from './engine/animation-engine.js?v=4.7.6';
import {validateCinematics,cinematicAt} from './engine/cinematics.js?v=4.7.0';
import {validateCast,compileAttachments,poseSupporting} from './engine/cast.js?v=4.7.0';
import {validatePerformance,applyPerformance,dialogueAt} from './engine/performance.js?v=5.2';
import {compileStory,compileLocations} from './engine/story.js?v=4.7.0';
import {hafizChibi} from './engine/hafiz-chibi.js?v=5.2';

import {checkRoster,identity} from './engine/registry.js?v=4.7.0';
import {character} from './engine/character.js?v=4.7.0';
import {bedroom} from './engine/bedroom.js?v=4.7.0';
import {world} from './engine/world.js?v=4.7.0';
import {demo,validate,shotAt} from './engine/project.js?v=4.7.0';
const $=id=>document.getElementById(id),canvas=$('canvas'),status=s=>$('status').textContent=s;
const r=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;
const scene=new T.Scene();scene.background=new T.Color(0xd6c9b8);scene.fog=new T.Fog(0xd6c9b8,15,40);const camera=new T.PerspectiveCamera(35,16/9,.1,100);const ambient=new T.HemisphereLight(0xfff4df,0x77849b,2);scene.add(ambient);const sun=new T.DirectionalLight(0xffe4bf,3);sun.position.set(4,8,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);const town=new T.Group();scene.add(town);world(town);const room=bedroom(scene);let actor=character();scene.add(actor.root);let resetPose=snapshotPose(actor);const fadeScene=new T.Scene(),fadeCamera=new T.Camera();const fadeMaterial=new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false});const fadeQuad=new T.Mesh(new T.PlaneGeometry(2,2),fadeMaterial);fadeQuad.frustumCulled=false;fadeScene.add(fadeQuad);const subtitleScene=new T.Scene(),subtitleCanvas=document.createElement('canvas');subtitleCanvas.width=1024;subtitleCanvas.height=192;const subtitleCtx=subtitleCanvas.getContext('2d'),subtitleTex=new T.CanvasTexture(subtitleCanvas);subtitleTex.colorSpace=T.SRGBColorSpace;const subtitleMat=new T.MeshBasicMaterial({map:subtitleTex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});const subtitleQuad=new T.Mesh(new T.PlaneGeometry(1,1),subtitleMat);subtitleQuad.frustumCulled=false;subtitleScene.add(subtitleQuad);let lastSubtitle='';
function drawSubtitle(cue){
const key=cue?cue.actor+': '+cue.text:'';
if(!key)return;
if(key!==lastSubtitle){
subtitleCtx.clearRect(0,0,1024,192);subtitleCtx.fillStyle='rgba(10,15,24,0.83)';subtitleCtx.fillRect(16,12,992,168);
subtitleCtx.font='bold 28px sans-serif';subtitleCtx.fillStyle='#f4c979';subtitleCtx.textAlign='center';subtitleCtx.fillText(cue.actor.toUpperCase(),512,49);
subtitleCtx.font='40px sans-serif';subtitleCtx.fillStyle='#ffffff';const lines=[];let line='';
for(const word of cue.text.split(/\s+/)){if(line&&subtitleCtx.measureText(line+' '+word).width>920){lines.push(line);line=word}else line+=(line?' ':'')+word}if(line)lines.push(line);
lines.slice(0,2).forEach((l,i)=>subtitleCtx.fillText(i===1&&lines.length>2?l+'…':l,512,103+i*48,920));
subtitleTex.needsUpdate=true;lastSubtitle=key;
}
const w=1.85,h=w*192/1024*camera.aspect;subtitleQuad.scale.set(w,h,1);subtitleQuad.position.set(0,-1+h/2+.045,0);
const auto=r.autoClear;r.autoClear=false;try{r.clearDepth();r.render(subtitleScene,fadeCamera)}finally{r.autoClear=auto}
}
$('engineVersion').textContent='Motion 5.2.1 · 30 FPS';
let locations={select(){}};let audioRole="narration";let supporting=new Map(), attachments={reset(){},apply(){return 0}};let projectValid=false;let tracks=[];let dynamic=new T.Group();scene.add(dynamic);let p=demo,audio=null,buffer=null,playing=false,busy=false,preview=null,ctx=null;
function stop(){playing=false;if(preview){try{preview.stop()}catch{}preview=null}}
function size(){const tall=$('ratio').value==='tall';r.setSize(tall?720:1280,tall?1280:720,false);camera.aspect=canvas.width/canvas.height;camera.updateProjectionMatrix()}
function level(t){if(!buffer||audioRole==="soundtrack")return .4+.3*Math.sin(t*12);const a=buffer.getChannelData(0),i=Math.floor(t*buffer.sampleRate),n=Math.min(512,a.length-i);if(n<=0)return 0;let sum=0;for(let j=0;j<n;j++)sum+=a[i+j]**2;return Math.min(1,Math.sqrt(sum/n)*5)}
function finishFrame(t){const shot=shotAt(p,t);poseSupporting(supporting,shot,t,level(t));const castActors=new Map([["hafiz",actor],...[...supporting].map(([id,e])=>[id,e.actor])]);applyPerformance(castActors,p.performance??[],t,p.duration);actor.secondary?.(t,p.performance?.find(k=>k.actor==="hafiz"&&k.start<=t&&t<k.end)?.action??shot.motion);for(const [id,{actor:a}] of supporting)if(a.root.visible)a.secondary?.(t,p.performance?.find(k=>k.actor===id&&k.start<=t&&t<k.end)?.action??shot.cast?.[id]?.motion);for(const clip of p.performance??[]){
 if(motionPlan.has(clip)&&t>=clip.start&&(t<clip.end||(t===p.duration&&clip.end===t)))stridePose(castActors.get(clip.actor),motionPlan.get(clip),t);
 if(clip.action==='dance'&&t>=clip.start&&(t<clip.end||(t===p.duration&&clip.end===t)))dancePose(castActors.get(clip.actor),clip,t);
}
const cue=dialogueAt(p.dialogue??[],t,p.duration);if(p.dialogue?.length){for(const [id,a] of castActors){const active=id===cue?.actor;const mouthLevel=active?(buffer?level(t):.25+.65*Math.abs(Math.sin(t*13))):0;if(a.speak)a.speak(mouthLevel);else a.joints.mouth.scale.y=.025+.09*mouthLevel}}attachments.reset();applyTracks(tracks,t);const activeAttachments=attachments.apply(t);
if(classroom){
 for(const [id,a] of castActors)if(id!=='guru'){for(const side of ['left','right']){a.joints[side+'Arm'].rotation.x=-1.36;a.joints[side+'Elbow'].rotation.x=-.52}}
 const guru=castActors.get('guru');guru.speak(.22+.54*Math.abs(Math.sin(t*8)));
 classroom.draw(t,shot,camera);
 ambient.intensity=2.35;sun.intensity=2.1;sun.position.set(-5,8,5);
}
const c=cinematicAt(shotAt(p,t),t);
if(c.camera){camera.position.set(...c.camera.eye);camera.lookAt(...c.camera.target);camera.fov=c.camera.fov;camera.updateProjectionMatrix()}
if(c.lighting){const l=c.lighting;sun.intensity=l.sun;ambient.intensity=l.ambient;sun.position.set(...l.sunPosition);sun.color.setRGB(...l.sunColor,T.SRGBColorSpace);scene.background.setRGB(...l.background,T.SRGBColorSpace);scene.fog.color.copy(scene.background)}
if(stage52){
 const beatClip=p.performance?.find(k=>k.action==='dance');
 stage52.update(t-(beatClip?.offset??0),beatClip?.bpm??120);
 sun.intensity=2.62;sun.position.set(-3,5,4);ambient.intensity=2.28;
}
$('trackInfo').textContent=(shot.sceneTitle?shot.sceneTitle+' · ':'')+describeTracks(tracks,t)+' · '+(classroom?classroom.count+1:stage52&&p.performance?new Set(p.performance.map(c=>c.actor)).size:1+supporting.size)+' cast · '+activeAttachments+' attached'+(c.camera?' · Camera keys':'')+(c.lighting?' · Light keys':'')+(c.fade>0?' · Fade '+Math.round(c.fade*100)+'%':'');
renderLook(r,scene,t,shot.look||p.look,shot.lightOrigin??p.lightOrigin,()=>r.render(scene,camera));if(cue)drawSubtitle(cue);
if(c.fade>0){fadeMaterial.opacity=c.fade;const auto=r.autoClear;r.autoClear=false;try{r.clearDepth();r.render(fadeScene,fadeCamera)}finally{r.autoClear=auto}}}
let independent=null;
function draw(t){
if(independent){
 independent.draw(t,r,camera,(sc,paint)=>renderLook(r,sc,t,p.look,p.lightOrigin,paint));
 $('trackInfo').textContent='Custom 3D · '+(p.models?.length??0)+' GLB · '+describeTracks(tracks,t);
 return
}
resetPose();ambient.intensity=2;sun.color.set(0xffe4bf);sun.position.set(4,8,5);if(camera.fov!==35){camera.fov=35;camera.updateProjectionMatrix()}const s=shotAt(p,t),u=t-s.start;const custom=s.environment==='custom';dynamic.visible=custom;locations.select(s.location);if(custom){town.visible=false;room.group.visible=false;scene.background.set(0xbfcddd);scene.fog.color.copy(scene.background);sun.intensity=3;actor.root.visible=s.hideCharacter!==true;actor.pose(t,s.motion,s.expression,level(t));actor.root.position.set(...(s.position||[2,0,0]));actor.root.rotation.set(0,s.yaw||0,0);const a=s.eye||[5,3,7],b=s.eyeEnd||a;const q=Math.max(0,Math.min(1,u/(s.end-s.start)));camera.position.set(...a.map((v,i)=>v+(b[i]-v)*q));camera.lookAt(...(s.target||[0,1,0]));finishFrame(t);return}const night=s.environment==='bedroom';town.visible=!night;room.group.visible=night;scene.background.set(night?0x11182b:0xd6c9b8);scene.fog.color.copy(scene.background);sun.intensity=night?.45:3;if(night){const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};const q=smooth(u/Math.max(.1,s.end-s.start));actor.pose(t,s.motion,s.expression,level(t));actor.root.visible=s.framing!=='clock';actor.root.position.set(...(s.position||[-.8,0,-.5]));actor.root.rotation.set(0,s.yaw||0,0);if(s.action==='wake'){actor.root.rotation.x=-Math.PI/2*(1-smooth(u/3));actor.root.position.y=.9*(1-smooth(u/3));}const from=s.eye||[3,2.7,5],to=s.eyeEnd||from;camera.position.set(...from.map((v,i)=>v+(to[i]-v)*q));camera.lookAt(...(s.target||[-.8,1.5,-.5]));room.lamp.intensity=s.light==='off'?0:12;finishFrame(t);return}actor.root.visible=true;actor.root.rotation.set(0,0,0);let x=0;for(const k of p.shots){if(k.start>t)break;if(k.motion==='walk')x+=Math.min(t-k.start,k.end-k.start)*.4}actor.root.position.x=x;actor.pose(t,s.motion,s.expression,level(t));const a=s.camera==='orbit'?.35*Math.sin(u*.7):.15,d=s.camera==='close'?4.6:7;camera.position.set(x+Math.sin(a)*d,s.camera==='close'?2.3:2.8,Math.cos(a)*d);camera.lookAt(x,s.camera==='close'?2.155:1.51,0);finishFrame(t)}
function load(q){
const plan=q.environment==='classroom'?classroomPlan(q):null;
if(plan)q=plan.project;
else if(q.crowd!==undefined)throw Error('Crowd requires classroom');

validateLook(q);
const next=checkRoster(validatePerformance(validateCast(validateCinematics(validate(compileStory(q))))));validateDance(next);const planned=planMotion(next);next.shots.forEach(validateLook);next.look=q.look;next.lightOrigin=q.lightOrigin;const objects=buildObjects(next.objects);
const candidate=new Map();let nextTracks,nextAttachments,nextLocations;const nextActor=next.universe?hafizChibi(next.outfit):character({articulated:next.motionRig==="articulated"});
try{
  for(const style of next.cast??[]){const a=next.universe?hafizChibi(style.outfit,identity(style.identity)):character({...style,articulated:next.motionRig==="articulated"});candidate.set(style.id,{actor:a,reset:snapshotPose(a)})}
  const castActors=new Map([...candidate].map(([id,e])=>[id,e.actor]));
  nextTracks=compileTracks(next.tracks,objects,nextActor,next.duration,castActors);
  const allActors=new Map([['hafiz',nextActor],...castActors]);
  nextAttachments=compileAttachments(next.attachments,objects,allActors,next.duration);nextLocations=compileLocations(next,objects);
}catch(e){disposeObjects(objects);disposeObjects(nextActor.root);for(const e2 of candidate.values())disposeObjects(e2.actor.root);throw e}
stop();independent?.dispose();independent=null;
stage52?.dispose();stage52=next.stage==='sunset'?sunset():null;if(stage52)scene.add(stage52.root);
classroom?.dispose();classroom=plan?makeClassroom(plan):null;
scene.fog.near=classroom?110:15;scene.fog.far=classroom?140:40;
if(classroom){scene.add(classroom.root);classroom.count=plan.seats.length}
disposeObjects(actor.root);actor=nextActor;resetPose=snapshotPose(actor);scene.add(actor.root);for(const e of supporting.values())disposeObjects(e.actor.root);
supporting=candidate;for(const e of supporting.values())scene.add(e.actor.root);attachments=nextAttachments;locations=nextLocations;
tracks=nextTracks;disposeObjects(dynamic);dynamic=objects;scene.add(dynamic);p=next;motionPlan=planned;
if(p.aspect==='portrait'||p.aspect==='landscape'){$('ratio').value=p.aspect==='portrait'?'tall':'wide';size()}
$('seek').max=p.duration;$('seek').value=0;draw(0);projectValid=true;$('render').disabled=false;status('Ready • '+p.duration+' seconds • '+tracks.length+' tracks • '+(classroom?classroom.count+' siswa + 1 guru':(stage52&&p.performance?new Set(p.performance.map(c=>c.actor)).size:supporting.size+1)+' cast'))}
async function decode(blob){if(!ctx)ctx=new AudioContext({sampleRate:48000});return ctx.decodeAudioData(await blob.arrayBuffer())}
function clearOutput(){
 const a=$('download');if(a.href.startsWith('blob:'))URL.revokeObjectURL(a.href);
 a.removeAttribute('href');a.textContent='';$('progress').value=0;
}
$('project').onchange=async()=>{
 const controls=['dance52','save52','music52','rigDemo','kelas','zipKelas','castDemo','chibiDemo','project','demo','play','audio','ratio','seek'];
 try{const f=$('project').files[0];if(!f||busy)return;controls.forEach(id=>$(id).disabled=true);clearOutput();status('Loading project…');projectValid=false;stop();$('render').disabled=true;if(f.size>100*1024*1024)throw Error('File too large');let q,b=null,role="narration";let z;
if(/\.zip$/i.test(f.name)){
 z=await JSZip.loadAsync(f);
 if(Object.values(z.files).reduce((n,e)=>n+(e.dir?0:e._data.uncompressedSize),0)>150*1024*1024)throw Error('Expanded ZIP exceeds 150 MiB');const entry=z.file('project.json');if(!entry)throw Error('ZIP needs project.json');q=JSON.parse(await entry.async('string'));let a=z.file('audio/narration.mp3')||z.file('audio/narration.wav');if(!a){a=z.file('audio/soundtrack.mp3')||z.file('audio/soundtrack.wav');role='soundtrack'}if(a)b=await decode(await a.async('blob'))}else q=JSON.parse(await f.text());if(q.format==='hafiz-custom-v1'){
 const {customScene}=await import('./engine/custom.js?v=4.7.6');
 validateLook(q);const candidate=await customScene(q,z);
 stage52?.dispose();stage52=null;classroom?.dispose();classroom=null;independent?.dispose();independent=candidate;p=q;tracks=candidate.tracks;
 $('ratio').value=p.aspect==='portrait'?'tall':'wide';size();
 $('seek').max=p.duration;$('seek').value=0;
 projectValid=true;$('render').disabled=false;status('Ready • Custom 3D • '+p.duration+' seconds');
}else load(q);
buffer=b;audioRole=role;draw(0)}catch(e){projectValid=false;$('render').disabled=true;status('Project error: '+e.message)}finally{controls.forEach(id=>$(id).disabled=false);$('project').value=''}};
$('audio').onchange=async()=>{try{stop();const f=$('audio').files[0];buffer=f?await decode(f):null;audioRole="narration";status(buffer?'Audio '+buffer.duration.toFixed(2)+' s':'Audio cleared')}catch(e){status(e.message)}};
function classForm(){
 if(busy||!$('jumlah').reportValidity()||!$('seed').reportValidity())return;
 const count=$('jumlah').valueAsNumber,seed=$('seed').valueAsNumber;
 return {...classroomDemo,aspect:$('ratio').value==='tall'?'portrait':'landscape',
   crowd:{...classroomDemo.crowd,count,seed,students:classroomDemo.crowd.students.slice(0,count)}};
}
if($('kelas'))$('kelas').onclick=()=>{
 const project=classForm();if(!project)return;
 clearOutput();$('projectName').textContent=project.title;buffer=null;
 $('audio').value='';$('audioName').textContent='Choose audio file';load(project)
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
  stop();clearOutput();load(project);buffer=song;audioRole='soundtrack';
  $('projectName').textContent=project.title;$('audio').value='';$('audioName').textContent=song52?$('song52').textContent:'Senja · Instrumental';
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

const strideDemo={"version":1,"character":"HAFIZ_001","universe":"hafiz-v1","motionRig":"articulated","title":"Langkah Hafiz \u00b7 Jalan, lari, sapa","duration":8,"aspect":"landscape","stage":"sunset","cast":[],"performance":[{"actor":"hafiz","action":"walk","start":0,"end":2.4,"position":[-3.6,0,-2.25],"expression":"happy","to":[-1.68,0,-0.81],"locomotion":"grounded","gesture":"wave"},{"actor":"hafiz","action":"run","start":2.4,"end":4.6,"position":[-1.68,0,-0.81],"expression":"happy","to":[2.16,0,2.07],"locomotion":"grounded"},{"actor":"hafiz","action":"walk","start":4.6,"end":6.6,"position":[2.16,0,2.07],"expression":"happy","to":[3.6,0,3.15],"locomotion":"grounded"},{"actor":"hafiz","action":"wave","start":6.6,"end":8,"position":[3.6,0,3.15],"expression":"happy","yaw":0.9272952180016123,"yawEnd":0.1}],"shots":[{"start":0,"end":8,"hideCharacter":false,"cast":{},"position":[0,0,0],"motion":"idle","camera":"wide","environment":"custom","cinematic":{"camera":[{"time":0,"eye":[-4.8,1.64,4.32],"target":[-3.24,1.52,-2.25],"fov":38},{"time":0.8,"eye":[-4.248,1.5754694895766326,4.290925368185167],"target":[-2.944,1.52,-2.028],"fov":38},{"time":1.6,"eye":[-3.2720000000000002,1.4139101642719176,4.732149238935474],"target":[-2.224,1.52,-1.488],"fov":38},{"time":2.4,"eye":[-2.112,1.2355182219748406,5.523587886807097],"target":[-1.3199999999999998,1.52,-0.81],"fov":38},{"time":3.5,"eye":[0.2400000000000002,1.120009188797451,7.3827741296913665],"target":[0.6799999999999999,1.52,0.69],"fov":38},{"time":4.6,"eye":[2.4320000000000004,1.2391731341227183,8.987791851271712],"target":[2.52,1.52,2.07],"fov":38},{"time":5.6,"eye":[3.7359999999999998,1.4636633276049276,9.598943323255313],"target":[3.504,1.52,2.808],"fov":38},{"time":6.6,"eye":[4.512,1.624838782713116,9.610960522770318],"target":[3.8520000000000003,1.52,3.15],"fov":38},{"time":7.4,"eye":[4.768,1.6217587686843422,9.405452166465931],"target":[3.708,1.52,3.15],"fov":38},{"time":8,"eye":[4.96,1.538171341778386,9.373724613681818],"target":[3.6,1.52,3.15],"fov":38}],"easing":"linear"}}]};
if($('strideDemo'))$('strideDemo').onclick=()=>{
 if(busy)return;
 clearOutput();buffer=null;$('audio').value='';$('audioName').textContent='Choose audio file';
 $('projectName').textContent=strideDemo.title;load(strideDemo);
};
const rigDemo={"version":1,"character":"HAFIZ_001","universe":"hafiz-v1","motionRig":"articulated","title":"Hafiz \u2022 Latihan keseimbangan","aspect":"landscape","duration":5,"objects":[{"id":"ground","type":"cylinder","size":[28,0.1,28],"position":[0,-0.05,0],"color":"#a1bace"}],"shots":[{"start":0,"end":5,"environment":"custom","motion":"idle","expression":"happy","position":[0,0,0],"camera":"wide","cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[1.6,2.2,5.45],"target":[0,1.64,0.05],"fov":39},{"time":2.65,"eye":[5.55,1.7,1.32],"target":[0,1.64,0.05],"fov":39},{"time":5,"eye":[2.55,1.8,5.1],"target":[0,1.64,0.05],"fov":39}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[3,6,5],"sunColor":"#ffe4cb","background":"#9fcdd7"}]}}],"performance":[],"tracks":[{"target":"hafiz.root","property":"position","easing":"smooth","keys":[{"time":0,"value":[0,0.006,0]},{"time":0.68,"value":[-0.1,-0.00039,0]},{"time":1.25,"value":[-0.18,-0.01489,0]},{"time":3.39,"value":[-0.18,-0.01489,0]},{"time":4,"value":[-0.1,-0.00039,0]},{"time":4.62,"value":[0,0.006,0]}]},{"target":"hafiz.rightArm","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[-0.06,0,0.17]},{"time":0.9,"value":[-0.52,0,0.24]},{"time":1.73,"value":[-0.67,0,0.24]},{"time":2.55,"value":[-0.68,0,0.23]},{"time":3.32,"value":[-0.49,0,0.24]},{"time":4.25,"value":[-0.03,0,0.16]},{"time":5,"value":[-0.11,0,0.18]}]},{"target":"hafiz.rightElbow","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[-0.12,0,0]},{"time":0.84,"value":[-1.09,0,0]},{"time":1.77,"value":[-1.56,0,0]},{"time":2.6,"value":[-0.47,0,0]},{"time":3.33,"value":[-1.52,0,0]},{"time":4.41,"value":[-0.13,0,0]},{"time":5,"value":[-0.16,0,0]}]},{"target":"hafiz.leftArm","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[0,0,-0.16]},{"time":1.2,"value":[-0.54,0,-0.71]},{"time":3.43,"value":[-0.74,0,-0.76]},{"time":4.41,"value":[0,0,-0.17]}]},{"target":"hafiz.leftElbow","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[-0.06,0,0]},{"time":1.15,"value":[-0.48,0,0]},{"time":3.64,"value":[-0.33,0,0]},{"time":4.53,"value":[-0.1,0,0]}]},{"target":"hafiz.rightLeg","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[0,0,0]},{"time":0.65,"value":[0,0,0]},{"time":1.8,"value":[-1.43,0,0.07]},{"time":2.6,"value":[-1.34,0,0.065]},{"time":3.25,"value":[-1.43,0,0.07]},{"time":4.25,"value":[0,0,0]}]},{"target":"hafiz.rightKnee","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[0,0,0]},{"time":0.65,"value":[0,0,0]},{"time":1.8,"value":[1.55,0,0]},{"time":2.6,"value":[0.38,0,0]},{"time":3.25,"value":[1.53,0,0]},{"time":4.25,"value":[0,0,0]}]},{"target":"hafiz.head","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[0.22,0,0]},{"time":1.52,"value":[0.07,0.28,0.015]},{"time":2.8,"value":[0.04,0.35,0.065]},{"time":3.8,"value":[0.15,0.23,0]},{"time":4.6,"value":[-0.02,0.25,0]},{"time":5,"value":[0.025,0.26,0]}]},{"target":"hafiz.leftLeg","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[0,0,0.0]},{"time":0.68,"value":[0,0,0.127572]},{"time":1.25,"value":[0,0,0.231058]},{"time":3.39,"value":[0,0,0.231058]},{"time":4,"value":[0,0,0.127572]},{"time":4.62,"value":[0,0,0.0]}]},{"target":"hafiz.leftFoot","property":"rotation","easing":"smooth","keys":[{"time":0,"value":[0,0,-0.0]},{"time":0.68,"value":[0,0,-0.127572]},{"time":1.25,"value":[0,0,-0.231058]},{"time":3.39,"value":[0,0,-0.231058]},{"time":4,"value":[0,0,-0.127572]},{"time":4.62,"value":[0,0,-0.0]}]}]};
if($('rigDemo'))$('rigDemo').onclick=()=>{
 if(busy)return;
 clearOutput();buffer=null;$('audio').value='';$('audioName').textContent='Choose audio file';
 $('projectName').textContent=rigDemo.title;load(rigDemo);
};
const castDemo={"version":1,"character":"HAFIZ_001","universe":"hafiz-v1","motionRig":"articulated","title":"Hafiz dan Kawan","aspect":"landscape","duration":12,"objects":[{"id":"ground","type":"cylinder","size":[28,0.1,28],"position":[0,-0.05,0],"color":"#bdcfea"}],"shots":[{"start":0,"end":3,"environment":"custom","motion":"idle","expression":"neutral","position":[0,0,0],"hideCharacter":false,"camera":"wide","cast":{"mama":{"position":[-2.13,0,0]},"papa":{"position":[2.13,0,0]}},"cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[-0.46,2.16,7.16],"target":[0,1.77,0],"fov":34},{"time":3,"eye":[0.46,2.16,7.16],"target":[0,1.77,0],"fov":34}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[-3,5,5],"sunColor":"#ffe4cb","background":"#c9e2e0"}]}},{"start":3,"end":6,"environment":"custom","motion":"idle","expression":"neutral","position":[0,0,0],"hideCharacter":true,"camera":"wide","cast":{"hana":{"position":[-2.15,0,0]},"atqo":{"position":[0,0,0]},"raka":{"position":[2.15,0,0]}},"cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[-0.46,2.16,7.16],"target":[0,1.69,0],"fov":34},{"time":3,"eye":[0.46,2.16,7.16],"target":[0,1.69,0],"fov":34}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[-3,5,5],"sunColor":"#ffe4cb","background":"#ffdfcd"}]}},{"start":6,"end":9,"environment":"custom","motion":"idle","expression":"neutral","position":[0,0,0],"hideCharacter":true,"camera":"wide","cast":{"naufal":{"position":[-2.15,0,0]},"bu_ratna":{"position":[0,0,0]},"pak_bayu":{"position":[2.15,0,0]}},"cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[-0.46,2.16,7.16],"target":[0,1.73,0],"fov":34},{"time":3,"eye":[0.46,2.16,7.16],"target":[0,1.73,0],"fov":34}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[-3,5,5],"sunColor":"#ffe4cb","background":"#d3dff9"}]}},{"start":9,"end":12,"environment":"custom","motion":"idle","expression":"neutral","position":[0,0,0],"hideCharacter":true,"camera":"wide","cast":{"bu_sari":{"position":[-2.15,0,0]},"nisa":{"position":[0,0,0]},"bimo":{"position":[2.15,0,0]}},"cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[-0.46,2.16,7.16],"target":[0,1.62,0],"fov":34},{"time":3,"eye":[0.46,2.16,7.16],"target":[0,1.62,0],"fov":34}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[-3,5,5],"sunColor":"#ffe4cb","background":"#e7d9ed"}]}}],"performance":[{"actor":"hafiz","start":0,"end":3,"position":[0,0,0],"action":"wave","expression":"happy","yaw":-0.075,"yawEnd":0.07},{"actor":"mama","start":0,"end":3,"position":[-2.13,0,0],"action":"idle","expression":"neutral","yaw":0.15077999999999997,"yawEnd":0.29578},{"actor":"papa","start":0,"end":3,"position":[2.13,0,0],"action":"idle","expression":"happy","yaw":-0.30078,"yawEnd":-0.15577999999999997},{"actor":"hana","start":3,"end":6,"position":[-2.15,0,0],"action":"wave","expression":"happy","yaw":0.15289999999999998,"yawEnd":0.2979},{"actor":"atqo","start":3,"end":6,"position":[0,0,0],"action":"idle","expression":"happy","yaw":-0.075,"yawEnd":0.07},{"actor":"raka","start":3,"end":6,"position":[2.15,0,0],"action":"idle","expression":"neutral","yaw":-0.3029,"yawEnd":-0.15789999999999998},{"actor":"naufal","start":6,"end":9,"position":[-2.15,0,0],"action":"idle","expression":"happy","yaw":0.15289999999999998,"yawEnd":0.2979},{"actor":"bu_ratna","start":6,"end":9,"position":[0,0,0],"action":"wave","expression":"neutral","yaw":-0.075,"yawEnd":0.07},{"actor":"pak_bayu","start":6,"end":9,"position":[2.15,0,0],"action":"idle","expression":"happy","yaw":-0.3029,"yawEnd":-0.15789999999999998},{"actor":"bu_sari","start":9,"end":12,"position":[-2.15,0,0],"action":"idle","expression":"neutral","yaw":0.15289999999999998,"yawEnd":0.2979},{"actor":"nisa","start":9,"end":12,"position":[0,0,0],"action":"wave","expression":"happy","yaw":-0.075,"yawEnd":0.07},{"actor":"bimo","start":9,"end":12,"position":[2.15,0,0],"action":"idle","expression":"neutral","yaw":-0.3029,"yawEnd":-0.15789999999999998}],"cast":[{"id":"mama","identity":"MAMA_002"},{"id":"papa","identity":"PAPA_003"},{"id":"hana","identity":"HANA_004"},{"id":"atqo","identity":"ATQO_005"},{"id":"raka","identity":"RAKA_006"},{"id":"naufal","identity":"NAUFAL_007"},{"id":"bu_ratna","identity":"BU_RATNA_008"},{"id":"pak_bayu","identity":"PAK_BAYU_009"},{"id":"bu_sari","identity":"BU_SARI_010"},{"id":"nisa","identity":"NISA_011"},{"id":"bimo","identity":"BIMO_012"}]};
if($('castDemo'))$('castDemo').onclick=()=>{if(busy)return;clearOutput();$('projectName').textContent='Hafiz dan Kawan';buffer=null;load(castDemo)};
const chibiDemo={"version":1,"character":"HAFIZ_001","universe":"hafiz-v1","motionRig":"articulated","title":"Hafiz Chibi C","aspect":"landscape","duration":8,"objects":[{"id":"ground","type":"cylinder","size":[28,0.1,28],"position":[0,-0.05,0],"color":"#bdcfea"}],"shots":[{"start":0,"end":3,"environment":"custom","motion":"walk","expression":"neutral","position":[0,0,0],"camera":"wide","cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[2.9,2.1,4.8],"target":[0,1.55,-1.55],"fov":34},{"time":3,"eye":[0.6,2,6.2],"target":[0,1.55,0],"fov":35}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[-3,5,5],"sunColor":"#ffe4cb","background":"#b9cff0"}]}},{"start":3,"end":5,"environment":"custom","motion":"idle","expression":"surprised","position":[0,0,0],"camera":"wide","cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[-1.4,2.33,4.18],"target":[0,2.22,0],"fov":33},{"time":2,"eye":[0.3,2.36,4.35],"target":[0,2.22,0],"fov":33}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[-3,5,5],"sunColor":"#ffe4cb","background":"#b9cff0"}]}},{"start":5,"end":8,"environment":"custom","motion":"wave","expression":"happy","position":[0,0,0],"camera":"wide","cinematic":{"easing":"smooth","camera":[{"time":0,"eye":[-1.05,1.95,5.9],"target":[0,1.565,0],"fov":36},{"time":3,"eye":[1.25,2.1,5.9],"target":[0,1.565,0],"fov":36}],"lighting":[{"time":0,"ambient":2.75,"sun":2.6,"sunPosition":[-3,5,5],"sunColor":"#ffe4cb","background":"#b9cff0"}]}}],"performance":[{"actor":"hafiz","start":0,"end":3,"position":[0,0,-1.55],"to":[0,0,0],"action":"walk","expression":"neutral"},{"actor":"hafiz","start":3,"end":5,"position":[0,0,0],"action":"idle","expression":"surprised","yaw":-0.25,"yawEnd":0.025},{"actor":"hafiz","start":5,"end":8,"position":[0,0,0],"action":"wave","expression":"happy","yaw":-0.13,"yawEnd":0.19}]};
if($('chibiDemo'))$('chibiDemo').onclick=()=>{if(busy)return;clearOutput();$('projectName').textContent='Hafiz Chibi C';buffer=null;load(chibiDemo)};
$('demo').onclick=()=>{clearOutput();$('projectName').textContent='Sample project';buffer=null;load({...demo,universe:'hafiz-v1',motionRig:'articulated'})};$('ratio').onchange=()=>{stop();size();draw(0)};$('seek').oninput=()=>{stop();draw(+$('seek').value)};
$('play').onclick=async()=>{if(busy)return;if(playing){stop();return}playing=true;if(buffer){if(!ctx)ctx=new AudioContext({sampleRate:48000});await ctx.resume();if(!playing)return;preview=ctx.createBufferSource();preview.buffer=buffer;preview.connect(ctx.destination);preview.start()}const clock=buffer?()=>ctx.currentTime:()=>performance.now()/1000;
 const start=clock();function tick(){if(!playing)return;const t=clock()-start;if(t>=p.duration){stop();return}draw(t);$('seek').value=t;requestAnimationFrame(tick)}tick()};
$('render').onclick=async()=>{if(busy||!projectValid)return;busy=true;stop();let enc,ae;const ids=['dance52','save52','music52','rigDemo','kelas','zipKelas','castDemo','chibiDemo','project','audio','ratio','demo','play','render','seek'];ids.forEach(id=>$(id).disabled=true);try{if(!window.VideoEncoder)throw Error('Use Chrome with WebCodecs over HTTPS');const fps=30,n=Math.ceil(p.duration*fps),width=canvas.width,height=canvas.height,ab=buffer;const config={codec:'avc1.420034',width,height,bitrate:6000000,framerate:fps};if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('H.264 unsupported');if(ab&&Math.abs(ab.duration-p.duration)>.15)throw Error('Audio duration must match timeline');
let audioCodec='aac';
if(ab){
  if(!window.AudioEncoder)throw Error('AudioEncoder unavailable');
  const supports=async codec=>(await AudioEncoder.isConfigSupported({codec,sampleRate:ab.sampleRate,numberOfChannels:ab.numberOfChannels,bitrate:128000})).supported;
  if(!await supports('mp4a.40.2')){
    if(!await supports('opus'))throw Error('AAC and Opus unsupported');
    audioCodec='opus';
  }
}
const mux=new Muxer({firstTimestampBehavior:'offset',target:new ArrayBufferTarget(),video:{codec:'avc',width,height},...(ab?{audio:{codec:audioCodec,sampleRate:ab.sampleRate,numberOfChannels:ab.numberOfChannels}}:{}),fastStart:'in-memory'});let err;enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>err=e});enc.configure(config);if(ab){const cfg={codec:audioCodec==='aac'?'mp4a.40.2':'opus',sampleRate:ab.sampleRate,numberOfChannels:ab.numberOfChannels,bitrate:128000};ae=new AudioEncoder({output:(c,m)=>mux.addAudioChunk(c,m),error:e=>err=e});ae.configure(cfg);for(let i=0;i<ab.length;i+=1024){const len=Math.min(1024,ab.length-i),data=new Float32Array(len*ab.numberOfChannels);for(let c=0;c<ab.numberOfChannels;c++)data.set(ab.getChannelData(c).subarray(i,i+len),c*len);const a=new AudioData({format:'f32-planar',sampleRate:ab.sampleRate,numberOfFrames:len,numberOfChannels:ab.numberOfChannels,timestamp:Math.round(i*1e6/ab.sampleRate),data});ae.encode(a);a.close();while(ae.encodeQueueSize>20&&!err)await new Promise(resolve=>setTimeout(resolve,1));if(err)throw err}await ae.flush()}for(let i=0;i<n;i++){if(err)throw err;draw(i/fps);const f=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});enc.encode(f,{keyFrame:i%60===0});f.close();if(enc.encodeQueueSize>5)await enc.flush();$('progress').value=(i+1)/n;status('Rendering '+(i+1)+'/'+n);if(i%5===0)await new Promise(resolve=>setTimeout(resolve,0))}await enc.flush();if(err)throw err;mux.finalize();const a=$('download');if(a.href.startsWith('blob:'))URL.revokeObjectURL(a.href);a.href=URL.createObjectURL(new Blob([mux.target.buffer],{type:'video/mp4'}));a.download=(p.title?p.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'hafiz':'hafiz')+'.mp4';a.textContent='Download MP4';status('Export complete • Motion 5.2.1'+' • '+tracks.length+' tracks'+(ab?' • '+audioCodec.toUpperCase():''))}catch(e){status(e.message)}finally{if(enc&&enc.state!=='closed')enc.close();if(ae&&ae.state!=='closed')ae.close();busy=false;ids.forEach(id=>$(id).disabled=false)}};size();if($('dance52')&&new URLSearchParams(location.search).get('demo')==='dance')$('dance52').click();else if($('rigDemo')&&new URLSearchParams(location.search).get('demo')==='rig')$('rigDemo').click();else if($('kelas')&&new URLSearchParams(location.search).get('demo')==='kelas')$('kelas').click();else if($('castDemo')&&new URLSearchParams(location.search).get('demo')==='cast')$('castDemo').click();else if($('chibiDemo')&&new URLSearchParams(location.search).get('demo')==='chibi')$('chibiDemo').click();else load({...demo,universe:'hafiz-v1',motionRig:'articulated'});

