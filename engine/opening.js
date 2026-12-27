// Absolute project time. Camera target stays on the root, independent of waving arms.
export function validateDirection(p){
 const ids=new Set(['hafiz',...(p.cast??[]).map(a=>a.id)]);
 for(const s of p.shots){
  const v=s.pov;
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
   o.radius<.5||o.radius>100||Math.abs(o.height)>100||Math.abs(o.aim)>100||
   Math.abs(o.from)>3600||Math.abs(o.to)>3600||s.cinematic?.camera))
   throw Error('Invalid orbit or conflicting camera keys');
  if(s.opening!==undefined&&(!Array.isArray(s.opening)||s.opening.length!==2||
    s.opening.some(line=>typeof line!=='string'||!line.trim()||line.length>32)))
   throw Error('Opening needs two short lines');
 }
}
export function orbitAt(s,t,[x,y,z]){
 const o=s.orbit,u=Math.max(0,Math.min(1,(t-s.start)/(s.end-s.start)));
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
export function applyPov(v,camera,actors,objects){
 const head=actors.get(v.actor).joints.head;
 const target=v.object?objects.children.find(o=>o.name===v.object):actors.get(v.subject)?.joints.head;
 if(!target)throw Error('POV target missing');
 const eye=head.localToWorld(camera.position.clone().set(0,.035,.16));
 const aim=target.getWorldPosition(camera.position.clone());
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
