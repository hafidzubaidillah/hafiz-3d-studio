import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export function validateRoomLight(project){
 for(const s of project.shots){
  const w=s.windowLight;
  if(s.contactFloor!==undefined&&(!Number.isFinite(s.contactFloor)||Math.abs(s.contactFloor)>1000))
   throw Error('Invalid contact floor');
  if(w===undefined)continue;
  if(!Array.isArray(w?.position)||w.position.length!==3||
   !w.position.every(x=>Number.isFinite(x)&&Math.abs(x)<=1000)||
   ![w.width,w.height].every(x=>Number.isFinite(x)&&x>=.1&&x<=30)||
   (w.yaw!==undefined&&(!Number.isFinite(w.yaw)||Math.abs(w.yaw)>360)))
   throw Error('Invalid window light');
 }
}

// One virtual pane per shot. The existing daylight shader locates panes at local Z=.22.
export function windowFrame(){
 const frame=new T.Group();
 frame.userData.roomWindow=true;
 frame.userData.panes=[[0,0,1,1]];
 return (w,fallback)=>{
  if(!w)return fallback;
  frame.rotation.y=T.MathUtils.degToRad(w.yaw??0);
  frame.position.fromArray(w.position);frame.translateZ(-.22);
  const pane=frame.userData.panes[0];pane[2]=w.width;pane[3]=w.height;
  return frame;
 };
}

// A single instanced draw for up to 31 actors. The ellipse fades as each sole lifts.
export function contactLayer(scene){
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v; varying float strength;
   void main(){v=2.*uv-1.;strength=instanceColor.r;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;varying float strength;
   void main(){float d=dot(v,v);
    gl_FragColor=vec4(.028,.016,.024,strength*(.33*exp(-5.*d)+.18*exp(-14.*d))*(1.-smoothstep(.5,1.,d)));}`
 }),62);
 mesh.material.userData.soleContact=true;
 mesh.name='Sole contacts';mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
 const pose=new T.Object3D(),point=new T.Vector3(),forward=new T.Vector3(),color=new T.Color();
 mesh.setColorAt(0,color);
 return (actors,floor)=>{
  mesh.count=0;mesh.visible=false;
  if(floor===undefined)return mesh;
  for(const {root,joints} of actors.values()){
   if(!root.visible)continue;
   for(const foot of [joints.leftFoot,joints.rightFoot]){
    if(!foot||mesh.count>=62)continue;
    foot.localToWorld(point.set(0,-.145,.072));
    const gap=point.y-floor;
    if(gap<-.12||gap>=.36)continue;
    const weight=1-T.MathUtils.smoothstep(gap,0,.36);
    foot.getWorldDirection(forward);
    pose.position.set(point.x,floor+.004,point.z);
    pose.rotation.set(-Math.PI/2,Math.atan2(forward.x,forward.z),0,'YXZ');
    pose.scale.set(.88,1.24,1).multiplyScalar(1+.42*(1-weight));
    pose.updateMatrix();
    mesh.setMatrixAt(mesh.count,pose.matrix);
    mesh.setColorAt(mesh.count++,color.setScalar(weight));
   }
  }
  mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
  return mesh;
 };
}
