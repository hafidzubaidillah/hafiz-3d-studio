import {controller,joints,clips} from './motion.mjs?v=14.0'
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export function inspect(b){
 const v=new DataView(b.buffer,b.byteOffset,b.byteLength),size=v.getUint32(12,true)
 const doc=JSON.parse(new TextDecoder().decode(b.subarray(20,20+size)))
 const raw=b.subarray(28+size)
 function array(i){
  const a=doc.accessors[i],view=doc.bufferViews[a.bufferView]
  const Type=({5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType]
  if(view.byteStride||a.sparse)throw Error('Expected packed R13 data')
  return new Type(raw.buffer,raw.byteOffset+(view.byteOffset||0)+(a.byteOffset||0),a.count*({VEC2:2,VEC3:3,VEC4:4,MAT4:16,SCALAR:1})[a.type])
 }
 return {doc,raw,array}
}
// Each disconnected tailoring panel has its own vertex range. Classify
// whole panels so opposite sides of a sleeve never bind to the torso.
function panels(position,index){
 const counts=new Int32Array(position.length/3+1)
 for(let i=0;i<index.length;i+=3){
  const a=index[i],b=index[i+1],c=index[i+2]
  counts[Math.min(a,b,c)]++;counts[Math.max(a,b,c)]--
 }
 const out=[]
 for(let i=0,k=0,start=0;i<counts.length-1;i++){
  k+=counts[i]
  if(k)continue
  let x=0,maxX=0
  for(let n=start;n<=i;n++){x+=position[n*3];maxX=Math.max(maxX,Math.abs(position[n*3]))}
  out.push({start,end:i,x:x/(i-start+1),maxX});start=i+1
 }
 return out
}
function weights(position,index,name,key,rose){
 const ids=new Uint8Array(position.length/3*4),ws=new Float32Array(ids.length)
 const skirt=(rose&&['Sekolah','Santai','Kemeja','Batik','Jas','Ibadah','Lebaran','Varsity','Hoodie'].includes(key))||key==='Ibadah'
 const lower=/Bottom|Skirt|Chino/.test(name)
 for(const group of panels(position,index)){
  const sleeve=!lower&&Math.abs(group.x)>.113&&group.maxX>.204
  for(let i=group.start;i<=group.end;i++){
   const x=position[i*3],y=position[i*3+1],s=(Math.abs(group.x)>.04?group.x:x)>0?'_L':'_R'
   let row=4*i
   function add(id,value=1){
    if(value<=0)return
    ids[row]=joints.indexOf(id);ws[row++]=value
   }
   if(name.endsWith('_Hood'))add('Head')
   else if(name.endsWith('_Shoes'))add('Foot'+s)
   else if(lower){
    const leg=smooth((.532-y)/.146),shin=smooth((.339-y)/.13)
    add('Pelvis',1-leg)
    if(skirt){
     const left=.5+.43*Math.tanh(x/.09)
     add('Thigh_L',leg*left);add('Thigh_R',leg*(1-left))
    }else{
     add('Thigh'+s,leg*(1-shin));add('Shin'+s,leg*shin)
    }
   }else if(sleeve){
    const along=(Math.abs(x)-.126)*.619+(.793-y)*.785
    const arm=smooth((along+.049)/.082)
    const elbow=smooth((along-.114)/.091)
    add('Clavicle'+s,1-arm);add('UpperArm'+s,arm*(1-elbow));add('Forearm'+s,arm*elbow)
   }else{
    const chest=smooth((y-.55)/.174)
    add('Pelvis',1-chest);add('Chest',chest)
   }
  }
 }
 return {ids,ws}
}
// Emit only the selected set and its live buffers. Body parts retain their
// original joint parents. Skinning is applied to garments in model space.
export function rig(bytes,key,label){
 const {doc:g,raw,array}=inspect(bytes)
 const nodes=g.nodes,root=nodes[g.scenes[g.scene||0].nodes[0]]
 const id=name=>nodes.findIndex(n=>n.name===name)
 for(const n of nodes){
  const k=n.name?.replace(/\.001$/,'').replace('.','_')
  if(joints.includes(k))n.name=k
 }
 if(joints.some(j=>nodes.filter(n=>n.name===j).length!==1))throw Error('Invalid joint layout')
 const set=nodes[id('Set_'+key)]
 if(!set)throw Error('Unknown set '+key)
 const driver=controller(nodes)
 const clothes=set.children.map(i=>nodes[i].name==='Hujan_Pivot'?nodes[i].children[0]:i)
 root.children=[id('Root'),...clothes]
 const chunks=[],buffers=[],accessors=[],seen=new Map()
 let size=0
 function push(arr,target){
  const src=new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength)
  chunks.push(src)
  const i=buffers.push({buffer:0,byteOffset:size,byteLength:src.length,target})-1
  size+=Math.ceil(src.length/4)*4;return i
 }
 function acc(a,type,count,extra={},target){
  return accessors.push({componentType:a instanceof Uint8Array?5121:5126,bufferView:push(a,target),type,count,...extra})-1
 }
 function copy(i){
  if(!seen.has(i)){
   const v=g.bufferViews[i],off=v.byteOffset||0
   seen.set(i,push(raw.subarray(off,off+v.byteLength),v.target))
  }
  return seen.get(i)
 }
 const oldAcc=new Map()
 function reuse(i){
  if(!oldAcc.has(i)){
   const a=g.accessors[i]
   oldAcc.set(i,accessors.push({...a,bufferView:copy(a.bufferView)})-1)
  }
  return oldAcc.get(i)
 }
 const keep=[],meshes=[],map=new Map(),meshMap=new Map()
 function visit(i){
  const n=nodes[i],index=keep.push(n)-1
  map.set(i,index)
  if(n.mesh!==undefined){
   const m=g.meshes[n.mesh],skinned=clothes.includes(i)
   if(skinned){
    n.skin=0;delete n.translation;delete n.weights;delete m.weights;delete m.extras
   }
   if(!meshMap.has(n.mesh)){
    meshMap.set(n.mesh,meshes.push(m)-1)
    for(const pr of m.primitives){
     const a=pr.attributes
     const binding=skinned?weights(array(a.POSITION),array(pr.indices),n.name,key,label==='Rose'):null
     for(const k in a)a[k]=reuse(a[k])
     pr.indices=reuse(pr.indices)
     if(binding){
      delete pr.targets
      a.JOINTS_0=acc(binding.ids,'VEC4',binding.ids.length/4,{},34962)
      a.WEIGHTS_0=acc(binding.ws,'VEC4',binding.ws.length/4,{},34962)
     }else if(pr.targets)for(const t of pr.targets)for(const k in t)t[k]=reuse(t[k])
    }
   }
   n.mesh=meshMap.get(n.mesh)
  }
  if(n.children)n.children=n.children.map(visit)
  return index
 }
 const sceneRoot=visit(g.scenes[g.scene||0].nodes[0])
 g.scenes=[{nodes:[sceneRoot]}];g.scene=0
 const bone=j=>map.get(id(j))
 g.skins=[{name:'HAFIZ_R14',skeleton:bone('Root'),joints:joints.map(bone),inverseBindMatrices:acc(new Float32Array(driver.inverses),'MAT4',joints.length)}]
 g.animations=Object.entries(clips).map(([name,duration])=>{
  const frames=Math.round(duration*30)
  const times=Array.from({length:frames+1},(_,i)=>duration*i/frames)
  const samples=times.map(t=>driver.sample(name,t).local)
  const input=acc(new Float32Array(times),'SCALAR',times.length,{min:[0],max:[Math.fround(duration)]})
  const channels=[],samplers=[]
  function track(j,path,values){
   const output=acc(new Float32Array(values),path==='rotation'?'VEC4':'VEC3',times.length)
   channels.push({target:{node:bone(j),path},sampler:samplers.push({input,output,interpolation:'LINEAR'})-1})
  }
  track('Pelvis','translation',samples.flatMap(s=>s.Pelvis.p.toArray()))
  for(const j of joints)track(j,'rotation',samples.flatMap(s=>s[j].q.toArray()))
  return {name,channels,samplers}
 })
 for(const img of g.images)if(img.bufferView!==undefined)img.bufferView=copy(img.bufferView)
 Object.assign(g,{nodes:keep,meshes,accessors,bufferViews:buffers,buffers:[{byteLength:size}]})
 g.asset.generator='HAFIZ Studio R14'
 const data=new TextEncoder().encode(JSON.stringify(g)),n=Math.ceil(data.length/4)*4
 const out=new Uint8Array(28+n+size),v=new DataView(out.buffer)
 out.set(bytes.subarray(0,20));out.fill(32,20,20+n);out.set(data,20)
 v.setUint32(8,out.length,true);v.setUint32(12,n,true);v.setUint32(20+n,size,true);v.setUint32(24+n,0x004e4942,true)
 let pos=28+n
 for(const b of chunks){out.set(b,pos);pos+=Math.ceil(b.length/4)*4}
 return out
}
