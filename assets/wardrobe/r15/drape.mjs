// Pose-space corrections in bind coordinates, evaluated before skinning.
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
export function drape(position,skirt){
 const delta=new Float32Array(position.length),lo=[0,0,0],hi=[0,0,0]
 for(let k=0;k<position.length;k+=3){
  const x=position[k],y=position[k+1],z=position[k+2]
  const front=smooth((z-.003)/.080)
  if(skirt){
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
