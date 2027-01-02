import {inspect} from '../r15/rig.mjs?v=15.2'
export const expressions=['Senyum','Bingung','Kaget','Marah','Sedih','Tertawa','Ceria','Girang','Terbahak','Menangis','Terharu','Kesal','Hampa','Pusing','Bengong','Kagum','Puas','Syok','Kedip','Tidur','Suka']
const sequence=['Senyum','Bingung','Kaget','Marah','Sedih','Tertawa','Senyum']

// Coordinates in the R11 510-unit UV portrait. Preserve original irises and blush.
async function paint(source,rose,mood){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const c=canvas.getContext('2d'),ink='#2e192b',lip='#742f39'
 c.scale(1024/510,1024/510)
 c.drawImage(source,0,0,510,510)
 const skin=c.getImageData(0,0,1,1).data
 const base='rgb('+Array.from(skin.slice(0,3)).join(',')+')'
 function path(d,fill,line,width=4){
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.lineCap='round';c.lineJoin='round';c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
  return p
 }
 function oval(x,y,a,b,color){
  c.beginPath();c.ellipse(x,y,a,b,0,0,2*Math.PI);c.fillStyle=color;c.fill()
 }

 c.fillStyle=base;c.fillRect(209,364,94,80)
 const original=['Ceria','Terharu','Puas','Kagum','Suka','Kedip']
 // Asymmetric wink keeps one eye exactly as painted on the original.
 if(original.includes(mood)){
  if(mood==='Kedip'){
   c.fillStyle=base;c.fillRect(270,228,151,111)
   path('M279 312Q343 259 397 308Q354 290 285 319Z',ink)
   path('M302 254Q342 228 383 249Q342 235 302 260',ink)
  }
  if(mood==='Puas')path('M230 393Q250 409 285 379Q266 413 230 393',lip,lip,2)
  else if(mood==='Terharu'){
   oval(358,331,14,5,'#cef1ff')
   path('M365 330Q345 367 365 368Q381 368 365 330','#a8e6ff','#5f9fc0',1.5)
   oval(361,357,3,5,'#fff');oval(255,389,9,5,lip)
  }else if(mood==='Kedip')path('M242 380Q263 386 249 392Q264 396 242 402',null,lip,4)
  else{
   for(const x of [177,333]){
    c.save();c.translate(x,296)
    if(mood==='Kagum'){
     path('M0 -45Q7 -9 39 0Q6 7 0 44Q-6 7 -39 0Q-7 -9 0 -45','#ffdd62','#fff6cd',4)
     path('M0 -27L5 -5L24 0L5 5L0 27L-5 5L-24 0L-5 -5Z','#fff')
    }
    if(mood==='Suka'){
     path('M0 32C-66 -9 -17 -42 0 -18C17 -42 66 -9 0 32','#ef5175','#902f58',3)
     oval(-16,-13,7,4,'#ffb9bf')
    }
    c.restore()
   }
   path('M225 379Q255 385 285 379C281 428 229 428 225 379','#f48b8a',lip,4)
  }
  return encode(canvas)
 }
 const sob=mood==='Menangis',howl=mood==='Terbahak',sleep=mood==='Tidur',stun=mood==='Syok'
 const annoyed=mood==='Kesal',spiral=mood==='Pusing',blank=mood==='Hampa',dazed=mood==='Bengong'
 const laugh=mood==='Tertawa',sad=mood==='Sedih',angry=mood==='Marah',shock=mood==='Kaget',puzzled=mood==='Bingung'
 for(const mirror of [false,true]){
  c.save()
  if(mirror){c.translate(510,0);c.scale(-1,1)}
  // Rebuild lids and brows independently on the two sides.
  c.fillStyle=base;c.fillRect(88,208,154,90)
  path('M101 295H240V343H147Q116 338 101 295Z',base)
  const high=puzzled&&!mirror
  const brow=sad||sob||stun?'M124 250Q164 244 206 219Q205 237 124 250':
   angry||annoyed?'M118 235Q139 235 216 264L211 275Q157 250 118 235':
   shock||high?'M123 237Q159 200 207 223L206 231Q160 212 123 237':
   laugh?'M128 254Q166 218 208 252Q166 232 128 254':
   'M129 236Q174 228 208 252L205 259Q165 235 129 236'
  path(brow,ink)
  if(mood==='Girang'){
   path('M132 269L217 300L132 323',null,ink,16)
  }else if(sleep||sob||howl){
   path(sleep?'M112 294Q175 325 231 298Q167 349 112 294':sob?'M111 315Q165 281 229 319Q171 297 111 327':'M110 307Q174 219 231 305Q172 252 110 323',ink)
   if(rose)path(sleep?'M143 308L105 303L120 295Z':'M146 293L102 281L123 306Z',ink)
   if(sob||howl){
    const y=sob?315:298
    c.save();c.translate(144,y)
    path('M-14 0Q-15 19 -28 44Q-27 59 -12 53L0 39Q20 39 15 21L18 0','#c6eeff','#82bada',2)
    oval(-6,10,7,4,'white');oval(-14,31,4,7,'white');c.restore()
   }
  }else if(blank||spiral||dazed||stun){
   oval(173,296,48,45,ink);oval(173,296,44,41,blank?'#191722':'#fffdf6')
   if(spiral){
    c.beginPath()
    for(let i=0;i<230;i++){
     const t=i/10,r=1.61*t
     c.lineTo(173+r*Math.cos(t),296+r*Math.sin(t))
    }
    c.strokeStyle='#593739';c.lineWidth=5;c.stroke()
   }
   if(stun)path('M111 262Q171 255 231 270L229 280Q174 269 112 276Z',ink)
  }else if(laugh){
   path('M108 312Q168 228 233 310Q170 263 119 319Z',ink)
   if(rose)path('M129 294L101 286Q106 304 124 306Z',ink)
   path('M135 322Q151 327 164 324',null,'#d6947c',2)
  }else{
   const lid=angry||annoyed?'M112 270Q132 263 234 301':sad?'M113 289Q182 287 232 260':
    shock?'M111 292C115 224 222 225 234 295':
    high?'M113 283Q169 217 234 291':'M112 274Q170 265 233 306'
   const rim=shock?'Q229 344 174 340Q116 340 111 292Z':'Q221 338 169 333Q122 333 112 282Z'
   c.save()
   c.clip(path(lid+rim,'#fffbf8'))
   const s=shock?.63:angry?.86:.99
   const x=shock?178:puzzled?164:177,y=shock?294:sad?302:296
   c.save();c.translate(x,y);c.scale(s,s);c.translate(-177,-296)
   // Keep the lower amber crescent, glints and pupil from the original portrait.
   c.clip(new Path2D('M136 291C136 236 218 232 218 291C218 354 136 354 136 291Z'))
   c.drawImage(source,0,0,510,510)
   if(!rose){
    path('M134 275V239H220V294Q181 266 134 275','#241526')
    oval(158,287,10,9,'#fff');oval(173,280,3,3,'#fff')
   }
   c.restore()
   const shade=c.createLinearGradient(0,260,0,317)
   shade.addColorStop(0,'#34193544');shade.addColorStop(1,'#34193500')
   c.fillStyle=shade;c.fillRect(100,232,140,110)
   c.restore()
   path(lid,null,ink,rose?10:8)
   path(lid+'l-3 4Q169 '+(angry||annoyed?262:sad?288:shock?197:high?214:260)+' 100 '+(sad?278:shock?286:high?268:258)+'Z',shock?null:ink)
   if(rose){
    const y=sad?289:shock?292:angry||annoyed?270:high?283:274
    path('M121 '+y+'l-24 -13q2 16 23 21m-4 -9l-8 -16q16 12 22 11',ink)
   }
   if(sad){
    oval(146,328,20,5,'#a9dbf4');oval(140,327,10,2,'#fff')
    if(!mirror){path('M132 327Q112 361 133 361Q148 361 132 327','#91cde5','#629bb8',1.4);oval(129,350,3,5,'white')}
   }
  }
  c.restore()
 }
 if(stun){
  const shadow=c.createLinearGradient(0,170,0,350)
  shadow.addColorStop(0,'#654a9800');shadow.addColorStop(.53,'#60489599');shadow.addColorStop(1,'#60489500')
  c.fillStyle=shadow;c.fillRect(50,170,410,180)
 }
 if(sleep)path('M247 391Q255 395 263 391',null,lip,4)
 else if(sob||stun||angry){
  path('M218 413Q213 373 255 376Q297 373 292 413Q255 407 218 413Z','#eb8583',lip,4)
  if(angry)path('M364 354Q376 361 383 348M393 350Q384 363 401 369M398 378Q380 368 375 387M367 382Q376 368 358 363',null,'#bf433d',4)
 }else if(blank||dazed)oval(255,391,blank?14:8,blank?7:10,lip)
 else if(spiral)path('M228 399Q233 376 255 386Q277 376 282 399Z','#f18e88',lip,4)
 else if(mood==='Girang'||howl||laugh||shock){

  const d=!shock?'M215 377Q255 388 295 377C290 441 220 441 215 377Z':'M237 394C237 357 273 357 273 394C273 429 237 429 237 394Z'
  c.save();c.clip(path(d,'#662638'));oval(255,!shock?424:418,32,20,'#f88088')
  if(howl)path('M210 372H300V388Q255 399 210 388Z','#fff9ee')
  c.restore();path(d,null,lip,4)
 }else if(annoyed){
  path('M223 398Q227 382 255 382Q283 382 287 398Q255 394 223 398Z','#fffbf1',lip,4)
  path('M226 391L238 391M284 391L272 391',null,'#a65350',2)
 }else{
  path(sad?'M226 400Q255 371 284 400':'M234 389Q246 399 260 388Q272 380 280 386',null,lip,5)
 }
 return encode(canvas)
}
async function encode(canvas){
 const blob=await new Promise(resolve=>canvas.toBlob(resolve))
 return new Uint8Array(await blob.arrayBuffer())
}

