import {subtitleFrame} from '../../engine/subtitles.mjs?v=1'
import {wave,segment,envelope} from './dialogue.mjs?v=16.5'
import {express,expressions} from './expression.mjs?v=16.5'
import {hijab,shades} from './hijab.mjs?v=16.2'
import {cloth} from './cloth.mjs?v=16.0'
import {wire} from './wire.mjs?v=16.0'
import {switchTo,evaluate} from '../r15/blend.mjs?v=15.1'
import * as T from 'three'
import {GLTFLoader} from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js'
import JSZip from 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm'
import {outfitSource,looks} from '../r14/source.mjs?v=14.1'
import {rig} from '../r15/rig.mjs?v=15.2'
import {clips,joints,gait} from '../r15/motion.mjs?v=15.1'
const $=id=>document.getElementById(id)
const pick=[$('sky'),$('rose')],angle=$('angle'),status=$('status')
async function read(path){
 const response=await fetch(path)
 if(!response.ok)throw Error('Gagal memuat '+path)
 return new Uint8Array(await response.arrayBuffer())
}
async function init(){
 const manifest=await (await fetch('manifest.json')).json()
 const entry=manifest.archives.find(e=>e.path==='hood/HAFIZ-Hoodie-R9.zip')
 const data=await new Blob(await Promise.all(entry.parts.map(p=>read(p.path)))).arrayBuffer()
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('')
 if(digest!==entry.sha256)throw Error('Arsip dasar belum lengkap')
 const archive=await JSZip.loadAsync(data)
 const labels=['Sky','Rose'],tile=await read('r13/tile.png?v=13.1'),bases=[]
 for(const label of labels){
  status.textContent='Menyiapkan '+label
  const input=await archive.file('models/'+label+'.glb').async('uint8array')
  bases.push(outfitSource(input,label,await read('r11/'+label+'.png?v=11.1'),tile))
 }
 const canvas=$('surface'),stage=$('stage'),overlay=$('bones'),ctx=overlay.getContext('2d')
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
 const renderer=context?new T.WebGLRenderer({canvas,context,alpha:true}):null
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,12)
 const light=new T.DirectionalLight(0xfff1df,1.95),rim=new T.DirectionalLight(0xeaf6ff,1.65)
 light.position.set(-2,4,4);rim.position.set(2,3,-4)
 scene.add(light,rim,new T.HemisphereLight(0xfffaff,0xd7d3cb,1.65))
 camera.position.set(0,.82,4);camera.updateMatrixWorld()
 const mode=$('clip'),seek=$('seek'),show=$('show'),actors=[]
 const film=$('film'),wind=$('wind')
 let resetFabric=true
 wind.oninput=()=>{
  $('windLabel').textContent=+wind.value?(+wind.value>0?'Kanan ':'Kiri ')+Math.abs(+wind.value)+'%':'Tenang'
  dirty=true
 }
 let videoFailed=!new URLSearchParams(location.search).has('arsip'),alignVideo=true
 function fallback(){videoFailed=true;film.hidden=true;show.checked=true;dirty=true}
 film.onerror=fallback
 film.onloadedmetadata=()=>{dirty=true;alignVideo=true}
 if(!renderer&&!videoFailed){film.src='r16/demo.mp4?v=16.0';film.muted=true;film.preload='auto'}
 for(const select of pick)for(const [key,name] of looks)select.add(new Option(name,key))
 for(const [id,title] of Object.entries({Rangkaian:'Jalan → lari → jalan → duduk → berdiri',Jalan:'Berjalan maju',Lari:'Berlari maju',Kursi:'Duduk lalu berdiri',Duduk:'Duduk',Berdiri:'Berdiri',Netral:'Pose netral',Napas:'Bernapas',Sapa:'Melambaikan tangan',Raih:'Meraih ke depan',Langkah:'Jalan di tempat',Tekuk:'Menekuk lutut'}))mode.add(new Option(title,id))
 const scarf=$('hijab')
 for(const [label,hex] of Object.entries(shades))scarf.add(new Option(label,hex))
 if(new URLSearchParams(location.search).has('hijab')){
  pick[1].value='Ibadah';scarf.value=shades.Mawar;angle.value=0
 }
 if(new URLSearchParams(location.search).has('sekolah')){
  pick[1].value='Sekolah';scarf.value=shades.Gading;angle.value=0
 }
 const faces=[$('faceSky'),$('faceRose')]
 const blinks=[$('blinkSky'),$('blinkRose')]
 const demo=new URLSearchParams(location.search).has('ekspresi')
 for(const select of faces){
  for(const mood of expressions)select.add(new Option(mood,mood))
  select.add(new Option('Demo 6 emosi','Demo'))
  if(demo)select.value='Demo'
 }
 if(demo){angle.value=0;scarf.value=shades.Gading}
 const dialog=new URLSearchParams(location.search).has('dialog')
 if(dialog){$('dialog').open=true;angle.value=0;scarf.value=shades.Gading}
 mode.value=demo||dialog?'Napas':'Rangkaian'
 if(!renderer)$('note').textContent='Wajah 3D memerlukan WebGL 2. Ekspresi tetap disimpan di ZIP.'
 let seconds=0,playing=true,prev=0,dirty=true
 function dispose(actor){
  actor.fabric.dispose();scene.remove(actor.root)
  actor.mixer.stopAllAction();actor.mixer.uncacheRoot(actor.root)
  const used=new Set()
  actor.root.traverse(o=>{
   if(!o.isMesh)return
   used.add(o.geometry)
   if(o.skeleton)used.add(o.skeleton)
   for(const m of [o.material].flat()){
    used.add(m)
    for(const value of Object.values(m))if(value?.isTexture)used.add(value)
   }
  })
  for(const x of used){x.dispose();if(x.isTexture)x.image?.close?.()}
 }
 let fade=1,fadeDuration=.46
 function jump(t){fade=1;seconds=t;resetFabric=true;alignVideo=true;play(false)}
 const caption=$('caption'),panel=document.createElement('canvas'),subtitleAt=subtitleFrame(panel)
 caption.oninput=()=>{dirty=true}
 function captionCue(){
  const text=caption.value.trim()
  return text?{actor:(voice?.index??+speaker.value)?'girl':'boy',start:0,end:clips[mode.value],text}:null
 }
 let voice=null
 const speaker=$('speaker'),recording=$('recording'),start=$('start'),look=$('look')
 const voiceControls=[speaker,recording,start,$('apply')]
 async function setVoice(remove){
  const previous=voice
  play(false);lock(true)
  try{
   if(remove)voice=null
   else{
    const file=recording.files[0]
    if(!file)throw Error('Pilih rekaman MP3 atau WAV terlebih dahulu.')
    const rate=24000,duration=clips[mode.value]
    const decoder=new OfflineAudioContext(1,1,rate)
    const buffer=await decoder.decodeAudioData(await file.arrayBuffer())
    const pcm=segment(buffer,start.valueAsNumber,duration)
    const wav=wave(pcm,rate),url=URL.createObjectURL(new Blob([wav],{type:'audio/wav'}))
    voice={clip:mode.value,index:+speaker.value,keys:envelope(pcm,rate),wav,url,player:new Audio(url)}
   }
   const index=remove?previous.index:voice.index
   await load(index)
   if(previous)URL.revokeObjectURL(previous.url)
   jump(0)
   $('voiceInfo').textContent=remove?'Suara dilepas.':'Suara '+labels[index]+' siap. Tekan Putar atau unduh ZIP. Lepas suara untuk mengganti klip.'
  }catch(e){
   if(voice&&voice!==previous)URL.revokeObjectURL(voice.url)
   voice=previous
   $('voiceInfo').textContent='Audio gagal diproses. '+e.message
  }finally{lock(false)}
 }
 $('apply').onclick=()=>setVoice(false)
 $('remove').onclick=()=>setVoice(true)
 $('speed').onchange=()=>{if(voice)voice.player.playbackRate=+$('speed').value}
 let busy=false
 function lock(on){
  busy=on
  for(const e of [...pick,...faces,...blinks,scarf,look,$('download')])e.disabled=on
  for(const e of [...voiceControls,mode])e.disabled=on||!!voice
  $('remove').disabled=on||!voice
 }
 async function load(i){
  const body=rig(bases[i],pick[i].value,labels[i])
  const bytes=await express(i===1?hijab(body,scarf.value):body,faces[i].value,blinks[i].checked,voice?.index===i?voice:null,look.checked)
  const result=await new GLTFLoader().parseAsync(bytes.buffer,'')
  const root=result.scene
  root.position.x=i?.51:-.51
  const bones=joints.map(n=>root.getObjectByName(n))
  const portraits=root.getObjectByName('Head').children.filter(o=>/^(Face_|Mouth_)/.test(o.name))
  const actor={fabric:cloth(root),root,bones,portraits,bytes,clips:result.animations,mixer:new T.AnimationMixer(root)}
  if(actors[i])dispose(actors[i])
  actors[i]=actor;scene.add(root);switchTo(actor,mode.value,false);dirty=true
 }
 await load(0);await load(1);lock(false)
 const controls=[[pick[0],faces[0],blinks[0]],[pick[1],faces[1],blinks[1],scarf]]
 for(const [i,fields] of controls.entries())for(const field of fields){
  const key=field.type==='checkbox'?'checked':'value'
  let previous=field[key]
  field.onchange=async()=>{
   lock(true)
   try{await load(i);previous=field[key];resetFabric=true}
   catch(e){$('note').textContent='Set gagal dimuat. '+e.message;field[key]=previous}
   finally{lock(false)}
  }
 }
 look.onchange=async()=>{
  lock(true)
  try{await load(0);await load(1);resetFabric=true}
  catch(e){look.checked=!look.checked;await load(0);$('note').textContent=e.message}
  finally{lock(false)}
 }
 function play(on){
  if(voice){
   const player=voice.player
   player.pause()
   if(on){
    player.playbackRate=+$('speed').value
    player.currentTime=seconds
    player.play().catch(e=>{
     if(e.name!=='AbortError'&&voice?.player===player){play(false);$('voiceInfo').textContent=e.message}
    })
   }
  }
  playing=on;$('play').textContent=on?'Jeda':'Putar';dirty=true}
 for(const id of ['wind','play','seek','prevFrame','nextFrame','show'])$(id).disabled=false
 for(const [id,sign] of [['prevFrame',-1],['nextFrame',1]])$(id).onclick=()=>{
  const rate=film.hidden?60:24
  jump(Math.max(0,Math.min(clips[mode.value],(Math.round(seconds*rate)+sign)/rate)))
 }
 $('marks').hidden=mode.value!=='Rangkaian'
 for(const b of $('marks').children)b.onclick=()=>jump(+b.dataset.at)
 mode.onchange=()=>{
  $('marks').hidden=mode.value!=='Rangkaian'
  fadeDuration=(actors[0].bones[1].position.y<.4||mode.value==='Berdiri') ? .88 : .46
  seconds=0;fade=0;alignVideo=true
  actors.forEach(a=>switchTo(a,mode.value))
  play(mode.value!=='Netral')
 }
 $('play').onclick=()=>{if(seconds>=clips[mode.value]){seconds=0;alignVideo=true}play(!playing)}
 seek.oninput=()=>jump(+seek.value*clips[mode.value])
 $('reset').onclick=()=>angle.value=0
 $('back').onclick=()=>angle.value=180
 $('download').onclick=async()=>{
  lock(true)
  try{
   const zip=new JSZip(),clip=mode.value
   if(voice)zip.file('audio/narration.wav',voice.wav)
   const models=actors.map((a,i)=>{
    const file='models/'+labels[i]+'.glb'
    zip.file(file,a.bytes)
    return {id:i?'girl':'boy',file,position:[i?.51:-.51,0,0],clip}
   })
   const cue=captionCue()
   zip.file('project.json',JSON.stringify({...(cue?{dialogue:[cue]}:{}),format:'hafiz-custom-v1',clothVersion:16,clothWind:Number(wind.value)/100,duration:clips[clip],title:'HAFIZ | Kain R16',aspect:'landscape',background:'#dfe9f1',camera:voice&&clip==='Napas'?{eye:[0,1.2,2.25],target:[0,1.2,0],fov:30}:{eye:[0,1.02,4.55],target:[0,.83,0],fov:31},models},null,2))
   const a=document.createElement('a')
   a.href=URL.createObjectURL(await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:3}}))
   a.download='HAFIZ-R16-'+clip+'.zip';document.body.append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }catch(e){$('note').textContent='Gagal mengemas ZIP. '+e.message}finally{lock(false)}
 }
 let drag,last=''
 overlay.onpointerdown=e=>{drag=[e.clientX,+angle.value];overlay.setPointerCapture(e.pointerId)}
 overlay.onpointermove=e=>{if(overlay.hasPointerCapture(e.pointerId))angle.value=((drag[1]+(e.clientX-drag[0])*360/overlay.clientWidth+540)%360)-180}
 function drawRig({bones,root},index,w,h){
  const guide=root.getObjectByName('SeatGuide')
  if(!renderer&&guide?.scale.y>0){
   const p=guide.getWorldPosition(new T.Vector3()).project(camera)
   const scale=h/(camera.top-camera.bottom)
   ctx.fillStyle='#75ada888'
   ctx.fillRect((1+p.x)*w/2-.21*scale,(1-p.y)*h/2,.42*scale,-.218*guide.scale.y*scale)
  }
  const points=new Map()
  for(const b of bones){
   const p=b.getWorldPosition(new T.Vector3()).project(camera)
   points.set(b,[(1+p.x)*w/2,(1-p.y)*h/2])
  }
  ctx.lineCap='round'
  for(const [b,pos] of points){
   if(!points.has(b.parent)||b.parent.name==='Root')continue
   ctx.beginPath();ctx.moveTo(...points.get(b.parent));ctx.lineTo(...pos)
   ctx.lineWidth=5;ctx.strokeStyle='#ffffffed';ctx.stroke()
   ctx.lineWidth=2.8;ctx.strokeStyle=index?'#a22e59':'#096889';ctx.stroke()
  }
  for(const [b,pos] of points){
   if(b.name==='Root')continue
   ctx.beginPath();ctx.arc(...pos,3.6,0,Math.PI*2);ctx.fillStyle='#ffd567';ctx.fill()
   ctx.strokeStyle='#46391d';ctx.lineWidth=1;ctx.stroke()
  }
 }
 function frame(now){
  const w=stage.clientWidth,h=stage.clientHeight,d=clips[mode.value],tag=[w,h,angle.value,show.checked].join('/')
  const available=!voice&&faces.every(f=>f.value==='Senyum')&&!scarf.value&&+wind.value===0&&!renderer&&!videoFailed&&mode.value==='Rangkaian'&&pick.every(p=>p.value==='Sekolah')
  if(!renderer){
   show.disabled=!available
   if(!available)show.checked=true
  }
  const video=available&&!show.checked
  if(film.hidden===video){
   film.hidden=!video;resetFabric=true
   alignVideo=true
   if(!video)film.pause()
   dirty=true
  }
  for(const el of [$('reset'),$('back'),angle])if(el.disabled!==video)el.disabled=video
  overlay.style.pointerEvents=video?'none':'auto'
  const dt=Math.min(1/24,(now-prev)/1000)*Number($('speed').value)
  if(fade<1){
   fade=Math.min(1,fade+dt/fadeDuration)
   dirty=true
  }
  if(playing){
   if(voice)seconds=voice.player.ended?d:voice.player.currentTime
   else if(!video)seconds+=dt
   else if(!alignVideo&&!film.seeking)seconds=film.ended?d:film.currentTime
   if(seconds>=d){seconds=d;play(false)}
  }
  prev=now
  if(w&&h&&(dirty||playing||last!==tag)){
   if(video){
    film.playbackRate=Number($('speed').value)
    if(!playing)film.pause()
    if(alignVideo&&film.readyState>=1){
     film.currentTime=seconds
     alignVideo=false
    }
    if(playing&&film.paused&&seconds<d)film.play().catch(e=>{if(e.name!=='AbortError')fallback()})
   }
   const close=mode.value==='Napas'&&(dialog||!!voice)
   if(overlay.width!==w||overlay.height!==h||camera.userData.close!==close){
    camera.userData.close=close
    camera.position.y=close?1.2:.82;camera.updateMatrixWorld()
    overlay.width=w;overlay.height=h
    renderer?.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer?.setSize(w,h,false)
    const span=Math.max(close?1.12:1.95,2.14*h/w)
    camera.left=-span*w/h/2;camera.right=-camera.left;camera.top=span/2;camera.bottom=-camera.top;camera.updateProjectionMatrix()
   }
   for(const actor of actors){
    actor.root.rotation.y=+angle.value*Math.PI/180
    evaluate(actor,Math.min(seconds,d-1e-5),fade)
    // Skip draw calls for collapsed GLB portraits in the WebGL preview.
    for(const portrait of actor.portraits)portrait.visible=portrait.scale.x>0
    // Track each Root independently, without cancelling the exported stride.
    const z=actor.bones[0].position.z,theta=actor.root.rotation.y
    actor.root.position.set((actor===actors[0]?-.51:.51)-z*Math.sin(theta),0,-z*Math.cos(theta))
   }
   if(!video){
    for(const actor of actors){
     actor.fabric.simulate(seconds,{wind:Number(wind.value)/100,reset:resetFabric,render:!!renderer})
    }
    resetFabric=false
   }
   scene.updateMatrixWorld(true);renderer?.render(scene,camera)
   ctx.clearRect(0,0,w,h)
   if(!renderer&&!video)for(const a of actors)wire(a,ctx,camera,w,h)
   if(show.checked)actors.forEach((a,i)=>drawRig(a,i,w,h))
   const box=subtitleAt(captionCue(),seconds,16/9)
   if(box){
    const width=Math.min(w,16*h/9)*box.w
    const height=width*panel.height/panel.width
    ctx.drawImage(panel,(w-width)/2,h*(1-box.bottom)-height,width,height)
   }
   const t=seconds
   const title=t<1.8?'Berjalan':t<2.65?'Mempercepat':t<4.1?'Berlari':t<5.16?'Melambat':t<6.1?'Berjalan':t<d-5?'Berhenti':t<d-3.35?'Menurunkan badan':t<d-2?'Duduk':t<d-.24?'Bangkit':'Berdiri'
   $('phase').textContent=mode.value==='Rangkaian'?title+'  ·  '+gait(mode.value,t).z.toFixed(2).replace('.',',')+' m':mode.selectedOptions[0].text
   status.textContent=video?'Arsip R16.0 · Sekolah':renderer?'R16 · Simulasi kain':'Kain dan kerangka · 2D'
   seek.value=seconds/d;$('clock').textContent=[seconds,d].map(v=>v.toFixed(2).replace('.',',')).join(' / ')+' dtk'
   last=tag;dirty=false
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
init().catch(e=>{status.textContent='Gagal memuat. '+e.message;console.error(e)})
