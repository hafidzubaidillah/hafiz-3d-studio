const all=[
 ['scoopy','Scoopy Prestige Green','Honda Scoopy • Seri 02. Jok bertingkat, velg lima palang, lampu LED terpisah dan panel digital.'],
 ['ninja','Ninja ZX-25R ABS SE','Kawasaki 2023 • Seri 02. Fairing hijau, empat pipa header, rem cakram dan panel TFT.'],
 ['avanza','Toyota Avanza','1.5 G CVT • Seri 02. Tujuh kursi, setir kanan, empat pintu samping dan pintu bagasi.'],
 ['supra','Toyota GR Supra','Kupe dua kursi dengan kap panjang dan dua knalpot.'],
 ['carry','Suzuki Carry Pickup','Kabin dua kursi dan bak dengan pintu belakang berengsel.'],
 ['laguna','Laguna 01','Sepeda kota dengan keranjang depan. Demo putar tanpa kayuhan.'],
 ['satria','Suzuki Satria FU','Motor bebek sport. Prototipe V1 untuk tinjauan.']
]
const $=id=>document.getElementById(id)
let stop=()=>{},version=0
function buttons(id,options,cb){
 const list=options.map((label,i)=>{
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=()=>{list.forEach(o=>o.setAttribute('aria-pressed',String(o===b)));cb(i)}
  return b
 })
 $(id).replaceChildren(...list)
 return list
}
function select(i){
 const [key,name,desc]=all[i],old=i>4
 $('title').textContent=name
 $('detail').textContent=desc
 $('note').textContent=old?'Aset asli dari koleksi HAFIZ.':'Model interpretasi tanpa logo. Mode 3D memperagakan roda dan kemudi'+(i>1?' serta pintu.':'.')
 $('zip').href=key+'.zip'+(i<=2?'?v=2':'')
 $('source').href=old?'https://github.com/hafidzubaidillah/hafiz-3d-studio/tree/main/assets/handoff':key+'-source.zip'+(i<=2?'?v=2':'')
 $('source').textContent=old?'Panduan pemulihan Blender ↗':'Unduh sumber Blender'
 const angles=i===2?['Depan','Belakang','Profil','Pintu','Gril','Buritan','Atas','Bagasi','Dasbor','Kemudi','Kursi','Baris kedua']:i<2?['Depan','Belakang','Kanan','Kemudi','Lampu','Buritan','Kiri','Panel']:i===5?['Utama','Belakang','Keranjang','Studio']:i===6?['Utama','Belakang','Samping','Panel']:['Depan','Belakang','Samping',i>1?'Pintu':'Kemudi']
 buttons('angles',[...angles,'Putar 3D'],j=>{
  stop();stop=()=>{};version++
  $('player').hidden=true;$('photo').hidden=false;$('lights').checked=false
  $('status').textContent=''
  const id=version; if(j===angles.length)preview(key,i,id).catch(()=>{
   if(version===id){
    $('status').textContent='Mode 3D memerlukan WebGL 2 dan koneksi internet. Gambar dan ZIP tetap tersedia.'
   }
  })
  else{
   $('photo').style.backgroundImage='url('+key+(j>=8?'-cabin':j>=4?'-detail':'')+'.webp'+(i<=2?'?v=2':'')+')'
   $('photo').style.backgroundPosition=(j%2*100)+'% '+(j%4>1?100:0)+'%'
   $('photo').setAttribute('aria-label',name+' • '+angles[j])
  }
 })[0].click()
 location.hash=key
}
const fleet=buttons('fleet',all.map(a=>a[1].split(' ').slice(1).join(' ')||a[1]),select)
fleet.forEach((b,i)=>{
 const thumb=document.createElement('i');thumb.style.backgroundImage='url('+all[i][0]+'.webp'+(i<=2?'?v=2':'')+')'
 b.textContent=['Scoopy','Ninja','Avanza','Supra','Carry','Laguna','Satria'][i]
 b.prepend(thumb)
})
function route(){const b=fleet.find(b=>b.getAttribute('aria-pressed')==='true'),next=fleet[Math.max(0,all.findIndex(a=>a[0]===location.hash.slice(1)))];if(next!==b)next.click()}
window.addEventListener('hashchange',route);route()
let renderer
async function preview(key,index,id){
 $('status').textContent='Menyiapkan tampilan 3D…'
 if(!document.createElement('canvas').getContext('webgl2'))throw Error('WebGL')
 const [T,{GLTFLoader},{OrbitControls},{default:Zip},res]=await Promise.all([
  import('three'),import('three/addons/loaders/GLTFLoader.js'),import('three/addons/controls/OrbitControls.js'),
  import('https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm'),fetch(key+'.zip'+(index<=2?'?v=2':''))])
 if(id!==version)return
 const zip=await Zip.loadAsync(await res.arrayBuffer())
 const q=JSON.parse(await zip.file('project.json').async('string')),m=q.models[0]
 const glb=await new GLTFLoader().parseAsync(await zip.file(m.file).async('arraybuffer'),'')
 if(id!==version)return
 const scene=new T.Scene(),stage=$('stage'),model=glb.scene
 renderer??=new T.WebGLRenderer({antialias:true})
 const r=renderer
 r.setPixelRatio(Math.min(2,devicePixelRatio));stage.append(r.domElement)
 scene.background=new T.Color(0xd6e0eb)
 const sun=new T.DirectionalLight(0xfff4e7,2.4);sun.position.set(3,5,-4)
 scene.add(model,sun,new T.HemisphereLight(0xffffff,0x8791a2,2.2))
 const size=new T.Box3().setFromObject(model),center=size.getCenter(new T.Vector3()),radius=size.getSize(new T.Vector3()).length()/2
 const cam=new T.PerspectiveCamera(36,1.5,.01,80)
 cam.position.copy(center).add(new T.Vector3(-2,1.3,-2.75).multiplyScalar(radius))
 const controls=new OrbitControls(cam,r.domElement);controls.target.copy(center);controls.update()
 const outside=cam.position.clone()
 $('cameras').replaceChildren()
 if(key==='avanza'){
  const views=[
   [outside.toArray(),center.toArray(),36],
   [[.373,1.315,-.154],[.31,.99,-.702],79],
   [[0,1.283,.04],[0,.91,-.76],74],
   [[0,1.34,-.56],[0,1.05,.86],76]
  ]
  buttons('cameras',['Luar','Pengemudi','Dasbor','Lihat belakang'],j=>{
   const [eye,look,fov]=views[j]
   cam.position.fromArray(eye)
   cam.fov=fov
   cam.updateProjectionMatrix()
   controls.target.fromArray(look)
   controls.update()
  })[0].click()
 }
 const mixer=new T.AnimationMixer(model)
 if(m.clip)mixer.clipAction(glb.animations.find(a=>a.name===m.clip)).play()
 const lamps=new Map()
 model.traverse(o=>{if(o.material?.emissive && /Headlight|Brake|Signal/.test(o.material.name))lamps.set(o.material,o.material.emissiveIntensity)})
 $('lights').disabled=!lamps.size
 $('lights').onchange=()=>lamps.forEach((v,m)=>m.emissiveIntensity=$('lights').checked?4:v)
 $('player').hidden=false;$('photo').hidden=true;$('scrub').max=q.duration
 $('status').textContent='Seret untuk mengubah sudut. Gulir untuk mendekat.'
 let t=0,play=true,prev=performance.now()
 const toggle=v=>{play=v;$('pause').textContent=v?'Jeda':'Putar'}
 toggle(true)
 $('pause').onclick=()=>toggle(!play)
 $('scrub').oninput=()=>{toggle(false);t=+$('scrub').value}
 const obs=new ResizeObserver(()=>r.setSize(stage.clientWidth,stage.clientHeight,false));obs.observe(stage)
 r.setAnimationLoop(now=>{
  if(play)t=(t+Math.min(.1,(now-prev)/1000))%q.duration
  prev=now
  mixer.setTime(t)
  if(index===5)model.rotation.y=-.43+t*2*Math.PI/q.duration
  $('scrub').value=t;$('time').textContent=t.toFixed(2)+' dtk'
  r.render(scene,cam)
 })
 stop=()=>{
  $('cameras').replaceChildren()
  r.setAnimationLoop(null);controls.dispose();obs.disconnect();r.domElement.remove()
  $('pause').onclick=$('lights').onchange=$('scrub').oninput=null
  model.traverse(o=>{o.geometry?.dispose();if(o.material){for(const v of Object.values(o.material))if(v?.isTexture)v.dispose();o.material.dispose()}})
 }
}