// One visible portrait at a time. STEP tracks work in a standard GLB mixer
// without loading any Studio-specific code in the player.
export async function express(bytes,choice){
 if(choice==='Senyum')return bytes
 const demo=choice==='Demo'
 if(!demo&&!expressions.includes(choice))throw Error('Ekspresi tidak dikenal')
 const {doc:g,raw}=inspect(bytes)
 const head=g.nodes.find(n=>n.name==='Head')
 const index=head.children.find(i=>g.nodes[i].name.startsWith('Part_Head'))
 const node=g.nodes[index],mesh=g.meshes[node.mesh],mat=g.materials[mesh.primitives[0].material]
 const tex=g.textures[mat.pbrMetallicRoughness.baseColorTexture.index]
 const image=g.images[tex.source],v=g.bufferViews[image.bufferView]
 const source=await createImageBitmap(new Blob([raw.subarray(v.byteOffset,v.byteOffset+v.byteLength)],{type:image.mimeType}))
 const chunks=[raw],nodes=[]
 // Cloth uses Part_Head as a permanent collision surface. Keep its transform
 // invertible and hide only the material, never the collision geometry.
 if(demo){
  const mask=g.materials.push({name:'HeadCollision',alphaMode:'MASK',alphaCutoff:.5,
   pbrMetallicRoughness:{baseColorFactor:[0,0,0,0]}})-1
  node.mesh=g.meshes.push({name:'HeadCollision',primitives:[{...mesh.primitives[0],material:mask}]})-1
  const smile=g.nodes.push({name:'Face_Senyum',mesh:g.meshes.indexOf(mesh)})-1
  head.children.push(smile);nodes.push(smile)
 }
 let size=raw.length
 function append(data){
  const view=g.bufferViews.push({buffer:0,byteOffset:size,byteLength:data.byteLength})-1
  chunks.push(new Uint8Array(data.buffer,data.byteOffset,data.byteLength))
  size+=Math.ceil(data.byteLength/4)*4
  return view
 }
 try{
  for(const mood of demo?sequence.slice(1,-1):[choice]){
   const bufferView=append(await paint(source,image.name==='female-neutral',mood))
   if(!demo){image.bufferView=bufferView;image.mimeType='image/png';break}
   const name='Face_'+mood
   const sourceId=g.images.push({name,mimeType:'image/png',bufferView})-1
   const texture=g.textures.push({...tex,source:sourceId})-1
   const m=structuredClone(mat);m.name=name;m.pbrMetallicRoughness.baseColorTexture.index=texture
   const material=g.materials.push(m)-1
   const id=g.meshes.push({name,primitives:[{...mesh.primitives[0],material}]})-1
   const child=g.nodes.push({name,mesh:id,scale:[0,0,0]})-1
   head.children.push(child);nodes.push(child)
  }
 }finally{source.close()}
 if(demo)for(const clip of g.animations){
  const duration=Math.max(...clip.samplers.map(s=>g.accessors[s.input].max[0]))
  const times=new Float32Array(sequence.map((_,i)=>duration*i/sequence.length))
  const input=g.accessors.push({bufferView:append(times),type:'SCALAR',componentType:5126,count:times.length,min:[0],max:[times.at(-1)]})-1
  nodes.forEach((id,i)=>{
   const scale=new Float32Array(sequence.flatMap(m=>Array(3).fill(Number(m===sequence[i]))))
   const output=g.accessors.push({bufferView:append(scale),type:'VEC3',componentType:5126,count:times.length})-1
   const sampler=clip.samplers.push({input,output,interpolation:'STEP'})-1
   clip.channels.push({sampler,target:{node:id,path:'scale'}})
  })
 }
 g.buffers[0].byteLength=size
 const json=new TextEncoder().encode(JSON.stringify(g)),n=Math.ceil(json.length/4)*4
 const out=new Uint8Array(28+n+size),dv=new DataView(out.buffer)
 out.set(bytes.subarray(0,20));out.fill(32,20,20+n);out.set(json,20)
 dv.setUint32(8,out.length,true);dv.setUint32(12,n,true)
 dv.setUint32(20+n,size,true);dv.setUint32(24+n,0x004e4942,true)
 let offset=28+n
 for(const chunk of chunks){out.set(chunk,offset);offset+=Math.ceil(chunk.length/4)*4}
 return out
}
