import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const V=T.Vector3,up=new V(0,1,0);
const {clamp,degToRad,radToDeg}=T.MathUtils;
const ease=u=>u*u*(3-2*u);
const angles=[[0,0],[0,.24],[.33,0],[-.33,0],[.52,.18],[-.52,.18],[0,.47],[.84,.14],[-.84,.14],[0,.72],[1.15,.24],[-1.15,.24],[.65,.48],[-.65,.48],[1.55,.18],[-1.55,.18],[2.1,.25],[-2.1,.25]];
const sizes={close:1.41,medium:2.12,full:3.13};

// Store world-space snapshots, never actor references, so seeking and export agree.
function obstacles(root,ignore){
 const list=[],m=new T.Matrix4(),box=new T.Box3();
 function test(geometry,matrix){
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  box.copy(geometry.boundingBox).applyMatrix4(matrix);
  if(box.max.distanceToSquared(box.min)<.013)return;
  list.push(box.clone());
 }
 function visit(o){
  if(!o.visible||(ignore instanceof Set?ignore.has(o):o===ignore))return;
  if(o.isMesh&&!o.material?.transparent){
   if(o.isInstancedMesh){
    for(let i=0;i<o.count;i++){
     o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);test(o.geometry,m);
    }
   }else test(o.geometry,o.matrixWorld);
  }
  for(const child of o.children)visit(child);
 }
 if(root?.visible){root.updateWorldMatrix(true,true);visit(root)}
 return list;
}
function sampleFrame(camera,actors,objects,environment,target,id){
 camera.updateMatrixWorld();
 const faces=new Map();
 for(const [name,a] of actors){
  if(!a.root.visible||!a.joints.head)continue;
  const head=a.joints.head,scale=head.getWorldScale(new V()).x;
  if(scale<.03)continue;
  // The head joint is the neck pivot, so frame and test the mesh it carries.
  const pivot=head.getWorldPosition(new V());
  const skull=new T.Box3().setFromObject(head);
  const center=skull.isEmpty()?pivot.clone():skull.getCenter(new V());
  const bounds=new T.Box3().setFromObject(a.root);
  faces.set(name,{center,pivot,skull,r:.755*scale,body:a.root.getWorldPosition(new V()),bounds});
 }
 const props=new Map(),ignored=new Set();
 for(const name of Array.isArray(id)?id:[]){
  if(!name.startsWith('object:'))continue;
  const o=objects.getObjectByName(name.slice(7));
  if(!o)return null;
  for(let n=o;n;n=n.parent)if(!n.visible)return null;
  o.updateWorldMatrix(true,true);
  const bounds=new T.Box3().setFromObject(o);
  if(bounds.isEmpty())return null;
  props.set(name,{center:bounds.getCenter(new V()),r:bounds.getSize(new V()).length()*.5,bounds});
  ignored.add(o);
 }
 let object=null,prop;
 if(typeof id==='string'&&id.startsWith('object:')){
  object=objects.getObjectByName(id.slice(7));
  if(object){
   for(let n=object;n;n=n.parent)if(!n.visible)return null;
   object.updateWorldMatrix(true,true);
   const bounds=new T.Box3().setFromObject(object);
   if(!bounds.isEmpty())prop={center:bounds.getCenter(new V()),r:bounds.getSize(new V()).length()*.5,bounds};
  }
  if(!prop||prop.r<.005)return null;
 }
 if(!prop&&!props.size&&!faces.size)return null;
 const eye=camera.position.clone(),forward=camera.getWorldDirection(new V());
 return {eye,forward,fov:camera.fov,aspect:camera.aspect,faces,prop,props,
   target:target?new V(...target):null,boxes:[...obstacles(objects,ignored.size?ignored:object),...obstacles(environment,ignored.size?ignored:object)]};
}
function choose(samples,requested,shot){
 if(requested)return requested;
 const middle=samples[Math.floor(samples.length/2)];
 if(!middle.target)return 'hafiz';
 let best=1.15,found;
 for(const [name,f] of middle.faces){
  const offset=middle.target.clone().sub(f.pivot);
  // Prefer faces and upper torsos. Leave inserts and establishing shots alone.
  offset.y+=.42*f.r;
  const error=offset.length()/f.r;
  if(error<best){found=name;best=error}
 }
 return found;
}
function obstruction(f,id,subject,eye,full){
 const forward=subject.center.clone().sub(eye).normalize();
 const side=new V().crossVectors(forward,up).normalize(),ray=new T.Ray(),hit=new V();
 let penalty=0;
 // Half extents of the real head; object inserts keep their radius.
 const size=subject.skull?.getSize(new V());
 const wide=size?(size.x+size.z)/4:subject.r*.55,tall=size?size.y/2:subject.r*.55;
 const grid=size?[[0,0],[-.45,0],[.45,0],[-1,0],[1,0],[0,.65],[0,-.65],[-.6,.45],[.6,.45],[-.6,-.45],[.6,-.45]]:[[0,0],[-1,0],[1,0],[0,1],[0,-1]];
 const points=grid.map(([dx,dy])=>({point:subject.center.clone().addScaledVector(side,wide*dx).addScaledVector(up,tall*dy),weight:dx===0&&dy===0?4:1}));
 if(full&&subject.body)for(const q of [.25,.5,.75])points.push({point:subject.body.clone().lerp(subject.center,q),weight:2});
 for(const {point,weight} of points){
  const distance=eye.distanceTo(point)-subject.r*.64;
  ray.set(eye,point.clone().sub(eye).normalize());
  let blocked=false;
  for(const other of f.faces.values()){
   if(other===subject)continue;
   if(ray.intersectSphere(new T.Sphere(other.center,other.r),hit)&&eye.distanceTo(hit)<distance){blocked=true;break}
   const torso=new T.Box3().setFromPoints([other.body,other.center]).expandByScalar(other.r*.53);
   if(ray.intersectBox(torso,hit)&&eye.distanceTo(hit)<distance){blocked=true;break}
  }
  if(!blocked)for(const b of f.boxes){
   if(b.containsPoint(eye)||ray.intersectBox(b,hit)&&eye.distanceTo(hit)<distance){blocked=true;break}
  }
  if(blocked)penalty+=weight;
 }
 return penalty;
}
// Smallest distance at which all corners of a box stay inside the safe frame.
function fit(box,target,spherical,fov,aspect){
 const back=new V().setFromSpherical(spherical).normalize();
 const right=new V().crossVectors(up,back).normalize(),top=new V().crossVectors(back,right);
 const tan=Math.tan(degToRad(fov/2))*.92,p=new V();
 let distance=0;
 for(let i=0;i<8;i++){
  p.set(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z).sub(target);
  distance=Math.max(distance,p.dot(back)+Math.max(Math.abs(p.dot(top))/tan,Math.abs(p.dot(right))/(tan*aspect)));
 }
 return distance;
}
function pose(f,subject,c,u,yaw,pitch){
 const {center,r}=subject;
 const explicit=!!c.subject,prop=!!f.prop;
 let target=f.target?.clone()??center.clone().addScaledVector(up,-.72*r);
 const offset=f.eye.clone().sub(target);
 if(explicit){
  target.copy(center);
  if(!prop)target.y-=r*({close:.17,medium:.54,full:.94}[c.size]??.54);
 }else{
  // Preserve the authored composition except when the face touches an edge.
  const right=new V().crossVectors(f.forward,up).normalize();
  const vertical=new V().crossVectors(right,f.forward);
  const span=Math.max(.01,offset.length()*Math.tan(degToRad(f.fov/2)));
  const diff=center.clone().sub(target);
  const x=diff.dot(right),y=diff.dot(vertical);
  const room=Math.max(0,span*f.aspect*.82-r);
  target.addScaledVector(right,x-clamp(x,-room,room));
  target.addScaledVector(vertical,y-clamp(y,Math.min(0,r-span*.51),Math.max(0,span*.84-r)));
 }
 if(subject.lead)target.add(subject.lead);
 const motion=c.move??(c.camera?.length>1?'hold':'push');
 const q=ease(u);
 const fov=explicit&&Object.hasOwn(sizes,c.size)?35:f.fov;
 let distance=offset.length();
 if(explicit&&Object.hasOwn(sizes,c.size)){
  const half=prop?Math.max(1.32,sizes[c.size]*.77):sizes[c.size];
  distance=r*Math.max(half,(prop?half:1.23)/f.aspect)/Math.tan(degToRad(fov/2));
 }
 if(subject.lead)distance*=1+.88*subject.lead.length()/r;
 if(motion==='push')distance*=1-.065*q;
 if(motion==='pull')distance*=1+.105*q;
 if(motion==='arc')yaw+=.32*(q-.5);
 // Ensure space for the subject even when the original lens was too tight.
 distance=Math.max(distance,r*1.18/Math.sin(Math.atan(Math.tan(degToRad(fov/2))*Math.min(1,f.aspect))));
 const spherical=new T.Spherical().setFromVector3(offset);
 spherical.radius=distance;spherical.theta+=yaw;
 spherical.phi=clamp(spherical.phi-pitch,.085,Math.PI-.085);
 if((c.size==='full'||prop)&&subject.bounds&&!subject.bounds.isEmpty()){
  target.copy(subject.bounds.getCenter(new V()));
  const radius=subject.bounds.getSize(new V()).length()*.5;
  const halfAngle=Math.atan(Math.tan(degToRad(fov/2))*Math.min(1,f.aspect)*.84);
  spherical.radius=Math.max(spherical.radius,radius/Math.sin(halfAngle));
 }
 if(subject.skull&&!subject.skull.isEmpty())spherical.radius=Math.max(spherical.radius,fit(subject.skull,target,spherical,fov,f.aspect));
 const eye=target.clone().add(new V().setFromSpherical(spherical));
 return {eye,target,fov};
}
function groupPlan(frames,shot,ids){
 const c=shot.cinematic,full=c.size==='full';
 const groups=frames.map(f=>ids.map(id=>f.props.get(id)??f.faces.get(id)));
 if(groups.some(g=>g.some(s=>!s)))return;
 let best=Infinity,winner;
 for(const [yaw,pitch] of angles){
  let cost=.45*Math.abs(yaw)+.65*pitch;
  const path=[];
  for(let i=0;i<frames.length;i++){
   const f=frames[i],g=groups[i],bounds=new T.Box3();
   for(const s of g)bounds.union(full?s.bounds:(s.skull?.isEmpty()===false?s.skull:s.bounds));
   const target=bounds.getCenter(new V()),fov=35;
   const offset=f.eye.clone().sub(f.target??target);
   if(offset.lengthSq()<1e-8)offset.set(0,0,1);
   const spherical=new T.Spherical().setFromVector3(offset);
   spherical.theta+=yaw;spherical.phi=clamp(spherical.phi-pitch,.085,Math.PI-.085);
   spherical.radius=Math.max(.1,fit(bounds,target,spherical,fov,f.aspect)*1.08);
   const eye=target.clone().add(new V().setFromSpherical(spherical));
   for(let j=0;j<g.length;j++)cost+=obstruction(f,ids[j],g[j],eye,full);
   path.push({eye,target,fov});
   if(cost>=best)break;
  }
  if(cost<best){best=cost;winner=path}
  if(!cost)break;
 }
 if(!winner)return;
 const curve=field=>new T.CatmullRomCurve3(winner.map(k=>k[field]),false,'catmullrom',.5);
 return {eye:curve('eye'),target:curve('target'),frames:winner,ids};
}
function plan(frames,shot){
 if(frames.length<2||frames.some(f=>!f))return;
 if(shot.cinematic?.subjects?.length)return groupPlan(frames,shot,shot.cinematic.subjects);
 const c=shot.cinematic??{},id=choose(frames,c.subject,shot);
 if(!id)return;
 const subjects=frames.map(f=>f.prop??f.faces.get(id));
 if(subjects.some(s=>!s))return;
 // Leave room in front of a walking subject, based on a centered time window.
 if(c.subject&&!frames[0].prop){
  const last=frames.length-1,dt=(shot.end-shot.start)/last;
  subjects.forEach((s,i)=>{
   const a=Math.max(0,i-2),b=Math.min(last,i+2);
   const right=new V().crossVectors(frames[i].forward,up).normalize();
   const speed=subjects[b].body.clone().sub(subjects[a].body).dot(right)/((b-a)*dt);
   s.lead=right.multiplyScalar(.19*s.r*Math.tanh(speed));
  });
 }
 // A single angle per shot avoids switching sides when a blocker moves.
 let best=Infinity,winner;
 for(const [yaw,pitch] of angles){
  let cost=.45*Math.abs(yaw)+.65*pitch;
  const path=[];
  for(let i=0;i<frames.length;i++){
   const f=frames[i],s=subjects[i],v=pose(f,s,c,i/(frames.length-1),yaw,pitch);
   cost+=obstruction(f,id,s,v.eye,c.size==='full');
   path.push(v);
   if(cost>=best)break;
  }
  if(cost<best){best=cost;winner=path}
  if(!cost||c.avoid===false)break;
 }
 const curve=field=>new T.CatmullRomCurve3(winner.map(k=>k[field]),false,'catmullrom',.5);
 return {eye:curve('eye'),target:curve('target'),frames:winner,id};
}

