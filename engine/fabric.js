import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// A small position-based cloth lattice drives the original detailed garment.
// Coordinates are in the stationary performer's frame, Y up, +Z forward.
const N=10,W=N+1,HZ=60,reach=.4,pull=.65;
const clamp=x=>Math.min(1,Math.max(0,x));
function ease(x){x=clamp(x);return x*x*(3-2*x)}
const presets={
 cotton:[.976,.19,.51],denim:[.962,.52,.62],jacket:[.966,.36,.56],
 scarf:[.984,.065,.38],stretch:[.953,.12,.69]
};
const slots=['top','bottom','apron','hijab','tie','bowTie','leftSock','rightSock'];
export function checkFabric(e){
 const d=e.end-e.start;
 if(!slots.includes(e.slot)||d<2.4||d>12||
   (e.fabric!==undefined&&(typeof e.fabric!=='string'||!Object.hasOwn(presets,e.fabric)))||
   (e.release!==undefined&&(!Number.isFinite(e.release)||e.release<1.1||e.release>d-.75))||
   ['position','to','rotation','rotationEnd'].some(k=>k in e)||
   (e.barriers!==undefined&&(!Array.isArray(e.barriers)||e.barriers.length>8||e.barriers.some(b=>
     !Array.isArray(b)||b.length!==6||b.some(x=>!Number.isFinite(x)||Math.abs(x)>20)||b.slice(0,3).some((x,i)=>x>=b[i+3])))))
  throw Error('Invalid cloth event, release or barrier');
}
function clock(e,t){return e.release===undefined?Math.min(t,e.end-e.start-t):t}
function grip(e,t,s){
 const a=ease((clock(e,t)-reach)/pull);
 const low=e.slot==='bottom'||e.slot.endsWith('Sock');
 const y=e.slot==='hijab'?1.48:low?1.04:1.36;
 const wave=Math.sin((t-reach)*4)*a;
 return new T.Vector3(s*(.24+.018*a)+.034*wave,y+(1.435-y)*a+.06*Math.sin(Math.PI*a)+s*.044*wave,.34+.211*a+.022*wave);
}
function arms(actor,e,t){
 const w=ease(clock(e,t)/reach)*(e.release===undefined?1:1-ease((t-e.release)/.48));
 if(!w)return;
 for(const s of [-1,1]){
  const side=s<0?'left':'right',arm=actor.joints[side+'Arm'],elbow=actor.joints[side+'Elbow'],hand=actor.joints[side+'Hand'];
  const v=arm.parent.worldToLocal(actor.root.localToWorld(grip(e,t,s))).sub(arm.position);
  const l=elbow.position.length(),r=hand.position.length(),d=Math.min(l+r-.0001,Math.max(.01,v.length()));
  const yaw=Math.atan2(v.x,v.z),pitch=-Math.atan2(Math.hypot(v.x,v.z),-v.y)+Math.acos(T.MathUtils.clamp((l*l+d*d-r*r)/(2*l*d),-1,1));
  const bend=-Math.acos(T.MathUtils.clamp((d*d-l*l-r*r)/(2*l*r),-1,1));
  for(const [joint,x,y] of [[arm,pitch,yaw],[elbow,bend,0]])
   joint.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(x,y,0,'YXZ')),w);
 }
}
function collide(p,old,boxes,friction,body=true){
 // Rounded torso, legs and head, then explicit local furniture bounds.
 const r=p.y>1.6?.81*Math.sqrt(Math.max(0,1-((p.y-2.19)/.78)**2)):p.y>.88?.35:.32;
 if(body&&p.y<2.97&&p.z>=0&&Math.hypot(p.x,p.z)<r)p.z=Math.sqrt(r*r-p.x*p.x);
 let resting=false;
 for(const b of boxes){
  if(p.x<b[0]||p.x>b[3]||p.z<b[2]||p.z>b[5])continue;
  if(old.y>=b[4]&&p.y<b[4]){p.y=b[4];resting=true;continue}
  if(p.y<=b[1]||p.y>=b[4])continue;
  const gaps=[p.x-b[0],p.y-b[1],p.z-b[2],b[3]-p.x,b[4]-p.y,b[5]-p.z];
  const i=gaps.indexOf(Math.min(...gaps));p.setComponent(i%3,b[i]);resting ||= i===4;
 }
 if(p.y<.018){p.y=.018;resting=true}
 if(resting){old.x+=(p.x-old.x)*friction;old.z+=(p.z-old.z)*friction;old.y=p.y}
}
// Local spatial buckets keep distant points out of the self-contact pass.
export function separateFolds(nodes,thickness){
 const bins=new Map(),delta=new T.Vector3();
 for(let i=0;i<nodes.length;i++){
  const p=nodes[i],x=Math.floor(p.x/thickness),y=Math.floor(p.y/thickness),z=Math.floor(p.z/thickness);
  const id=x+4096*y+16777216*z;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){
   const nearby=bins.get(id+a+4096*b+16777216*c);
   if(!nearby)continue;
   for(const j of nearby){
    if(Math.abs(i%W-j%W)<=1&&Math.abs(Math.floor(i/W)-Math.floor(j/W))<=1)continue;
    const q=nodes[j],d=delta.subVectors(p,q).length();
    if(d>=thickness)continue;
    if(d<1e-8)delta.set(0,thickness*.5,0);
    else delta.multiplyScalar(.5*(thickness-d)/d);
    p.add(delta);q.sub(delta);
   }
  }
  if(!bins.has(id))bins.set(id,[]);
  bins.get(id).push(i);
 }
}
export function simulateFabric(e,width,height,panel=false){
 if(!panel)checkFabric(e);
 const [drag,bend,friction]=presets[e.fabric??(e.slot==='hijab'?'scarf':'cotton')];
 const nodes=[],edges=[],frames=[],boxes=e.barriers??[],delta=new T.Vector3();
 const dx=width/N,dy=height/N;
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  const k=nodes.length;
  const [x,y,z]=panel?e.position:[0,1.36,.37];
  nodes.push(new T.Vector3(x+(i-N/2)*dx,y-j*dy,z+.028*Math.cos(i*2.1+j*.32)));
  if(i)edges.push([k,k-1,dx,.94]);
  if(j)edges.push([k,k-W,dy,.94]);
  if(i&&j)edges.push([k,k-W-1,Math.hypot(dx,dy),.48],[k-1,k-W,Math.hypot(dx,dy),.48]);
  if(i>1)edges.push([k,k-2,2*dx,bend]);
  if(j>1)edges.push([k,k-2*W,2*dy,bend]);
 }
 const origin=nodes.map(v=>v.clone());
 const prev=nodes.map(v=>v.clone());
 for(let step=0;step<=Math.ceil((e.end-e.start)*HZ);step++){
  const t=step/HZ,pinned=e.release===undefined||t<=e.release;
  const left=panel?null:grip(e,t,-1),right=panel?null:grip(e,t,1);
  for(let i=0;i<nodes.length;i++){
   const p=nodes[i],old=prev[i];delta.subVectors(p,old).multiplyScalar(drag);old.copy(p);
   p.add(delta);p.y-=9.81/(HZ*HZ);
   if(!pinned&&t-1/HZ<=e.release)p.z+=.018*(1.2-Math.floor(i/W)/N);
   if(pinned)p.z+=panel?(e.wind??0)*.0013*Math.sin(t*3+i%W*.47):.00052*Math.cos(i%W*1.7+t*2);
  }
  for(let pass=0;pass<5;pass++){
   for(const [i,j,l,k] of edges){
    const a=nodes[i],b=nodes[j];
    delta.subVectors(a,b);const d=delta.length();
    if(d>1e-8){delta.multiplyScalar(.5*k*(1-l/d));a.sub(delta);b.add(delta)}
   }
   if(pass===4&&!pinned)separateFolds(nodes,Math.min(.045,dx*.75,dy*.75));
   for(let i=0;i<nodes.length;i++)collide(nodes[i],prev[i],boxes,friction,!panel);
   if(pinned&&panel){
    if(e.pin==='fourCorners'){
     for(const i of [0,N,W*N,W*N+N])nodes[i].copy(origin[i]);
    }else for(let i=0;i<=N;i++)if(e.pin==='rail'||i===0||i===N&&e.pin!=='corner')nodes[i].copy(origin[i]);
   }else if(pinned){nodes[2].copy(left);nodes[N-2].copy(right)}
  }
  const frame=new Float32Array(nodes.length*3);
  nodes.forEach((v,i)=>v.toArray(frame,i*3));frames.push(frame);
 }
 return frames;
}
export function createFabric(actor,parts,e){
 checkFabric(e);
 actor.root.updateMatrixWorld(true);
 const root=new T.Group(),bounds=new T.Box3(),items=[],inverse=actor.root.matrixWorld.clone().invert();
 root.visible=false;
 for(const part of parts)part.traverse(o=>{
  if(!o.isMesh||o.name==='toon-outline')return;
  const geo=o.geometry.clone();
  geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));
  geo.computeBoundingBox();bounds.union(geo.boundingBox);
  const mesh=new T.Mesh(geo,o.material);
  mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;
  root.add(mesh);items.push({mesh,source:o,rest:geo.attributes.position.clone()});
 });
 const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
 const width=Math.min(1.32,Math.max(.86,size.x)),height=Math.min(1.3,Math.max(.35,size.y));
 const frames=simulateFabric(e,width,height);
 const vec=new T.Vector3(),mat=new T.Matrix4(),normal=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();
 function draw(time){
  const t=time-e.start;
  root.visible=actor.root.visible;
  arms(actor,e,t);
  const blend=ease((clock(e,t)-reach)/pull);
  if(!blend){root.visible=false;return}
  actor.root.updateWorldMatrix(true,true);
  actor.root.matrixWorld.decompose(root.position,root.quaternion,root.scale);
  inverse.copy(actor.root.matrixWorld).invert();
  const j=Math.floor(t*HZ),a=frames[j],b=frames[Math.min(j+1,frames.length-1)],f=t*HZ-j;
  const sample=k=>a[k]+(b[k]-a[k])*f;
  for(const {mesh,source,rest} of items){
   const geo=mesh.geometry,pos=geo.attributes.position;
   if(blend<1)mat.multiplyMatrices(inverse,source.matrixWorld);
   for(let i=0;i<pos.count;i++){
    const x=clamp((rest.getX(i)-bounds.min.x)/size.x)*N,y=clamp((bounds.max.y-rest.getY(i))/size.y)*N;
    const ix=Math.min(N-1,Math.floor(x)),iy=Math.min(N-1,Math.floor(y)),fx=x-ix,fy=y-iy,k=3*(iy*W+ix);
    for(let axis=0;axis<3;axis++){
     const h=k+axis,p=sample(h),q=sample(h+3),r=sample(h+W*3),s=sample(h+W*3+3);
     u.setComponent(axis,q-p);v.setComponent(axis,r-p);
     vec.setComponent(axis,(p+(q-p)*fx)*(1-fy)+(r+(s-r)*fx)*fy);
    }
    normal.crossVectors(v,u).normalize();
    vec.addScaledVector(normal,.028*(rest.getZ(i)-center.z)/Math.max(.01,size.z));
    if(blend<1){
     normal.fromBufferAttribute(source.geometry.attributes.position,i);
     if(source.isSkinnedMesh)source.applyBoneTransform(i,normal);
     normal.applyMatrix4(mat);
     vec.lerp(normal,1-blend);
    }
    if(blend===1){
     // Protect the detailed surface between coarse lattice nodes.
     for(const box of e.barriers??[])if(vec.x>box[0]&&vec.x<box[3]&&vec.z>box[2]&&vec.z<box[5]&&vec.y>box[1]&&vec.y<box[4]){
      if(vec.y>box[4]-.04)vec.y=box[4];
      else collide(vec,normal.copy(vec),[box],0);
     }
    }
    pos.setXYZ(i,vec.x,Math.max(.002,vec.y),vec.z);
   }
   pos.needsUpdate=true;geo.computeVertexNormals();
  }
 }
 return {root,draw,dispose(){for(const {mesh} of items)mesh.geometry.dispose()}};
}

