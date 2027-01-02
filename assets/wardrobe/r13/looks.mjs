// Cut panels in R12 model space, in metres. Positive Z faces the camera.
import {BufferGeometry,Float32BufferAttribute,Color} from 'three'
export const looks=[
 ['Sekolah','Putih abu-abu','faf8ef','616f80','586477'],
 ['Raglan','Kaos pendek','f9edcf','254865','ae794a'],
 ['Santai','Kaos panjang','699c94','254b50','293e54'],
 ['Kemeja','Kemeja harian','8cbdd1','355678','c19769'],
 ['Batik','Batik kawung','ffffff','622233','292638'],
 ['Jas','Jas formal','243453','48597a','243453'],
 ['Ibadah','Koko & sarung · Gamis','f8edd1','246459','22675d'],
 ['Lebaran','Koko & chino · Gamis','98c7bc','386961','eddbb0'],
 ['Varsity','Jaket varsity','8e3042','fff0d1','253654'],
 ['Hujan','Jas hujan bertudung','ffb915','274362','ffb915'],
 ['Tim','Olahraga','17569a','92ebce','142d59'],
 ['Dapur','Celemek kanvas','f7eacd','bd633a','483434'],
 ['Patroli','Seragam polisi fiksi','a89885','463a34','433932'],
 ['Hoodie','Hoodie R12','197395','164963','294157'],
 ['Tidur','Piyama','92a6cd','fff3dc','92a6cd']
]
const {sin,cos,PI,exp}=Math,tau=PI*2
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
const pink={1:'a04258',2:'df928c',3:'f1b291',6:'487871',7:'c58088',8:'346259',10:'a43156',14:'d699aa'}
export function tailor(id,rose,emit){
 const [key,,base,accent,bottom]=looks[id]
 const main=rose&&pink[id]||base,trim=rose&&id===6?'f7d9a6':accent
 const dark='172337',gold='f7be61',white='fff9e7',hem='ece1c8'
 const school=id===0,suit=id===5,koko=id===6||id===7,rain=id===9,team=id===10,police=id===12
 const dress=rose&&koko,short=[1,4,10,11].includes(id)
 const shirt=[0,3,4,5,12,14].includes(id)
 const groups=new Map()
 let part='Top'
 // Merge panels of one fabric per garment to reduce draw calls.
 function grid(color,cols,rows,fn,repeat=[1,1],flip=false){
  const k=part+'/'+color
  if(!groups.has(k))groups.set(k,{v:[],uv:[],ix:[],part,color})
  const {v,uv,ix}=groups.get(k),start=v.length/3
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,t=j/rows
   v.push(...fn(u,t));uv.push(u*repeat[0],t*repeat[1])
   if(i&&j){
    const d=start+j*(cols+1)+i,c=d-1,b=d-cols-1,a=b-1
    ix.push(...(flip?[a,d,b,a,c,d]:[a,b,d,a,d,c]))
   }
  }
 }
 function oval(color,x,y,z,w,h,d){
  grid(color,14,8,(u,v)=>{
   const a=u*tau,b=(v-.5)*PI
   return [x+w*sin(a)*cos(b),y+h*sin(b),z+d*cos(a)*cos(b)]
  })
 }
 const low=school||police?.525:suit?.445:koko?.442:.487
 const width=(rose?.168:.18)+(rain||id===8?.011:0)
 function body(a,y,out=0){
  const t=(y-low)/(.866-low),neck=smooth((y-.809)/.058)
  const wave=.0028*sin(11*a+5*t)+.0017*sin(19*a-9*t)+.004*cos(37*t+3*a)*exp(-((t-.18)**2)/.018)
  const r=width+.009*cos(t*tau)-.095*neck+out+wave
  const d=.141-.012*t-.054*neck+wave+out
  return [r*sin(a),y,.043-.042*t*t+d*cos(a)]
 }
 const patch=(col,a,b,y,h,d=.006,n=12)=>grid(col,n,Math.max(2,Math.ceil(h*90)),(u,v)=>body(a+(b-a)*u,y+h*v,d))
 const ring=(col,y,h,d=.004)=>patch(col,-PI,PI,y,h,d,80)
 const panel=(col,points,d=.012)=>grid(col,9,12,(u,v)=>{
  const xy=points[0].map((_,k)=>(1-v)*((1-u)*points[0][k]+u*points[1][k])+v*((1-u)*points[2][k]+u*points[3][k]))
  return body(...xy,d)
 })
 function stud(a,y,col=gold,r=.008,d=.013){
  const [x,b,z]=body(a,y,d);oval(col,x,b,z,r,r,.005)
 }
 if(id!==13){
 const cloth=id===4?'kawung':main
 grid(cloth,80,38,(u,v)=>body((u-.5)*tau,low+(.867-low)*v),[10,4])
 ring(id===8||team||id===2||id===4?trim:main,low,.018)
 ring(shirt||koko?main:trim,.832,.033,.006)
 // Follow the two R12 arm segments with a rounded sleeve cap and folded cuff.
 for(const s of [-1,1]){
  const end=short?.51:1
  function sleeve(u,t,pad=0){
   const a=u*tau,k=smooth((t-.47)/.25)
   const x=.098+.21*t+k*(.126-.134*t-.045)
   const z=-.019-.032*t+k*(t-.58)*.165
   const r=.023+.057*smooth(t/.147)-.014*t-.014*smooth((t-.83)/.13)+pad+.0028*sin(45*t+2*sin(a))+.0019*cos(6*a+9*t)
   const theta=.59-.29*k
   return [s*(x+r*cos(theta)*sin(a)),.833-.281*t+r*sin(theta)*sin(a),z+r*cos(a)]
  }
  const stripe=(c,t,h,pad=.003)=>grid(c,32,5,(u,v)=>sleeve(u,t+h*v,pad),[6,1],s>0)
  grid(id===1||id===8?trim:cloth,32,32,(u,v)=>sleeve(u,v*end),[5,short?2:4],s>0)
  stripe([1,2,4,8,10,14].includes(id)?trim:main,end-.075,.076)
  if(id===8||team||rain||id===14)stripe(rain?'e8f5fa':id===8?main:trim,end-.145,.034,.005)
  if(police)stripe(trim,.28,.087)
 }
 if(shirt||koko||rain||id===8){
  patch(rain?dark:id===4?trim:main,-.061,.061,low+.01,.823-low,.007)
  for(let j=0;j<5;j++)stud(0,.788-j*.06,police||id===8||suit?gold:shirt?hem:trim,.007,.016)
 }
 if(shirt){
  for(const s of [-1,1]){
   panel(id===4?trim:suit?white:main,[[s*.38,.748],[s*.66,.773],[s*.024,.82],[s*.74,.838]],.017)
  }
 }
 if(suit||school){
  if(suit)panel(white,[[-.01,.612],[.01,.612],[-.49,.824],[.49,.824]],.009)
  panel(school?trim:'ab3147',[[-.102,.651],[.102,.651],[-.057,.812],[.057,.812]],.024)
  panel(school?trim:'ab3147',[[0,.628],[0,.628],[-.102,.652],[.102,.652]],.024)
  stud(0,.803,school?trim:'ab3147',.017,.025)
  if(suit)for(const s of [-1,1]){
   panel(trim,[[0,.593],[s*.1,.61],[s*.53,.811],[s*.854,.762]],.021)
   patch(trim,s*.43,s*.91,.527,.014,.011)
  }
 }
 if(school||police||id===3||suit||rain||id===8){
  for(const s of police||rain||id===8?[-1,1]:[1]){
   const y=rain||id===8?.546:.681
   patch(main,s*.366,s*.897,y,.066,.009)
   patch(police?trim:suit?white:rain?dark:id===8?trim:hem,s*.36,s*.9,y+.057,.011,.014)
   if(police||school||id===8)stud(s*.59,y+.029,school?'295692':gold,.016,.02)
  }
 }
 if(koko){
  for(const s of [-1,1]){
   patch(trim,.08*s,.126*s,.658,.176,.012)
   for(let j=0;j<7;j++)stud(.19*s,.667+j*.022,gold,.0045)
  }
  ring(trim,.836,.012)
 }
 if(police||school){ring(dark,.517,.031,.013);patch(gold,-.122,.122,.522,.02,.019)}
 if(team||id===2){
  for(let j=0;j<2;j++)grid(j?trim:white,42,4,(u,v)=>body((u-.5)*2.48,.655+j*.04+.079*u+.026*v,.009))
  stud(.53,.775,gold,.016)
 }
 if(rain){
  ring('e8f5fa',.65,.032,.012)
  // A continuous hood from the face opening to the centre back.
  // Profiles describe depth, half width, crown and lower edge relative to Head.
  part='Hood'
  const profile=[
   [.314,.261,.548,.005],[.322,.299,.60,-.026],[.312,.339,.655,-.049],
   [.268,.365,.705,-.067],[.165,.376,.724,-.087],[.04,.38,.722,-.096],
   [-.108,.378,.701,-.093],[-.23,.345,.663,-.069],[-.318,.276,.591,-.033],
   [-.382,.173,.488,.079],[-.409,.083,.393,.176],[-.418,0,.287,.287]
  ]
  function hood(u,t,pad=0){
   const a=u*tau,b=cos(a),c=sin(a)
   const i=Math.min(profile.length-2,Math.floor(t)),v=t-i
   const [z,w,high,lo]=profile[i].map((x,k)=>{
    const y=profile[i+1][k],p=profile[Math.max(0,i-1)][k],q=profile[Math.min(i+2,profile.length-1)][k]
    return x+(y-x)*smooth(v)+.5*v*(1-v)*((y-p)*(1-v)-(q-x)*v)
   })
   const fade=smooth((11-t)/2)
   const fold=.009*sin(13*a+1.4*t)*smooth(-b)*fade
   const radius=w+(rose?.046:0)*smooth(t/3)*fade+pad+fold
   const curve=x=>Math.sign(x)*Math.abs(x)**.77
   const h=(high+lo)/2+((high-lo)/2+pad+fold)*curve(b)
   return [radius*curve(c),.914+h,.018+z+(.048*b-.041)*(.5+.5*Math.abs(b))*(1-smooth(t/4))]
  }
  grid(main,112,80,(u,v)=>hood(u,11*v),[33,13],true)
  grid(dark,112,6,(u,v)=>hood(u,.055+.43*v,.006),[32,1],true)
  grid('e8f5fa',112,4,(u,v)=>hood(u,.61+.115*v,.006),[32,1],true)
  // Rolled edge and an inset navy lining at the opening.
  grid(dark,112,10,(u,v)=>{
   const p=hood(u,0,.006*cos(PI*v))
   p[2]+=.007*sin(PI*v)
   return p
  },[32,1])
  grid(dark,112,18,(u,v)=>hood(u,3*v,-.005),[32,4])
  // Crown seams and a curved rain peak, with a bound leading edge.
  for(const s of [-1,1]){
   grid('e7a012',6,70,(u,v)=>hood(s*(.079+.003*u),.86+9.34*v,.002*sin(PI*u)+.001),[1,22])
   grid('ffca47',4,70,(u,v)=>hood(s*(.083+.0016*u),.86+9.34*v,.0015),[1,22])
  }
  function peak(u,v){
   const arc=(u-.5)*.34,weight=sin(PI*u)**1.35
   const p=hood(arc,.88,.003)
   p[0]*=1+.058*v*weight
   p[1]+=weight*v*(.021-.031*v)
   p[2]+=weight*v*.08
   return p
  }
  grid(main,64,14,peak,[13,2])
  grid(dark,64,6,(u,v)=>{
   const p=peak(u,1)
   p[1]+=.005*cos(PI*v)
   p[2]+=.005*sin(PI*v)
   return p
  },[13,1])
  for(const s of [-1,1]){
   const [x,y,z]=hood(s*.398,1,.004)
   oval(dark,x,y,z,.019,.019,.013)
   oval('e8f5fa',x,y,z+.01,.009,.009,.005)
  }
  part='Top'
  grid(main,60,10,(u,v)=>[(.102+.081*v)*sin(tau*u),.804+.081*v,.008+(.102+.072*v)*cos(tau*u)],[10,2])
 }
 if(id===11){
  part='Apron'
  ring('8c432d',.565,.035,.013)
  for(const s of [-1,1])patch(trim,s*.38,s*.52,.73,.113,.014)
  const apron=(a,y,d)=>body(a,Math.max(y,low),d-.021*smooth((low-y)/.135)).map((n,k)=>k===1?y:n)
  grid(trim,44,32,(u,v)=>apron((u-.5)*(2.36-1.15*smooth((v-.49)/.43)),.347+.413*v,.021),[7,9])
  grid('9b4929',24,10,(u,v)=>apron((u-.5)*1.22,.429+.092*v,.029+.006*sin(PI*u)*sin(PI*v)),[4,3])
  for(const s of [-1,1])stud(s*.456,.741,gold,.009,.026)
 }
 }
 part='Bottom'
 const pants=rose&&id===14?main:bottom
 const sarong=id===6&&!rose,skirt=rose&&[0,2,3,4,5,6,7,8,13].includes(id)
 if(skirt||sarong){
  const floor=school?.089:dress?.084:sarong?.112:id===4||id===3?.129:.267
  const count=dress?12:sarong?8:20
  const cloth=(a,t,pad=0)=>{
   const width=school?.223-.071*t:(dress?.231:sarong?.188:.204)-.052*t
   const w=pad+(.006+.008*(1-t))*(.7*cos(count*a+.43*t)+.27*sin(2*count*a+.86*t))
   return [(width+w)*sin(a),floor+(.54-floor)*t+.004*cos(5*a)*(1-t),.042+(width*.725+w)*cos(a)]
  }
  function band(c,start,h,pad=.004){
   grid(c,144,4,(u,v)=>cloth(u*tau,start+h*v,pad),[17,1])
  }
  grid(dress?main:pants,144,32,(u,v)=>cloth(u*tau,v),[20,10])
  band(dress?trim:sarong?gold:pants,0,school?.024:.039)
  if(dress)band(gold,.052,.01)
  if(sarong){
   for(let j=0;j<8;j++)band(j%2?'59837b':'93a991',.087+.112*j,.025)
   for(let j=0;j<19;j++)grid(j%3?'95b19e':gold,3,20,(u,v)=>cloth((j+.11*u)*tau/19,v,.006))
  }
 }else{
  const shorts=team||id===1,floor=shorts?.25:.079
  for(const s of [-1,1]){
   function leg(a,t,pad=0){
    const width=(shorts?.081:.072)+.011*t-.016*smooth((t-.65)/.35)+.004*cos(29*t+3*a)*exp(-((t-.35)**2)/.092)+pad
    return [s*.078+width*sin(a),floor+(.538-floor)*t,(shorts?.05:.009+.044*t)+(width+(shorts?.016:.021*t))*cos(a)]
   }
   grid(pants,52,36,(u,v)=>leg(tau*u,v),[12,10])
   grid(rain?dark:team?trim:pants,52,5,(u,v)=>leg(tau*u,.06*v,.003),[12,1])
   grid(team?trim:rain?'e8f5fa':pants,4,33,(u,v)=>leg(s*1.41+.13*u,v,.003),[1,9])
   if(rain)grid('e8f5fa',52,4,(u,v)=>leg(tau*u,.21+.04*v,.004))
  }
  // Continuous seat above the crotch.
  grid(pants,56,14,(u,v)=>{
   const a=tau*u
   return [(.152+.004*v)*sin(a),.405+.13*v+.041*cos(a)**2*(1-v),.049+(.085+.025*smooth(v/.6))*cos(a)]
  },[17,4])
 }
 part='Shoes'
 for(const s of [-1,1]){
  const formal=school||suit||police||id===4
  const shoe=formal?'212331':rain?dark:team?main:'eee5d4'
  for(const [c,y,h] of [[formal?'131619':hem,.002,.022],[shoe,.023,.067]]){
   grid(c,40,12,(u,v)=>{
    const a=tau*u,k=y<.01?1:.99-.28*smooth(v)
    return [s*.078+.067*k*sin(a),y+h*v,.033-.033*v*(y>.01?1:0)+.122*k*cos(a)]
   },[5,2])
  }
  grid(formal?"131619":hem,40,3,(u,v)=>[s*.078+.067*v*sin(tau*u),.002,.033+.122*v*cos(tau*u)])
  oval(shoe,s*.078,.066,.022,.059,.035,.099)
  if(!formal)for(let k=0;k<3;k++)oval(team?white:dark,s*.078,.094-.005*k,.036+.016*k,.029,.0028,.004)
 }
 for(const {v,uv,ix,part,color} of groups.values()){
  const geom=new BufferGeometry()
  geom.setAttribute('position',new Float32BufferAttribute(v,3))
  geom.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geom.setIndex(ix)
  geom.computeVertexNormals()
  const normals=geom.attributes.normal
  for(let i=0;i<normals.count;i++)if(!normals.getX(i)&&!normals.getY(i)&&!normals.getZ(i))normals.setXYZ(i,0,1,0)
  geom.computeBoundingBox()
  emit(part,color,geom,color==='kawung'?[1,1,1]:new Color('#'+color).toArray())
 }
}
