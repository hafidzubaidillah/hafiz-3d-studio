import {Matrix4} from 'three'
import {output} from './guard.mjs?v=16.0'
// Project the same solved triangles when WebGL is unavailable.
export function wire(actor,ctx,camera,w,h){
 const e=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(actor.root.matrixWorld).elements
 ctx.save()
 for(const part of actor.fabric.parts){
  const {pos,ix}=output(part,actor.fabric.p),points=new Float32Array(pos.length/3*2)
  for(let i=0,j=0;i<pos.length;i+=3){
   points[j++]=(1+pos[i]*e[0]+pos[i+1]*e[4]+pos[i+2]*e[8]+e[12])*w/2
   points[j++]=(1-pos[i]*e[1]-pos[i+1]*e[5]-pos[i+2]*e[9]-e[13])*h/2
  }
  ctx.beginPath()
  const color=part.source.material.color
  ctx.fillStyle=color.getStyle()
  ctx.strokeStyle='#183f4733';ctx.lineWidth=.38
  for(let k=0;k<ix.length;k+=3){
   const a=ix[k]*2,b=ix[k+1]*2,c=ix[k+2]*2
   if((points[b]-points[a])*(points[c+1]-points[a+1])>=(points[b+1]-points[a+1])*(points[c]-points[a]))continue
   ctx.moveTo(points[a],points[a+1]);ctx.lineTo(points[b],points[b+1]);ctx.lineTo(points[c],points[c+1]);ctx.closePath()
  }
  ctx.fill();ctx.stroke()
 }
 ctx.restore()
}
