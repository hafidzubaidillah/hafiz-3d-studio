// Audio is processed locally. Return mono PCM for the exact shot, with silence
// after a short take. Use the same samples for the envelope and exported WAV.
export function segment(buffer,start,duration){
 if(!Number.isFinite(start)||start<0||start>=buffer.duration)throw Error('Waktu awal di luar rekaman.')
 const rate=buffer.sampleRate,pcm=new Float32Array(Math.round(duration*rate))
 const offset=Math.floor(start*rate)
 for(let k=0;k<buffer.numberOfChannels;k++){
  const channel=buffer.getChannelData(k)
  for(let i=0;i<pcm.length&&offset+i<channel.length;i++)pcm[i]+=channel[offset+i]/buffer.numberOfChannels
 }
 return pcm
}
export function wave(pcm,rate){
 const bytes=new Uint8Array(44+2*pcm.length),v=new DataView(bytes.buffer)
 const tag=(i,s)=>bytes.set(new TextEncoder().encode(s),i)
 const u32=(i,n)=>v.setUint32(i,n,true),u16=(i,n)=>v.setUint16(i,n,true)
 tag(0,'RIFF');u32(4,bytes.length-8);tag(8,'WAVEfmt ');u32(16,16)
 u16(20,1);u16(22,1);u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16)
 tag(36,'data');u32(40,pcm.length*2)
 pcm.forEach((x,i)=>v.setInt16(44+i*2,Math.round(32767*Math.max(-1,Math.min(1,x))),true))
 return bytes
}
export function envelope(pcm,rate){
 const step=Math.round(rate*.05),levels=[]
 for(let i=0;i<pcm.length;i+=step){
  let sum=0
  for(let j=i;j<Math.min(pcm.length,i+step);j++)sum+=pcm[j]*pcm[j]
  levels.push(Math.sqrt(sum/step))
 }
 const sorted=[...levels].sort((a,b)=>a-b)
 const peak=Math.max(.015,sorted[Math.floor(levels.length*.95)]||0)
 const gate=Math.max(.003,peak*.055,Math.min(peak*.16,sorted[0]*2))
 const keys=[]
 levels.forEach((level,i)=>{
  const open=level<gate?0:level<peak*.31?1:level<peak*.67?2:3
  if(keys.at(-1)?.[1]!==open)keys.push([i*step/rate,open])
 })
 return keys
}

// Use the UV-mapped surface of the original face for the speaking patch.
// Keep it just above the skin and independent of the eye/eyebrow animation.
export async function lips(g,array,append,primitive,head,source,dialogue){
 const {POSITION,NORMAL,TEXCOORD_0}=primitive.attributes
 const pos=array(POSITION),nor=array(NORMAL),uv=array(TEXCOORD_0),idx=array(primitive.indices)
 const map=new Map(),xyz=[],norm=[],st=[],tri=[]
 for(let i=0;i<idx.length;i+=3){
  const ids=idx.subarray(i,i+3)
  if(!ids.some(n=>Math.abs(uv[2*n]*510-255)<78&&Math.abs(uv[2*n+1]*510-397)<61))continue
  for(const n of ids){
   if(!map.has(n)){
    map.set(n,map.size)
    for(let j=3*n;j<3*n+3;j++){xyz.push(pos[j]+nor[j]*.00065);norm.push(nor[j])}
    st.push((uv[2*n]*510-191)/128,(uv[2*n+1]*510-349)/96)
   }
   tri.push(map.get(n))
  }
 }
 if(!tri.length)throw Error('UV mulut tidak ditemukan.')
 const attr=(data,type,dim,extra={})=>g.accessors.push({bufferView:append(data),componentType:data instanceof Uint16Array?5123:5126,count:data.length/dim,type,...extra})-1
 const bound=fn=>[0,1,2].map(i=>fn(...xyz.filter((_,j)=>j%3===i)))
 const attributes={POSITION:attr(new Float32Array(xyz),'VEC3',3,{min:bound(Math.min),max:bound(Math.max)}),NORMAL:attr(new Float32Array(norm),'VEC3',3),TEXCOORD_0:attr(new Float32Array(st),'VEC2',2)}
 const indices=attr(new Uint16Array(tri),'SCALAR',1)
 const sampler=g.samplers.push({wrapS:33071,wrapT:33071,magFilter:9729,minFilter:9729})-1
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=288
 const c=canvas.getContext('2d');c.scale(3,3);c.drawImage(source,0,0,510,510)
 const skin='rgb('+Array.from(c.getImageData(0,0,1,1).data.slice(0,3)).join(',')+')'
 const nodes=[]
 for(let i=0;i<4;i++){
  c.clearRect(0,0,128,96);c.fillStyle=skin;c.fillRect(9,14,110,72)
  c.lineJoin='round';c.lineCap='round';c.lineWidth=4;c.strokeStyle='#742f39'
  if(!i)c.stroke(new Path2D('M38 37Q64 56 90 37'))
  else{
   const depth=[0,10,22,37][i],w=[0,19,26,29][i],y=37+depth
   const mouth=new Path2D('M'+(64-w)+' 36 Q64 40 '+(64+w)+' 36 Q'+(64+w-2)+' '+y+' 64 '+y+' Q'+(66-w)+' '+y+' '+(64-w)+' 36Z')
   c.fillStyle='#672338';c.fill(mouth)
   c.save();c.clip(mouth);c.fillStyle='#f9878e';c.beginPath();c.ellipse(64,y+1,w*.79,depth*.39,0,0,Math.PI*2);c.fill()
   if(i>=2){c.fillStyle='#fff9ed';c.fillRect(32,31,64,12)}
   c.restore();c.stroke(mouth)
  }
  const name='Mouth_'+i
  const png=await new Promise(resolve=>canvas.toBlob(resolve))
  const image=g.images.push({name,mimeType:'image/png',bufferView:append(new Uint8Array(await png.arrayBuffer()))})-1
  const index=g.textures.push({source:image,sampler})-1
  const material=g.materials.push({name,alphaMode:'MASK',alphaCutoff:.5,pbrMetallicRoughness:{baseColorTexture:{index},metallicFactor:0,roughnessFactor:.78}})-1
  const mesh=g.meshes.push({name,primitives:[{attributes,indices,material}]})-1
  const node=g.nodes.push({name,mesh,scale:[0,0,0]})-1
  head.children.push(node);nodes.push(node)
 }
 const clip=g.animations.find(a=>a.name===dialogue.clip)
 const times=new Float32Array(dialogue.keys.map(([t])=>t))
 const input=attr(times,'SCALAR',1,{min:[0],max:[times.at(-1)]})
 nodes.forEach((node,i)=>{
  const output=attr(new Float32Array(dialogue.keys.flatMap(([,v])=>Array(3).fill(+(v===i)))),'VEC3',3)
  const sampler=clip.samplers.push({input,output,interpolation:'STEP'})-1
  clip.channels.push({sampler,target:{node,path:'scale'}})
 })
}