export function cameraDirector(){
 let cache=new WeakMap(),collect=null,live=null;
 function reset(){cache=new WeakMap();live=null}
 function prepare(shot,cam,renderSample){
  if(collect||cache.has(shot))return;
  const c=shot.cinematic??{};
  // Locked shots, authored linear pans and deliberate vibration keep their timing.
  if(c.locked||c.avoid===false||(!c.subject&&!c.subjects?.length&&(c.camera?.length>2||c.easing==='linear'||shot.hideCharacter||shot.environment==='bedroom')))return;
  const duration=shot.end-shot.start;
  const count=clamp(Math.ceil(duration*3),6,18);
  collect=[];
  try{
   for(let i=0;i<=count;i++)renderSample(shot.start+duration*(i===count ? .999999 : i/count));
   const path=plan(collect,shot);if(path)stabilizeHold(path,collect,shot);cache.set(shot,path??null);
  }finally{collect=null}
 }
 function capture(cam,actors,root,extras,target,shot){
  if(!collect){
   live=null;
   const path=cache.get(shot);
   if(path){
    const full=shot.cinematic?.size==='full';
    const bounds=new T.Box3();
    for(const id of path.ids??[path.id]){
     const actor=actors.get(id);
     const object=id?.startsWith('object:')?root.getObjectByName(id.slice(7)):null;
     const subject=object??(full?actor?.root:actor?.joints.head);
     if(!subject)continue;
     subject.updateWorldMatrix(true,true);
     bounds.union(new T.Box3().setFromObject(subject));
    }
    if(!bounds.isEmpty())live={shot,bounds};
   }
   return false;
  }
  const id=shot.cinematic?.subjects??(typeof shot.cinematic?.subject==='string'?shot.cinematic.subject:null);
  collect.push(sampleFrame(cam,actors,root,extras,target,id));
  return true;
 }
 function apply(shot,t,cam){
  const path=cache.get(shot);
  if(!path)return null;
  const u=clamp((t-shot.start)/(shot.end-shot.start),0,1);
  const raw=u*(path.frames.length-1),i=Math.min(Math.floor(raw),path.frames.length-2);
  const at=path.target.getPoint(u);
  path.eye.getPoint(u,cam.position);
  cam.fov=T.MathUtils.lerp(path.frames[i].fov,path.frames[i+1].fov,raw-i);
  // Recheck the actual rendered subject after interpolation, not just samples.
  if(live?.shot===shot&&!path.stableHold){
   const offset=cam.position.clone().sub(at);
   if(offset.lengthSq()>1e-8){
    const spherical=new T.Spherical().setFromVector3(offset);
    const required=fit(live.bounds,at,spherical,cam.fov,cam.aspect);
    if(Number.isFinite(required)&&required>spherical.radius){
     spherical.radius=required;
     cam.position.copy(at).add(new V().setFromSpherical(spherical));
    }
   }
  }
  live=null;
  cam.lookAt(at);
  cam.updateProjectionMatrix();
  return at.toArray();
 }
 return {reset,prepare,capture,apply};
}

