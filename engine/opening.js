// Absolute project time. Camera target stays on the root, independent of waving arms.
export function validateDirection(p){
 const ids=new Set(['hafiz',...(p.cast??[]).map(a=>a.id)]);
 for(const [index,s] of p.shots.entries()){
  if(s.cameraBlend!==undefined){
   const prev=p.shots[index-1],d=s.cameraBlend;
   const owners=[prev,s].map(x=>x?.rig??x?.pov);
   const available=(shot,id)=>id==='hafiz'?!shot.hideCharacter:shot.cast?.[id]&&shot.cast[id].visible!==false;
   if(!prev||!Number.isFinite(d)||d<=0||d>Math.min(prev.end-prev.start,s.end-s.start)+1e-7||
    prev.environment!==s.environment||prev.location!==s.location||Math.abs(prev.end-s.start)>1e-6||
    !owners.every(Boolean)||owners[0].actor!==owners[1].actor||
    owners.some(o=>o.subject&&(!available(prev,o.subject)||!available(s,o.subject))))
    throw Error('Invalid camera blend');
  }
  if(s.slowMotion!==undefined){
   const m=s.slowMotion,span=s.end-s.start;
   if(!m||![m.at,m.duration,m.rate,m.ramp].every(Number.isFinite)||
      m.at<=0||m.at+m.duration>=span||m.rate<0||m.rate>=1||
      m.ramp<=0||m.duration<=2*m.ramp||(1-m.rate)*(m.duration-m.ramp)>1.5*(span-m.duration))
    throw Error('Invalid slow motion: leave room before and after the ramps');
  }
  const v=s.pov,r=s.rig;
  const vec=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
  const shown=id=>ids.has(id)&&(id==='hafiz'?!s.hideCharacter:s.cast?.[id]&&s.cast[id].visible!==false);
  const loc=p.storyLocations?.find(l=>l.id===s.location);
  const opts=r??v;
  if(opts?.blocks!==undefined&&(!Array.isArray(opts.blocks)||opts.blocks.length>64||
    opts.blocks.some(n=>typeof n!=='string'||s.environment!=='custom'||!p.objects?.some(o=>o.id===n)||(loc&&!loc.objects.includes(n)))))throw Error('Invalid camera blockers');
  if(r!==undefined&&(!r||v!==undefined||s.orbit!==undefined||s.cinematic?.camera||!shown(r.actor)||
   !['pan','track','shoulder','follow'].includes(r.mode)||!vec(r.eye)||
   (r.trailRise!==undefined&&(r.mode!=='follow'||!Number.isFinite(r.trailRise)||r.trailRise<0||r.trailRise>4))||
   (r.mode==='follow'&&r.eye[2]<.8)||
   (r.arrive!==undefined&&(r.mode!=='follow'||!r.arrive||!Number.isFinite(r.arrive.at)||r.arrive.at<0||
    !Number.isFinite(r.arrive.duration)||r.arrive.duration<=0||r.arrive.at+r.arrive.duration>s.end-s.start+1e-6||
    !Number.isFinite(r.arrive.angle)||Math.abs(r.arrive.angle)>180))||
   (r.mode==='shoulder'?(!shown(r.subject)||r.subject===r.actor||r.eye[2]<.8||Math.abs(r.eye[0])<.55):r.subject!==undefined)||
   !Number.isFinite(r.aim??1.5)||!Number.isFinite(r.frameX??0)||Math.abs(r.frameX??0)>.32||
   !Number.isFinite(r.fov??45)||(r.fov??45)<25||(r.fov??45)>90||
   (r.waitAt!==undefined&&(!vec(r.waitAt)||!Number.isFinite(r.wait)||r.wait<0||!Number.isFinite(r.blend)||r.blend<=0||r.wait+r.blend>s.end-s.start+1e-6))))throw Error('Invalid camera rig');
  if(v?.glance!==undefined){
   const g=v.glance;
   if(!g||!vec(g.from)||!Number.isFinite(g.delay)||g.delay<0||!Number.isFinite(g.duration)||g.duration<=0||g.delay+g.duration>s.end-s.start+1e-6)throw Error('Invalid POV glance');
  }
  if(v!==undefined){
   const actor=v?.actor;
   const visible=id=>id==='hafiz'?s.hideCharacter!==true:s.cast?.[id]&&s.cast[id].visible!==false;
   const local=p.storyLocations?.find(l=>l.id===s.location);
   if(!ids.has(actor)||!visible(actor)||s.orbit!==undefined||s.cinematic?.camera||
      (v.object!==undefined)===(v.subject!==undefined)||
      (v.object!==undefined?typeof v.object!=='string'||!v.object||s.environment!=='custom'||!p.objects?.some(o=>o.id===v.object)||(local&&!local.objects.includes(v.object)):
       !ids.has(v.subject)||!visible(v.subject)||actor===v.subject)||
      (v.fov!==undefined&&(!Number.isFinite(v.fov)||v.fov<25||v.fov>90)))
    throw Error('Invalid POV camera or target');
  }
  const o=s.orbit;
  if(o!==undefined&&(!o||!ids.has(o.actor)||![o.from,o.to,o.radius,o.height,o.aim].every(Number.isFinite)||
   (o.baseY!==undefined&&(!Number.isFinite(o.baseY)||Math.abs(o.baseY)>100))||o.radius<.5||o.radius>100||Math.abs(o.height)>100||Math.abs(o.aim)>100||
   Math.abs(o.from)>3600||Math.abs(o.to)>3600||s.cinematic?.camera))
   throw Error('Invalid orbit or conflicting camera keys');
  if(s.opening!==undefined&&(!Array.isArray(s.opening)||s.opening.length!==2||
    s.opening.some(line=>typeof line!=='string'||!line.trim()||line.length>32)))
   throw Error('Opening needs two short lines');
 }
}
export function orbitAt(s,t,[x,y,z]){
 const o=s.orbit,u=Math.max(0,Math.min(1,(t-s.start)/(s.end-s.start)));
 y=o.baseY??y;
 const angle=(o.from+(o.to-o.from)*u*u*(3-2*u))*Math.PI/180;
 return {eye:[x+o.radius*Math.sin(angle),y+o.height,z+o.radius*Math.cos(angle)],target:[x,y+o.aim,z]};
}
export function titleLayer(T){
 const scene=new T.Scene(),canvas=document.createElement('canvas');
 canvas.width=1280;canvas.height=380;
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
 const quad=new T.Mesh(new T.PlaneGeometry(1,1),mat);
 quad.frustumCulled=false;scene.add(quad);
 let last;
 return (r,camera,s,t,aspect)=>{
  const u=t-s.start,end=Math.min(2.8,s.end-s.start);
  if(!s.opening||u<.08||u>=end)return;
  const key=JSON.stringify(s.opening);
  if(key!==last){
   last=key;ctx.clearRect(0,0,1280,380);
   ctx.textAlign='center';ctx.lineJoin='round';ctx.textBaseline='middle';
   function line(text,y,size,color,width){
    ctx.font='900 '+size+'px Arial, sans-serif';
    ctx.lineWidth=width;ctx.strokeStyle='#11233b';
    ctx.strokeText(text,640,y+7,1200);ctx.strokeText(text,640,y,1200);
    ctx.fillStyle=color;ctx.fillText(text,640,y,1200);
   }
   line('H A F I Z    S T O R I E S',46,39,'#a1f5ed',12);
   line(s.opening[0].toUpperCase(),154,125,'#fffaf2',22);
   line(s.opening[1].toUpperCase(),296,141,'#ffcf39',23);
   map.needsUpdate=true;
  }
  const v=Math.min(1,(u-.08)/.38),out=Math.min(1,(end-u)/.3);
  const size=(aspect<1?1.47:.84)*(1+.95*(v-1)**3+.79*(v-1)**2);
  quad.scale.set(size,size*aspect*380/1280,1);
  quad.position.set(aspect<1?-.095:0,aspect<1?.555:.71,0);
  mat.opacity=Math.min(1,v*2.2)*out*out*(3-2*out);
  const auto=r.autoClear;r.autoClear=false;
  try{r.render(scene,camera)}finally{r.autoClear=auto}
 };
}

