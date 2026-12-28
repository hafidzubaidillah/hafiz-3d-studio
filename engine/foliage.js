import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// Local origin at the petiole. Two windings with separate normals also work on CPU.
export function leafGeometry(low=false){
 const rows=low?7:22,cols=low?[-1,-.12,0,.12,1]:[-1,-.83,-.55,-.27,-.045,0,.045,.27,.55,.83,1];
 const positions=[],colors=[],uv=[],indices=[],stride=cols.length;
 for(const side of [1,-1]){
  const start=positions.length/3;
  for(let i=0;i<=rows;i++){
   const t=i/rows,u=Math.max(0,(t-.12)/.88);
   const blade=Math.sin(Math.PI*u)**.84;
   const width=.017*(1-t)+.5*blade*(1.18-.42*u)+.001;
   for(const [j,v] of cols.entries()){
    const a=Math.abs(v),rib=v===0,edge=a**2;
    const x=width*v+.035*blade*Math.sin(5*t);
    const y=t-.15*t**5;
    const z=t*t+blade*(.23*edge+.044*edge*Math.sin(t*19+v)+.085*v*(t-.4)-(rib?.045:0));
    positions.push(x,y,z);uv.push((v+1)/2,t);
    const tone=(.53+.62*t+.14*edge+(rib?.48:0))*(side===1?.91:1);
    colors.push(tone*(.81+.38*t+(rib?.34:0)),tone,tone*(1.07-.37*t));
    if(i&&j){
     const d=start+i*stride+j,c=d-1,b=d-stride,a=b-1;
     if(side===1)indices.push(a,b,d,a,d,c);else indices.push(a,d,b,a,c,d);
    }
   }
  }
 }
 const g=new T.BufferGeometry();
 for(const [key,data,size] of [['position',positions,3],['color',colors,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,size));
 g.setIndex(indices);g.computeVertexNormals();return g;
}

// Continuous deformation across the azimuth seam keeps crowns closed.
export function crownGeometry(low=false){
 const g=new T.IcosahedronGeometry(.5,low?2:4),p=g.attributes.position,colors=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const lobe=Math.sin(x*16+y*8)*Math.cos(z*13-y*9)+.45*Math.sin(z*21+x*12);
  const k=1+.105*lobe,shade=.77+.53*y+.11*lobe;
  p.setXYZ(i,k*x,k*y,k*z);colors.push(shade*(1+y*.42),shade,shade*.87);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}
