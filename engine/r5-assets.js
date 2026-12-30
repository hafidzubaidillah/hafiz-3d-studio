import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
// R4/R5 episode assets. Explicit opt-in so older projects retain their original geometry.
function jI(){
 const canvas=document.createElement('canvas');
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,toneMapped:false}));
}
export function applyR5(root,items,title){
 if(!['Emak Raja Jalanan R4','Emak Raja Jalanan R5'].includes(title))return;
 const canopy=Object.create(null),descriptors=new Map();
 function walk(a){for(const s of a){if(s.id)descriptors.set(s.id,s);if(s.children)walk(s.children)}}
 walk(items);
 root.traverse(c=>{
 if(!c.isMesh)return;
 const s=descriptors.get(c.name);if(!s)return;
 let u=c.geometry;
 let spec=({"paneltail":[[[0.48,0.23,-1.11,0.05,3],[0.61,0.39,-1.47,0.08,3],[0.78,0.502,-1.82,0.08,3],[0.938,0.55,-1.942,0.043,3],[1.067,0.54,-1.939,-0.064,3],[1.165,0.48,-1.899,-0.09,3],[1.211,0.414,-1.826,-0.115,3],[1.223,0.02,-1.14,-0.91,2]],0],"panelseat":[[[1.159,0.391,-1.897,0.062,3],[1.2,0.451,-1.969,0.09,3],[1.32,0.464,-1.974,0.1,3],[1.382,0.421,-1.931,0.071,3],[1.423,0.326,-1.821,-0.064,3],[1.435,0.132,-1.61,-0.21,3],[1.437,0.01,-1,-0.9,2]],0],"panelfront":[[[0.426,0.304,0.62,0.981,2],[0.543,0.441,0.61,1.008,3],[0.824,0.466,0.76,1.118,3],[1.137,0.492,0.837,1.25,2.8],[1.398,0.497,0.845,1.339,2.7],[1.58,0.414,0.842,1.332,2.4],[1.778,0.299,0.794,1.227,2.4],[1.924,0.215,0.765,1.05,2.4],[1.99,0.128,0.778,0.951,2]],0],"panelmud":[[[0.735,0.157,0.913,1.783,2],[0.809,0.203,0.881,1.851,2],[0.912,0.201,0.923,1.717,2],[0.997,0.12,1.15,1.548,2],[1.012,0.01,1.29,1.38,2]],0],"panelbus0Body":[[[0.265,0.841,-2.3520000000000003,2.488,5],[0.31,1.01,-2.529,2.567,5],[0.37,1.081,-2.573,2.617,5],[0.48,1.091,-2.619,2.649,5],[0.58,1.083,-2.621,2.601,5],[0.697,1.068,-2.5900000000000003,2.611,5],[0.849,1.079,-2.636,2.636,5],[0.951,1.095,-2.619,2.609,5],[1.036,1.091,-2.597,2.5380000000000003,5],[1.105,1.066,-2.5500000000000003,2.372,5],[1.247,1.021,-2.44,1.527,5],[1.2730000000000001,0.973,-2.384,1.382,5],[1.276,0.514,-2.1239999999999997,1.1269999999999998,4]],1.692],"panelbus0Glass":[[[1.1760000000000002,1.034,-2.467,1.4629999999999999,5],[1.298,1.018,-2.384,1.382,5],[1.7005,0.964,-2.20718,0.96136,5],[1.986,0.918,-2.107,0.624,5],[2.101,0.857,-1.963,0.426,5],[2.136,0.811,-1.893,0.346,4]],0],"panelbus0Roof":[[[2.0469999999999997,0.898,-2.045,0.505,5],[2.0829999999999997,0.899,-2.065,0.52,5],[2.141,0.852,-2.016,0.475,5],[2.186,0.677,-1.871,0.28400000000000003,4],[2.203,0.333,-1.653,0.09999999999999998,4],[2.206,0.03,-1.363,-0.12400000000000005,3]],0],"panelbus0fallback0":[[],0],"panelbus0fallback1":[[],0],"panelbus1Body":[[[0.265,0.841,-2.2020000000000004,2.338,5],[0.31,1.01,-2.379,2.4170000000000003,5],[0.37,1.081,-2.423,2.467,5],[0.48,1.091,-2.4690000000000003,2.499,5],[0.58,1.083,-2.471,2.451,5],[0.697,1.068,-2.4400000000000004,2.4610000000000003,5],[0.849,1.079,-2.486,2.486,5],[0.951,1.095,-2.4690000000000003,2.459,5],[1.036,1.091,-2.447,2.3880000000000003,5],[1.105,1.066,-2.4000000000000004,2.2220000000000004,5],[1.178,1.021,-2.1470000000000002,1.488,5],[1.204,0.973,-2.091,1.343,5],[1.2069999999999999,0.514,-1.8310000000000002,1.088,4]],1.532],"panelbus1Glass":[[[1.107,1.034,-2.1740000000000004,1.424,5],[1.2289999999999999,1.018,-2.091,1.343,5],[1.5325,0.964,-1.8012,0.8202800000000001,5],[1.719,0.918,-1.545,0.353,5],[1.834,0.857,-1.401,0.155,5],[1.869,0.811,-1.331,0.075,4]],0],"panelbus1Roof":[[[1.78,0.898,-1.483,0.23399999999999999,5],[1.816,0.899,-1.5030000000000001,0.249,5],[1.874,0.852,-1.454,0.20400000000000001,5],[1.919,0.677,-1.309,0.013000000000000012,4],[1.936,0.333,-1.091,-0.171,4],[1.939,0.03,-0.801,-0.395,3]],0],"panelbus1fallback0":[[],0],"panelbus1fallback1":[[],0],"panelbus1Deck":[[],0],"panelbus2Body":[[[0.265,0.841,-2.403,2.5389999999999997,5],[0.31,1.01,-2.5799999999999996,2.618,5],[0.37,1.081,-2.6239999999999997,2.6679999999999997,5],[0.48,1.091,-2.67,2.6999999999999997,5],[0.58,1.083,-2.6719999999999997,2.6519999999999997,5],[0.697,1.068,-2.641,2.662,5],[0.849,1.079,-2.687,2.687,5],[0.951,1.095,-2.67,2.6599999999999997,5],[1.036,1.091,-2.6479999999999997,2.589,5],[1.105,1.066,-2.601,2.423,5],[1.178,1.021,-2.002,1.452,5],[1.204,0.973,-1.946,1.307,5],[1.2069999999999999,0.514,-1.686,1.052,4]],1.595],"panelbus2Glass":[[[1.107,1.034,-2.029,1.388,5],[1.2289999999999999,1.018,-1.946,1.307,5],[1.505,0.964,-1.5831199999999999,0.82256,5],[1.6640000000000001,0.918,-1.226,0.404,5],[1.7790000000000001,0.857,-1.082,0.206,5],[1.814,0.811,-1.012,0.126,4]],0],"panelbus2Roof":[[[1.725,0.898,-1.1640000000000001,0.285,5],[1.7610000000000001,0.899,-1.1840000000000002,0.3,5],[1.8190000000000002,0.852,-1.135,0.255,5],[1.864,0.677,-0.9900000000000001,0.064,4],[1.881,0.333,-0.772,-0.12000000000000002,4],[1.8840000000000001,0.03,-0.4820000000000001,-0.3440000000000001,3]],0],"panelbus2fallback0":[[],0],"panelbus2fallback1":[[],0],"panelbus2Deck":[[],0]})[s.id];
if(spec){
 u.type="BufferGeometry";
 let [rows,ax]=spec;
 if(!rows.length)u.scale(.0001,.0001,.0001);
 else{
 let pos=[],uv=[],idx=[],N=128;
 for(let j=0;j<rows.length;j++){
 let [y,w,rear,front,n]=rows[j],pow=x=>Math.sign(x)*Math.pow(Math.abs(x),2/n);
 for(let i=0;i<N;i++){
 let a=i*Math.PI*2/N,X=w*pow(Math.sin(a)),Z=(rear+front+(front-rear)*pow(Math.cos(a)))/2,Y=y;
 if(ax&&y<=.951){
 let ds=Math.abs(Math.abs(Z)-ax),cut=.427+Math.sqrt(Math.max(0,.452**2-ds**2));
 if(ds<.452)Y=cut+(y-.265)*(.951-cut)/(.951-.265);
 }
 pos.push(X-s.position[0],Y-s.position[1],Z-s.position[2]);uv.push(i/N,j/(rows.length-1));
 let k=j*N+i,l=j*N+(i+1)%N;
 if(j)idx.push(k-N,l-N,k,k,l-N,l);
 if(i>0&&i<N-1&&j===0)idx.push(0,i+1,i);
 if(i>0&&i<N-1&&j===rows.length-1)idx.push(j*N,k,k+1);
 }}
 let attr=u.attributes.position.constructor;
 u.setIndex(idx);u.setAttribute("position",new attr(new Float32Array(pos),3));u.setAttribute("uv",new attr(new Float32Array(uv),2));u.deleteAttribute("normal");u.computeVertexNormals();u.computeBoundingBox();u.computeBoundingSphere();
 }
}

if(s.id?.startsWith("leafR5_")){
 let seed=Number(s.id.split("_")[1])*17341+1543,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const [w,H,D]=s.size;
 let pos=[],uv=[],ix=[];
 function point(x,y,z,q){pos.push(x,y,z);uv.push(q,1);return pos.length/3-1}
 let attr=u.attributes.position.constructor;
 for(let j=0;j<13;j++){
 let b=j*2.399,dr=Math.sqrt(j/13)*.388,X=Math.cos(b)*dr*w,Z=Math.sin(b)*dr*D,Y=((.42-dr)*.55+rand()*.37-.21)*H;
 let f=.65+rand()*.51,rx=w*.174*f,ry=H*.311*f,rz=D*.178*f;
 let start=pos.length/3;
 for(let a=0;a<=5;a++)for(let t=0;t<8;t++){
 let lat=a*Math.PI/5,lon=t*Math.PI/4,r=.59+rand()*.248;
 let k=point(X+rx*Math.sin(lat)*Math.cos(lon)*r,Y+ry*Math.cos(lat)*r,Z+rz*Math.sin(lat)*Math.sin(lon)*r,.16+rand()*.26);
 if(a){let l=start+a*8+(t+1)%8;ix.push(k-8,l-8,k,k,l-8,l)}
 }
 for(let m=0;m<31;m++){
 let a=m*2.398+rand()*.62,f=rand()*2-1,Q=Math.sqrt(1-f*f),dx=Math.cos(a)*Q,dz=Math.sin(a)*Q;
 let x=X+rx*dx*.76,z=Z+rz*dz*.76,y=Y+ry*f*.79;
 let size=.114+rand()*.121,wx=-Math.sin(a)*size*.82,wz=Math.cos(a)*size*.82,q=.38+rand()*.62;
 let i=point(x,y,z,q*.58);
 point(x+dx*size+wx,y+size*(f+.32),z+dz*size+wz,q);
 point(x+dx*size*1.98,y+size*f*1.73-.051,z+dz*size*1.98,q);
 point(x+dx*size-wx,y+size*(f+.18),z+dz*size-wz,q*.86);
 uv.splice(-8,8,.5,.054,0,.525,.5,1,1,.525);
 ix.push(i,i+1,i+2,i,i+2,i+3);
 }
 }
 u.type="BufferGeometry";u.setIndex(ix);u.setAttribute("position",new attr(new Float32Array(pos),3));u.setAttribute("uv",new attr(new Float32Array(uv),2));u.deleteAttribute("normal");u.computeVertexNormals();u.computeBoundingBox();u.computeBoundingSphere();
}

if(s.id?.startsWith("leafR5_")){
 const rose=s.color[1]==="f"||s.color[1]==="d"||s.color[1]==="c";
 const key=rose?"flowers":"fronds";let maps=canopy;
 if(!maps[key]){
 let q=jI({text:"a",color:"#ffffff"},[1,1,1]),can=q.material.map.image;
 can.width=can.height=96;let ctx=can.getContext("2d");ctx.fillStyle="#a3a8ab";ctx.fillRect(0,92,96,4);
 ctx.strokeStyle="#c3aa8a";ctx.lineWidth=1.34;ctx.beginPath();ctx.moveTo(48,91);ctx.quadraticCurveTo(43,50,48,7);ctx.stroke();
 for(let i=0;i<9;i++){
 let a=i%2===0?1:-1,y=81-i*8,sz=20-Math.abs(4-i)*2.21,x=46+a*sz*.65;
 ctx.save();ctx.translate(x,y-7);ctx.rotate(-a*(.465+.053*i));
 let g=ctx.createLinearGradient(-sz,0,sz,0);g.addColorStop(0,"#959b8c");g.addColorStop(1,"#ffffff");ctx.fillStyle=g;
 ctx.beginPath();ctx.moveTo(-sz,0);ctx.quadraticCurveTo(-2,-sz*.78,sz,0);ctx.quadraticCurveTo(0,sz*.85,-sz,0);ctx.fill();
 if(rose&&i>1){for(let k=0;k<5;k++){ctx.rotate(1.25664);ctx.beginPath();ctx.ellipse(5,0,6,4,0,0,Math.PI*2);ctx.fill()}}
 ctx.restore();
 }
 maps[key]=q.material.map;q.geometry.dispose();maps[key].needsUpdate=true;
 }
 c.material.map=maps[key];c.userData.labelTexture=maps[key];c.material.side=2;c.material.alphaTest=.38;
}
if(s.id?.startsWith("towerR5_")){
 let N=Number(s.id.split("_")[1]),seed=N*3729+7923,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 let q=jI({text:"X",color:"#ffffff",background:"#141d33"},[1,2,1]),can=q.material.map.image;
 can.width=224;can.height=512;let ctx=can.getContext("2d");
 let fill=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
 let rows=Math.round(s.size[1]/2.77),cols=8+N%4,dy=512/rows,dx=224/cols;
 fill(["#131d34","#232d44","#16203a","#243148"][N%4],0,0,224,512);
 for(let j=0;j<rows;j++){
 let y=j*dy,light=rnd()<.27,palette= N%2?["#ffd494","#d9955d","#a68664","#fcc782","#ffe9c7"]:["#a1cce7","#7da5c4","#d5eeff","#ffcf90","#ffbc80"];
 fill("#42516a",0,y,224,1.35);
 for(let i=0;i<cols;i++){
 let x=i*dx,lit=rnd()<(light?.72:.208);
 fill(lit?palette[Math.floor(rnd()*5)]:["#2e415c","#263b59","#17243c","#172940"][Math.floor(rnd()*4)],x+1,y+dy*.16,dx-2,dy*.669);
 fill("#19293cb0",x+dx*.45,y+dy*.15,1.2,dy*.7);
 if(lit){fill("#35375872",x+1,y+dy*.57,dx-2,dy*.26);if(rnd()<.71)fill("#232438ad",x+dx*.11,y+dy*.48,dx*rnd()*.67,dy*.355)}
 if(i%4===0)fill("#617488",x,y,1.62,dy);
 }
 if(j%6===0)fill(N%3===0?"#e6aa70":"#648fb8",0,y,224,1.84);
 }
 if(N%3===1)for(let x=0;x<224;x+=56){fill("#080e20",x,0,7,512);fill("#667593",x+6,0,1,512)}
 if(N%3===2){fill("#34455c",1,0,7,512);fill("#d4ecff",4,0,1.87,512);fill("#34455c",216,0,8,512);fill("#d4ecff",218,0,1.87,512)}
 if(N%4===0)for(let j=0;j<rows;j++){fill("#0b192c",0,j*dy+dy*.77,224,dy*.19);fill("#59667c",0,j*dy+dy*.77,224,1)}
 c.material.dispose();q.geometry.dispose();c.material=q.material;c.userData.labelTexture=c.material.map;c.material.map.needsUpdate=true;
}

 });
}