// Use the animated head pivot and a small forward offset for chibi proportions.
// Read the current world transforms after tracks and attachments. No previous-frame state.
export function applyPov(v,camera,actors,objects,elapsed=0){
 const head=actors.get(v.actor).joints.head;
 const target=v.object?objects.children.find(o=>o.name===v.object):actors.get(v.subject)?.joints.head;
 if(!target)throw Error('POV target missing');
 const eye=head.localToWorld(camera.position.clone().set(0,.035,.16));
 const aim=target.getWorldPosition(camera.position.clone());
 if(v.blocks?.length)protect(head.getWorldPosition(eye.clone()),eye,objects,v.blocks);
 if(v.glance){
  const {from,delay,duration}=v.glance;
  const ray=eye.clone().set(...from).sub(eye);
  const dest=aim.clone().sub(eye);
  if(ray.length()<.12||dest.length()<.12)throw Error('Invalid gaze distance');
  const u=(v.smooth?smoother:ease)((elapsed-delay)/duration),distance=ray.length()*(1-u)+dest.length()*u;
  ray.normalize();dest.normalize();
  if(ray.dot(dest)<-.995)throw Error('Split opposite gaze into two shots');
  aim.copy(eye).addScaledVector(ray.lerp(dest,u).normalize(),distance);
 }
 if(eye.distanceTo(aim)<.12)throw Error('POV target too close');
 camera.position.copy(eye);camera.up.set(0,1,0);camera.lookAt(aim);
 camera.fov=v.fov??55;camera.updateProjectionMatrix();
 return aim.toArray();
}
export function paintPov(head,draw){
 if(!head)return draw();
 const visible=head.visible;
 try{head.visible=false;return draw()}finally{head.visible=visible}
}

