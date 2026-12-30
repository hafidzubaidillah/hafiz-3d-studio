// Author a fixed camera in the local coordinates of a moving set.
export function validateMounts(project){
 for(const shot of project.shots){
  if(shot.mount===undefined)continue;
  const m=shot.mount;
  const vec=a=>Array.isArray(a)&&a.length===3&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<=1000);
  const local=project.storyLocations?.find(l=>l.id===shot.location);
  if(!m||typeof m.object!=='string'||!m.object||shot.environment!=='custom'||
     !project.objects?.some(o=>o.id===m.object&&o.type==='group')||
     (project.storyLocations&&!local?.objects.includes(m.object))||
     shot.rig||shot.pov||shot.orbit||shot.cinematic?.camera||shot.cameraBlend||
     !vec(m.eye)||!vec(m.target)||Math.hypot(...m.eye.map((x,i)=>x-m.target[i]))<=.01||
     !Number.isFinite(m.fov)||m.fov<15||m.fov>100)throw Error('Invalid camera mount at '+shot.start);
 }
}

export function applyMount(m,camera,objects){
 const host=objects.getObjectByName(m.object);
 if(!host)throw Error('Missing camera mount '+m.object);
 const world=a=>host.localToWorld(camera.position.clone().fromArray(a));
 const target=world(m.target);
 camera.position.copy(world(m.eye));
 const up=camera.up.clone();
 camera.up.set(0,1,0).transformDirection(host.matrixWorld);
 camera.lookAt(target);
 camera.up.copy(up);
 camera.fov=m.fov;
 camera.updateProjectionMatrix();
 return target.toArray();
}