// Environmental cloth shares the same solver, without a character collider.
export function createPanel(e,duration){
 if(!e||!Number.isFinite(e.start)||!Number.isFinite(e.end)||e.start<0||e.end>duration+1e-7||
    !Array.isArray(e.position)||e.position.length!==3||e.position.some(x=>!Number.isFinite(x)||Math.abs(x)>20)||
    ![e.width,e.height].every(x=>Number.isFinite(x)&&x>=.2&&x<=4)||
    !['rail','corners','corner','fourCorners'].includes(e.pin)||
    typeof e.color!=='string'||!/^#[0-9a-f]{6}$/i.test(e.color)||
    (e.wind!==undefined&&(!Number.isFinite(e.wind)||Math.abs(e.wind)>2)))throw Error('Invalid cloth panel');
 const {position,...params}=e;checkFabric({...params,slot:'top'});
 const frames=simulateFabric(e,e.width,e.height,true);
 const geo=new T.PlaneGeometry(e.width,e.height,N,N);
 const mat=new T.MeshStandardMaterial({color:e.color,side:T.DoubleSide,roughness:.92});
 const root=new T.Mesh(geo,mat);
 root.visible=false;root.frustumCulled=false;root.castShadow=root.receiveShadow=true;
 return {root,draw(t){
  root.visible=t>=e.start&&t<e.end;
  if(!root.visible)return;
  const key=(t-e.start)*HZ,i=Math.floor(key),f=key-i;
  const p=geo.attributes.position,a=frames[i],b=frames[Math.min(i+1,frames.length-1)];
  for(let j=0;j<a.length;j++)p.array[j]=a[j]+(b[j]-a[j])*f;
  p.needsUpdate=true;geo.computeVertexNormals();
 },dispose(){geo.dispose();mat.dispose()}};
}