// Segment against a padded world AABB. Return the first hit in [0,1].
export function entry(a,b,lo,hi,pad=.12){
 let start=0,end=1;
 for(const k of ['x','y','z']){
  const d=b[k]-a[k],l=lo[k]-pad-a[k],h=hi[k]+pad-a[k];
  if(Math.abs(d)<1e-8){if(l>0||h<0)return 1;continue}
  start=Math.max(start,Math.min(l/d,h/d));
  end=Math.min(end,Math.max(l/d,h/d));
  if(start>end)return 1;
 }
 return start;
}
function protect(anchor,eye,objects,blocks,heads=[]){
 let fraction=1;
 for(const name of blocks??[]){
  const node=objects.children.find(o=>o.name===name);
  if(!node)throw Error('Missing camera blocker '+name);
  node.updateWorldMatrix(true,true);
  node.traverseVisible(o=>{
   if(!o.geometry)return;
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
   const box=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
   fraction=Math.min(fraction,entry(anchor,eye,box.min,box.max));
  });
 }
 for(const head of heads){
  const h=head.getWorldPosition(eye.clone());
  fraction=Math.min(fraction,entry(anchor,eye,h.clone().addScalar(-.51),h.clone().addScalar(.51)));
 }
 if(fraction<1){
  if(fraction*anchor.distanceTo(eye)<.25)throw Error('Camera blocked at subject. Adjust the set or shot.');
  eye.lerp(anchor,1-fraction);
 }
}
function ease(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
export function applyRig(r,camera,actors,objects,elapsed){
 const actor=actors.get(r.actor),base=actor.root.getWorldPosition(camera.position.clone());
 const anchor=base.clone();anchor.y+=r.aim??1.5;
 const eye=base.clone().set(...r.eye);
 const aim=anchor.clone();
 if(r.mode==='shoulder'){
  aim.copy(actors.get(r.subject).joints.head.getWorldPosition(base.clone()));
  const forward=aim.clone().sub(base);forward.y=0;
  if(forward.length()<.3)throw Error('Shoulder actors too close');
  forward.normalize();
  const side=forward.clone().set(-forward.z,0,forward.x);
  eye.copy(base).addScaledVector(forward,-r.eye[2]).addScaledVector(side,r.eye[0]);
  eye.y+=r.eye[1];
 }else if(r.mode==='follow'){
  // Local +Z is forward. Use root heading only, never pelvis sway or head bob.
  const a=r.arrive;
  const arrival=a?smoother((elapsed-a.at)/a.duration):0;
  const arc=(a?.angle??0)*Math.PI/180*arrival;
  // Reveal the route over one shoulder, returning to eye level for the reaction.
  const rise=(r.trailRise??0)*(1-arrival);
  const yaw=actor.root.rotation.y+arc,c=Math.cos(yaw),s=Math.sin(yaw);
  const [offset,height,back]=r.eye;
  const side=offset+Math.sign(offset||1)*rise*1.12;
  aim.y+=rise*.115;
  aim.x+=s*rise*.52;
  aim.z+=c*rise*.52;
  eye.set(side*c-back*s,height+rise,-side*s-back*c).add(base);
 }else if(r.mode==='track')eye.add(base);
 if(r.waitAt)aim.lerp(base.clone().set(...r.waitAt),1-(r.smooth?smoother:ease)((elapsed-r.wait)/r.blend));
 const heads=[];
 for(const [id,a] of actors)if(id!==r.actor&&id!==r.subject&&a.root.visible)heads.push(a.joints.head);
 protect(anchor,eye,objects,r.blocks,heads);
 if(eye.distanceTo(anchor)<.72)throw Error('Camera too close to actor');
 camera.position.copy(eye);camera.up.set(0,1,0);camera.lookAt(aim);
 camera.fov=r.fov??45;
 // Horizontal composition as a fraction of the frame width.
 camera.rotateY(Math.atan(2*(r.frameX??0)*camera.aspect*Math.tan(camera.fov*Math.PI/360)));
 camera.updateProjectionMatrix();
 return aim.toArray();
}

// Duration is centered on a cut. Never depend on the last displayed frame.
export function smoother(x){
 x=Math.max(0,Math.min(1,x));
 return x*x*x*(10+x*(-15+6*x));
}
export function cameraJoin(shots,shot,t){
 const i=shots.indexOf(shot);
 for(const j of [i,i+1]){
  const b=shots[j],a=shots[j-1],d=b?.cameraBlend;
  if(d&&Math.abs(t-b.start)<d/2)
   return {a,b,u:smoother(.5+(t-b.start)/d),mix:!!(a.pov||b.pov)};
 }
}
export function bridgeRig({a,b,u},camera,actors,objects,t){
 const A=a.rig,B=b.rig;
 const start=actors.get(A.actor).root.getWorldPosition(camera.position.clone());
 const sample=(shot)=>{
  const target=applyRig(shot.rig,camera,actors,objects,t-shot.start);
  const eye=camera.position.clone().sub(start);
  return {target:eye.clone().set(...target),yaw:Math.atan2(eye.x,eye.z),
   radius:Math.hypot(eye.x,eye.z),height:eye.y,fov:camera.fov};
 };
 const x=sample(a),y=sample(b);
 const lerp=(from,to)=>from+(to-from)*u;
 const delta=y.yaw-x.yaw;
 const angle=x.yaw+Math.atan2(Math.sin(delta),Math.cos(delta))*u;
 const radius=lerp(x.radius,y.radius);
 const eye=start.clone().add(start.clone().set(radius*Math.sin(angle),lerp(x.height,y.height),radius*Math.cos(angle)));
 const anchor=start.clone();anchor.y+=lerp(A.aim??1.5,B.aim??1.5);
 const heads=[];
 for(const [id,actor] of actors)if(id!==A.actor&&id!==A.subject&&id!==B.subject&&actor.root.visible)heads.push(actor.joints.head);
 protect(anchor,eye,objects,new Set([...(A.blocks??[]),...(B.blocks??[])]),heads);
 if(eye.distanceTo(anchor)<.72)throw Error('Unsafe camera blend');
 // Finish moving behind the shoulder before passing focus to the speaker.
 const reveal=B.mode==="shoulder"&&A.mode!=="shoulder";
 const reverse=A.mode==="shoulder"&&B.mode!=="shoulder";
 const gaze=reveal?u**4:reverse?1-(1-u)**4:u;
 const aim=x.target.lerp(y.target,gaze);
 camera.position.copy(eye);camera.up.set(0,1,0);camera.lookAt(aim);
 camera.fov=lerp(x.fov,y.fov);
 if(reveal||reverse)camera.fov+=Math.min(16,90-camera.fov)*16*u*u*(1-u)*(1-u);
 camera.rotateY(Math.atan(2*lerp(A.frameX??0,B.frameX??0)*camera.aspect*Math.tan(camera.fov*Math.PI/360)));
 camera.updateProjectionMatrix();
 return aim.toArray();
}

// Integrate speed in closed form. The plateau can freeze completely.
// Recover the lost time on either side, with unit speed at shot boundaries.
export function worldTime(shot,screen){
 const m=shot.slowMotion;
 if(!m||screen<=shot.start||screen>=shot.end)return screen;
 const {at,duration,rate,ramp}=m;
 const x=screen-shot.start,span=shot.end-shot.start,after=span-at-duration;
 const lost=(1-rate)*(duration-ramp),extra=lost/(span-duration);
 if(x<=at)return screen+at*extra*ease(x/at);
 if(x>=at+duration)return screen-after*extra*ease((span-x)/after);
 const u=x-at;
 if(u>=ramp&&u<=duration-ramp)
  return shot.start+at*(1+extra)+ramp*(1-rate)*.5+rate*u;
 // Integral of smoothstep over a ramp of length ramp.
 const area=y=>ramp*y*y*y*(1-.5*y);
 const slow=u<ramp?area(u/ramp):duration-ramp-area((duration-u)/ramp);
 return screen+at*extra-(1-rate)*slow;
}
