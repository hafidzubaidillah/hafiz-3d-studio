import * as T from 'three'
import {GLTFLoader} from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js'
import JSZip from 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm'
import {bakeHoodie} from '../hoodie-r10.mjs?v=10.1'
import {portrait} from '../r11/portrait.mjs?v=11.1'
import {hair} from '../r12/hair.mjs?v=12.1'
import {wardrobe,looks} from './wardrobe.mjs?v=13.3'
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
 const project=JSON.parse(await archive.file('project.json').async('string'))
 const tile=await read('r13/tile.png?v=13.1')
 const files=[]
 for(const name of ['Sky','Rose']){
  status.textContent='Menjahit set '+name+'…'
  const path='models/'+name+'.glb'
  const base=bakeHoodie(await archive.file(path).async('uint8array'))
  const r12=hair(portrait(base,name,await read('r11/'+name+'.png?v=11.1')),name)
  files.push(wardrobe(r12,name,tile))
 }
 let playing=false,busy=false,start=0
 function labels(){
  $('play').textContent=playing?'Hentikan':'Putar semua'
  $('download').textContent=busy?'Mengemas…':playing?'Unduh ZIP katalog':'Unduh ZIP pilihan'
 }
 $('download').disabled=false
 $('download').onclick=async()=>{
  const zip=new JSZip()
  busy=true;labels();$('download').disabled=true
  try{
   project.title='HAFIZ | Lemari R13'
   project.duration=playing?24:6
   project.models.forEach((m,i)=>{
    m.clip=playing?'Katalog':looks[+pick[i].value][0]
    zip.file(m.file,files[i])
   })
   zip.file('project.json',JSON.stringify(project,null,2))
   const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:3}})
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob);a.download='HAFIZ-R13.2-'+project.models.map(m=>m.clip).join('-')+'.zip'
   document.body.append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }catch(err){$('note').textContent='Gagal mengemas ZIP. '+err.message}
  finally{busy=false;labels();$('download').disabled=false}
 }
 for(const select of pick){
  looks.forEach(([,title],i)=>select.add(new Option(title,String(i))))
  select.disabled=false
  select.onchange=()=>{playing=false;labels()}
 }
 $('match').disabled=$('play').disabled=false
 $('match').onclick=()=>{pick[1].value=pick[0].value;playing=false;labels()}
 $('play').onclick=()=>{playing=!playing;start=performance.now();labels()}
 const stage=$('stage'),canvas=stage.querySelector('canvas')
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 r.setPixelRatio(Math.min(1.65,devicePixelRatio))
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,12)
 const key=new T.DirectionalLight(0xfff1df,1.9),rim=new T.DirectionalLight(0xeaf6ff,1.8)
 key.position.set(-2,4,4);rim.position.set(2,3,-4)
 scene.add(key,rim,new T.HemisphereLight(0xfffaff,0xd7d3cb,1.65))
 const models=[]
 for(const [i,file] of files.entries()){
  const {scene:root}=await new GLTFLoader().parseAsync(file.buffer,'')
  root.position.x=i?.44:-.44
  scene.add(root)
  models.push({root,sets:looks.map(([id])=>root.getObjectByName('Set_'+id))})
 }
 $('reset').onclick=()=>angle.value=0
 $('back').onclick=()=>angle.value=180
 let anchor
 canvas.onpointerdown=e=>{anchor=[e.clientX,+angle.value];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))angle.value=((anchor[1]+(e.clientX-anchor[0])*360/canvas.clientWidth+540)%360)-180}
 let last=''
 function draw(now){
  if(playing)for(const p of pick)p.value=String(Math.floor((now-start)/1600)%looks.length)
  const w=stage.clientWidth,h=stage.clientHeight,tag=[w,h,angle.value,playing,...pick.map(p=>p.value)].join('/')
  if(w&&h&&last!==tag){
   last=tag
   models.forEach(({root,sets},i)=>{
    root.rotation.y=+angle.value*Math.PI/180
    sets.forEach((o,j)=>{o.visible=j===+pick[i].value;o.scale.setScalar(o.visible?1:0)})
   })
   const span=Math.max(1.81,1.84*h/w)
   cam.left=-span*w/h/2;cam.right=-cam.left;cam.top=span/2;cam.bottom=-cam.top
   cam.position.set(0,.807,4);cam.updateProjectionMatrix()
   r.setSize(w,h,false);r.render(scene,cam)
   status.textContent=playing?(+pick[0].value+1)+' / '+looks.length+' · '+looks[+pick[0].value][1]:'3D · '+angle.value+'°'
  }
  requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
init().catch(err=>{status.textContent='Pratinjau gagal. '+err.message;console.error(err)})
