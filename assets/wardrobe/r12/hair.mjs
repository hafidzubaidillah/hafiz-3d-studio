// Local head coordinates in metres. Keep R11 topology, UV seams and animation.
import {BufferGeometry, BufferAttribute} from 'three'
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const bell=x=>Math.exp(-x*x)
const skyTips=[.328,.349,.301,.321,.343,.314,.292,.297,.266,.341,.316,.335,.298,.258]
const bobTips=[.248,.294,.325,.312,.333,.316,.332,.292,.251]

export function hair(input,label){
 const bytes=new Uint8Array(input),n=new DataView(bytes.buffer).getUint32(12,true)
 const g=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+n)))
 const rose=label==='Rose'
 if(!g.nodes.some(o=>o.name===label+'_Hoodie'))throw Error('Expected Sky or Rose R11')
 function array(id,dim,Type=Float32Array){
  const a=g.accessors[id],v=g.bufferViews[a.bufferView]
  if(v.byteStride||a.sparse)throw Error('Unexpected hair layout')
  return new Type(bytes.buffer,28+n+(v.byteOffset||0)+(a.byteOffset||0),a.count*dim)
 }
 for(const mat of g.materials){
  if(/^(Night|Soft black|Graphite|Obsidian)/.test(mat.name)){
   mat.pbrMetallicRoughness.roughnessFactor=.50
   mat.extensions.KHR_materials_specular.specularFactor=.38
  }
 }
 for(const o of g.nodes){
  const hit=/^(Poni|Samping|Belakang|Atas|Dasar|bebas|Lining)[_.](\w+)$/.exec(o.name)
  if(!hit||o.mesh==null)continue
  const i=Number(hit[2])||0,fringe=hit[1]==='Poni'
  const p=g.meshes[o.mesh].primitives[0],a=p.attributes
  const pos=array(a.POSITION,3),norm=array(a.NORMAL,3)
  const access=g.accessors[a.POSITION],low=access.min[1]
  for(let j=0;j<pos.length;j+=3){
   let x=pos[j],y=pos[j+1],z=pos[j+2]
   const side=Math.sign(x),top=smooth((y-.32)/.31)
   const tip=1-smooth((y-low)/.087)
   if(rose){
    // Round the bob over the ears, turn the ends in under the jaw.
    const flank=smooth((Math.abs(x)-.135)/.15)
    const bend=bell((y-.19)/.147),curl=1-smooth((y-.025)/.112)
    if(hit[1]==="bebas"&&i<6)y+=.018*(1-smooth((y-.12)/.15))
    if(hit[1]==="Lining"&&hit[2]==="Front")y+=.026*(1-smooth((y-.32)/.12))
    x+=side*flank*(.082*bend-.015*curl)
    x+=side*flank*.018*bell((y-.172)/.078)*bell(z/.079)
    y+=.009*top-.002*flank*curl
    z+=(.009*bend-.038*curl)*Math.tanh(z*10)
    if(fringe){
     const w=1-smooth((y-low)/.19)
     const taper=(i===0||i===8?0:.29)*tip
     x+=((access.min[0]+access.max[0])*.5-x)*taper
     const outer=i===0||i===8
     x+=(outer?side*.012:[0,-.021,-.018,-.031,-.019,.019,.012,.023,0][i])*w
     x+=.016*bell((y-.436)/.11)
     z+=w*(outer?.036:.006+.004*Math.sin(i*2))
     y+=(bobTips[i]-low)*w
    }
   }else{
    // Lift at the part and carry the sweep through to the temples.
    const front=smooth((z+.12)/.31)
    y+=top*front*(.034*bell((x+.09)/.128)+.018*bell((x-.17)/.09))
    x+=.034*front*top
    if(fringe){
     const w=1-smooth((y-low)/.211),left=i<9
     const wave=bell((y-.431)/.113)
     const inner=1-smooth((Math.abs(x)-.127)/.17)
     x+=(left?-.070*w+.029*wave:.033*w-.012*wave)*inner-side*.014*w*(1-inner)
     z+=w*(left?-.021:-.008)+wave*(.018+.009*Math.sin(1.7*i))
     y+=(skyTips[i]-low)*w
    }else if(z<0){
     const nape=smooth(-z/.15)*(1-smooth((y-.024)/.28))
     y+=nape*(-.008-.007*bell(x/.092)+.007*Math.sin(60*x))
     x*=1-.045*nape
     z+=.007*nape
    }
   }
   pos.set([x,y,z],j)
  }
  const geom=new BufferGeometry()
  geom.setAttribute('position',new BufferAttribute(pos,3))
  geom.setIndex(new BufferAttribute(array(p.indices,1,g.accessors[p.indices].componentType===5125?Uint32Array:Uint16Array),1))
  geom.computeVertexNormals()
  const normals=geom.getAttribute('normal').array
  for(let j=0;j<pos.length;j+=3){
   if(Math.hypot(...normals.subarray(j,j+3))>.5)norm.set(normals.subarray(j,j+3),j)
  }
  geom.computeBoundingBox()
  access.min=geom.boundingBox.min.toArray()
  access.max=geom.boundingBox.max.toArray()
 }
 const json=new TextEncoder().encode(JSON.stringify(g)),length=Math.ceil(json.length/4)*4
 const out=new Uint8Array(bytes.length+length-n),header=new DataView(out.buffer)
 out.set(bytes.subarray(0,20));out.fill(32,20,20+length);out.set(json,20)
 out.set(bytes.subarray(20+n),20+length)
 header.setUint32(8,out.length,true);header.setUint32(12,length,true)
 return out
}
