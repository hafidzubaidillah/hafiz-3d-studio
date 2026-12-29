// Offline production adapters. Output uses the existing Studio v1 timeline.
import {createRequire} from 'node:module';
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import * as T from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {motionFromText} from '@three-ws/motion';
import R from '@dimforge/rapier3d-compat';
import {init,Crowd,NavMeshQuery} from 'recast-navigation';
import {generateSoloNavMesh} from 'recast-navigation/generators';
const require=createRequire(import.meta.url);
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const vec=v=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isFinite(x)&&Math.abs(x)<=100);
const xyz=([x,y,z])=>({x,y,z});
const arr=v=>[v.x,v.y,v.z];
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const key=(time,value)=>({time,value:value.map(x=>+x.toFixed(6))});
function object(p,id,rotated=false){
 const o=p.objects.find(x=>x.id===id);
 check(o&&typeof id==='string'&&vec(o.position)&&vec(o.size)&&o.size.every(x=>x>0)&&(rotated?vec(o.rotation??[0,0,0]):!o.rotation?.some(Boolean)),'Expected an axis-aligned top-level object: '+id);
 return o;
}
export function surface(p,id){
 const o=object(p,id,true);
 const g=o.type==='box'?new T.BoxGeometry(1,1,1):
   o.type==='sphere'?new T.SphereGeometry(.5,24,16):
   o.type==='cylinder'?new T.CylinderGeometry(.5,.5,1,24):
   o.type==='cone'?new T.ConeGeometry(.5,1,24):null;
 check(g,'Unsupported obstacle shape');
 g.scale(...o.size).applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...(o.rotation??[0,0,0])))).translate(...o.position);
 const tree=new MeshBVH(g),ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0));
 return (x,z)=>{ray.origin.set(x,201,z);return tree.raycastFirst(ray)?.point.y};
}
export async function physics(p,b){
 const {dynamic=[],fixed=[]}=b;
 check(Array.isArray(dynamic)&&dynamic.length>0&&dynamic.length<=40&&Array.isArray(fixed)&&fixed.length<=150&&new Set([...dynamic,...fixed]).size===dynamic.length+fixed.length&&p.duration<=30,'Physics budget or duplicate ID');
 await R.init();
 const world=new R.World({x:0,y:-9.81,z:0});
 try{
  world.timestep=1/60;
  const jobs=[];
  for(const id of [...fixed,...dynamic]){
   const o=object(p,id),moving=dynamic.includes(id),[x,y,z]=o.size.map(x=>x*.5);
   check(o.type==='box'||o.type==='sphere'&&x===y&&y===z,'Use box or uniform sphere');
   const d=moving?R.RigidBodyDesc.dynamic().setCcdEnabled(true):R.RigidBodyDesc.fixed();
   const body=world.createRigidBody(d.setTranslation(...o.position));
   const c=o.type==='box'?R.ColliderDesc.cuboid(x,y,z):R.ColliderDesc.ball(x);
   const bounce=b.restitution??.35,friction=b.friction??.58;
   check([bounce,friction].every(x=>Number.isFinite(x)&&x>=0&&x<=1),'Invalid material');
   world.createCollider(c.setRestitution(bounce).setFriction(friction),body);
   if(moving){
    const v=b.velocities?.[id]??[0,0,0];check(vec(v),'Invalid velocity');
    body.setLinvel(xyz(v),true);
    const track=property=>({target:id,property,keys:[]});
    const pos=track('position'),rot=track('rotation');
    jobs.push({body,pos,rot});p.tracks.push(pos,rot);
   }
  }
  for(let i=0;i<=Math.ceil(p.duration*30);i++){
   const t=Math.min(i/30,p.duration);
   if(i){world.step();world.step()}
   for(const {body,pos,rot} of jobs){
    const q=body.rotation(),r=arr(new T.Euler().setFromQuaternion(new T.Quaternion(q.x,q.y,q.z,q.w)));
    const prev=rot.keys.at(-1)?.value;
    if(prev)for(let k=0;k<3;k++)r[k]+=2*Math.PI*Math.round((prev[k]-r[k])/(2*Math.PI));
    pos.keys.push(key(t,arr(body.translation())));rot.keys.push(key(t,r));
   }
  }
 }finally{world.free()}
}
// Generate a tiled floor without cells under obstacles. Erode in Recast.
export async function routes(p,nav){
 const {floor,obstacles=[],agents=[],start=0,end=p.duration}=nav;
 check(Array.isArray(obstacles)&&obstacles.length<=80&&Array.isArray(agents)&&agents.length&&agents.length<=24&&
   Number.isFinite(start)&&Number.isFinite(end)&&start>=0&&end<=p.duration&&end-start>=.5&&end-start<=30,'Invalid navigation budget');
 const ground=object(p,floor),height=surface(p,floor);
 check(ground.type==='box','Use a flat box floor');
 const blocks=obstacles.map(id=>surface(p,id));
 const [cx,,cz]=ground.position,[w,,d]=ground.size,y=+(height(cx,cz).toFixed(6));
 check(w<=32&&d<=32&&w>=2&&d>=2,'Floor must be 2–32 units');
 const positions=[],indices=[],step=.2;
 for(let i=0;i<Math.floor(w/step);i++)for(let j=0;j<Math.floor(d/step);j++){
  const x=cx-w/2+i*step,z=cz-d/2+j*step;
  if(blocks.some(hit=>hit(x+.1,z+.1)>y))continue;
  const k=positions.length/3;
  positions.push(x,y,z,x,y,z+step,x+step,y,z+step,x+step,y,z);
  indices.push(k,k+1,k+2,k,k+2,k+3);
 }
 check(indices.length,'No walkable cells');
 await init();
 const build=generateSoloNavMesh(positions,indices,{cs:.1,ch:.05,walkableRadius:7,walkableHeight:4,walkableClimb:1,minRegionArea:0,maxSimplificationError:.5});
 check(build.success,'Navigation mesh failed');
 const mesh=build.navMesh,query=new NavMeshQuery(mesh),crowd=new Crowd(mesh,{maxAgents:agents.length,maxAgentRadius:1});
 try{
  check(new Set(agents.map(a=>a.actor)).size===agents.length,'Duplicate crowd actor');
  const jobs=agents.map(({actor,from,to})=>{
   check(vec(from)&&vec(to)&&from[1]===y&&to[1]===y,'Expected endpoints on floor');
   const result=query.computePath(xyz(from),xyz(to));
   check(result.success&&result.path.length>1&&distance(arr(result.path.at(-1)),to)<.2,'Unreachable destination');
   check(distance(arr(result.path[0]),from)<.2,'Start overlaps an obstacle');
   const a=crowd.addAgent(xyz(from),{radius:.7,height:3,maxSpeed:nav.speed??2,maxAcceleration:8,separationWeight:3,collisionQueryRange:5,pathOptimizationRange:12});
   check(a.requestMoveTarget(xyz(to)),'Crowd path failed');
   return {actor,a,to,points:[from],times:[start]};
  });
  for(let n=1;n<=Math.round((end-start)*30);n++){
   crowd.update(1/30);
   if(n%12)continue;
   for(const {a,points,times} of jobs){
    const v=a.position(),next=[v.x,y,v.z];
    if(distance(next,points.at(-1))>.12){points.push(next);times.push(start+n/30)}
   }
  }
  for(const {actor,a,to,points,times} of jobs){
   check(distance(arr(a.position()),to)<.25,'Destination not reached. Extend the interval.');
   while(points.length>1&&(distance(points.at(-1),to)<.3||end-times.at(-1)<.25)){points.pop();times.pop()}
   check(points.length&&distance(points.at(-1),to)>.01,'Route too short');
   points.push(to);times.push(end);
   const count=points.length-1;
   for(let j=0;j<count;j++)p.performance.push({actor,action:'walk',locomotion:'grounded',position:points[j],to:points[j+1],
    start:times[j],end:times[j+1]});
  }
 }finally{crowd.destroy();query.destroy();mesh.destroy()}
}
// The legacy solver expects two names removed in Three r125. Scope aliases to
// the synchronous CommonJS call and leave the browser's ES module untouched.
export function solveArm(target){
 check(vec(target)&&Math.hypot(...target)<.615&&Math.hypot(...target)>.12,'Out of reach');
 const C=require('three'),proto=C.Matrix4.prototype;
 check(!C.Math&&!proto.getInverse,'Unexpected Three version');
 try{
  C.Math=C.MathUtils;proto.getInverse=function(m){return this.copy(m).invert()};
  const {IK,IKJoint,IKChain}=require('three-ik');
  const bones=[new C.Bone(),new C.Bone(),new C.Bone()],goal=new C.Object3D(),root=new C.Group();
  root.add(bones[0]);bones[0].add(bones[1]);bones[1].add(bones[2]);
  bones[1].position.set(0,-.308,0);bones[2].position.set(0,0,.31);
  root.updateMatrixWorld(true);goal.position.set(...target);goal.updateMatrixWorld(true);
  const solver=new IK(),chain=new IKChain();
  bones.forEach((b,i)=>chain.add(new IKJoint(b,{constraints:[]}),{target:i===2?goal:null}));
  solver.add(chain);
  for(let i=0;i<24;i++)solver.solve();
  const j=chain.joints.map(j=>j._worldPosition.clone());
  check(j[2].distanceTo(goal.position)<.01,'IK did not converge');
  const down=new C.Vector3(0,-1,0);
  const upper=new C.Quaternion().setFromUnitVectors(down,j[1].clone().sub(j[0]).normalize());
  const lower=new C.Quaternion().setFromUnitVectors(down,j[2].clone().sub(j[1]).normalize().applyQuaternion(upper.clone().invert()));
  return [upper,lower].map(q=>arr(new C.Euler().setFromQuaternion(q)));
 }finally{delete C.Math;delete proto.getInverse}
}
export async function bake(input){
 const p=structuredClone(input),b=p.bake;
 check(b&&p.version===1&&Number.isFinite(p.duration)&&p.duration>0&&p.duration<=600,'Expected a v1 bake project');
 check(Array.isArray(b.head??[])&&Array.isArray(b.reaches??[])&&(b.head?.length??0)<=60&&(b.reaches?.length??0)<=60,'Motion budget exceeded');
 delete p.bake;p.tracks??=[];p.performance??=[];
 if(b.physics)await physics(p,b.physics);
 if(b.navigation){
  check(Number.isFinite(b.navigation.speed??2)&&(b.navigation.speed??2)>0&&(b.navigation.speed??2)<=4,'Invalid speed');
  await routes(p,b.navigation);
 }
 for(const {actor='hafiz',text,start=0} of b.head??[]){
  check(['nod','shake head'].includes(text)&&Number.isFinite(start)&&start>=0,'Invalid head motion');
  const {clip}=motionFromText(text),head=clip.tracks.find(t=>t.name==='Head.quaternion');
  const rest=new T.Quaternion().fromArray(head.values).invert();
  const keys=head.times.map((t,i)=>key(start+t,arr(new T.Euler().setFromQuaternion(new T.Quaternion().fromArray(head.values,4*i).multiply(rest)))));
  keys[0].value=keys.at(-1).value=[0,0,0];
  p.tracks.push({target:actor+'.head',property:'rotation',mode:'additive',keys});
 }
 for(const {actor='hafiz',side='right',target,start,end} of b.reaches??[]){
  check(['left','right'].includes(side)&&Number.isFinite(start)&&Number.isFinite(end)&&end>start,'Invalid reach');
  const angles=solveArm(target);
  for(const [i,joint] of ['Arm','Elbow'].entries())p.tracks.push({target:actor+'.'+side+joint,property:'rotation',easing:'smooth',reachWindow:true,
   keys:[0,.35,.65,1].map(f=>key(start+f*(end-start),f===0||f===1?[0,0,0]:angles[i]))});
 }
 return p;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const p=await bake(JSON.parse(await readFile(process.argv[2],'utf8')));
 await writeFile(process.argv[3],JSON.stringify(p,null,2),{flag:'wx'});
}
