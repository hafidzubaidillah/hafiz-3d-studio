// Pose-space corrections in bind coordinates, evaluated before skinning.
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
export function drape(position,skirt,longSchool=false){
 const delta=new Float32Array(position.length),lo=[0,0,0],hi=[0,0,0]
 for(let k=0;k<position.length;k+=3){
  const x=position[k],y=position[k+1],z=position[k+2]
  const front=smooth((z-.003)/.080)
  if(longSchool){
   // In seated thigh space, decreasing Y moves forward and Z moves up.
   // Bend the front over the knees, then let the pleated hem hang vertically.
   const bend=smooth((.465-y)/.23),fall=Math.max(0,(.27-y)/.181)
   const side=(z-.042)/(.725*(.223-.071*(y-.089)/.451))
   const down=fall*fall*(2-fall)
   const round=.027*Math.exp(-(((y-.265)/.06)**2))*front
   delta[k]=-x*.12*bend
   delta[k+1]=bend*(.282+.024*down+round-(.138-.01*down)*side-y)
   delta[k+2]=bend*(.086+.082*side-round*.64-down*(.211+.082*side)-z)
  }else if(skirt){
   // Rotate the hem down over the knees while keeping the back near the seat.
   const lower=smooth((.47-y)/.18),curl=smooth((.36-y)/.094)
   const back=smooth((.052-z)/.155)
   delta[k]=-x*.11*lower
   delta[k+1]=lower*(.138*back-.144*front-.009)+.032*curl*front
   delta[k+2]=lower*(.089*back-.044*front)-.118*curl*front
  }else{
   const knee=Math.exp(-(((y-.278)/.066)**2))
   delta[k+2]=front*(.05*knee+.012*smooth((.52-y)/.1)*smooth((y-.29)/.055))
   delta[k+1]=-.031*knee*front
  }
  for(let i=0;i<3;i++){
   lo[i]=Math.min(lo[i],delta[k+i]);hi[i]=Math.max(hi[i],delta[k+i])
  }
 }
 return {delta,min:lo,max:hi}
}