function stabilizeHold(path,frames,shot){
 const c=shot.cinematic??{};
 if(c.move!=="hold"||c.camera?.length>1)return;
 const ids=path.ids??[path.id];
 const bounds=new T.Box3();
 for(const id of ids){
  let origin=null;
  for(const f of frames){
   const s=f.props?.get(id)??f.faces.get(id)??f.prop;
   if(!s)return;
   const anchor=s.body??s.center;
   if(!origin)origin=anchor.clone();
   if(anchor.distanceTo(origin)>.025)return;
   bounds.union(c.size==="full"?s.bounds:(s.skull??s.bounds));
  }
 }
 if(bounds.isEmpty())return;
 const target=bounds.getCenter(new V());
 const mid=path.frames[Math.floor(path.frames.length/2)];
 const spherical=new T.Spherical().setFromVector3(mid.eye.clone().sub(mid.target));
 spherical.radius=Math.max(spherical.radius,fit(bounds,target,spherical,mid.fov,frames[0].aspect)*1.08);
 const eye=target.clone().add(new V().setFromSpherical(spherical));
 path.frames=path.frames.map(()=>({eye:eye.clone(),target:target.clone(),fov:mid.fov}));
 path.eye=new T.CatmullRomCurve3(path.frames.map(k=>k.eye));
 path.target=new T.CatmullRomCurve3(path.frames.map(k=>k.target));
 path.stableHold=true;
}
