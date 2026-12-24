// Shot-local cinematic controls. All time values are seconds.
const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix = (a,b,q)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],q)):a+(b-a)*q;
const smooth = q=>q*q*(3-2*q);
const hex = s=>/^#[0-9a-f]{6}$/i.test(s??'');
const rgb = s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
const finite = (v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
const vector = v=>Array.isArray(v)&&v.length===3&&v.every(x=>finite(x,-1000,1000));
function keys(list,duration,valid,label){
  if(!Array.isArray(list)||!list.length||list.length>500)throw Error('Invalid '+label+' keyframes');
  let last=-1;
  for(const k of list){
    if(!k||!finite(k.time,0,duration+1e-7)||k.time<=last||!valid(k))throw Error('Invalid '+label+' keyframe');
    last=k.time;
  }
}
export function validateCinematics(project){
  for(const [i,shot] of project.shots.entries()){
    const c=shot.cinematic,d=shot.end-shot.start;
    if(c===undefined)continue;
    if(!c||typeof c!=='object'||Array.isArray(c))throw Error('Invalid cinematic shot '+(i+1));
    if(c.subjects!==undefined){
      const ids=c.subjects;
      if(!Array.isArray(ids)||ids.length<2||ids.length>8||ids.some(id=>typeof id!=='string'||!id.trim()||id==='object:')||new Set(ids).size!==ids.length)throw Error('Invalid cinematic subjects');
    }
    if(c.easing!==undefined&&!['linear','smooth'].includes(c.easing))throw Error('Invalid cinematic easing');
    if(c.camera!==undefined)keys(c.camera,d,k=>vector(k.eye)&&vector(k.target)&&
      Math.hypot(...k.eye.map((v,j)=>v-k.target[j]))>.01&&finite(k.fov,15,100),'camera');
    if(c.lighting!==undefined)keys(c.lighting,d,k=>finite(k.sun,0,10)&&finite(k.ambient,0,10)&&
      hex(k.background)&&hex(k.sunColor)&&vector(k.sunPosition)&&Math.hypot(...k.sunPosition)>.01,'lighting');
    const a=c.fadeIn??0,b=c.fadeOut??0;
    if(!finite(a,0,d)||!finite(b,0,d)||a+b>d+1e-8)throw Error('Invalid fade duration');
  }
  return project;
}
function sample(list,t,easing,interpolate){
  if(t<=list[0].time)return interpolate(list[0],list[0],0);
  if(t>=list.at(-1).time)return interpolate(list.at(-1),list.at(-1),0);
  let lo=0,hi=list.length-1;
  while(hi-lo>1){const m=(lo+hi)>>1;if(list[m].time<=t)lo=m;else hi=m;}
  const a=list[lo],b=list[hi],q=clamp((t-a.time)/(b.time-a.time));
  return interpolate(a,b,easing==='linear'?q:smooth(q));
}
export function cinematicAt(shot,t){
  const d=shot.end-shot.start,u=clamp(t-shot.start,0,d),c=shot.cinematic??{};
  let camera=null,lighting=null,fade=0;
  if(c.camera)camera=sample(c.camera,u,c.easing,(a,b,q)=>{
    const eye=mix(a.eye,b.eye,q),target=mix(a.target,b.target,q);
    // Opposite viewpoints can cross the target; avoid an undefined look direction.
    if(Math.hypot(...eye.map((v,i)=>v-target[i]))<.01)eye[2]+=.02;
    return {eye,target,fov:mix(a.fov,b.fov,q)};
  });
  if(c.lighting)lighting=sample(c.lighting,u,c.easing,(a,b,q)=>({
    sun:mix(a.sun,b.sun,q),ambient:mix(a.ambient,b.ambient,q),
    background:mix(rgb(a.background),rgb(b.background),q),
    sunColor:mix(rgb(a.sunColor),rgb(b.sunColor),q),sunPosition:mix(a.sunPosition,b.sunPosition,q)
  }));
  if(c.fadeIn>0)fade=Math.max(fade,1-clamp(u/c.fadeIn));
  if(c.fadeOut>0)fade=Math.max(fade,1-clamp((d-u)/c.fadeOut));
  return {camera,lighting,fade};
}
