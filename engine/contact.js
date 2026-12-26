// Optional, project-load-only planning for static top-level boxes.
// Match the polyline used by locomotion.curvePath, including all 128 spans.
function crosses(a,b,hx,hz){
 let enter=0,exit=1;
 for(const [i,h] of [[0,hx],[1,hz]]){
  const d=b[i]-a[i];
  if(Math.abs(d)<1e-10){if(Math.abs(a[i])>h)return false;continue}
  const t0=(-h-a[i])/d,t1=(h-a[i])/d;
  enter=Math.max(enter,Math.min(t0,t1));exit=Math.min(exit,Math.max(t0,t1));
  if(enter>exit)return false;
 }
 return true;
}
function inspect(clip,curve,boxes,scale,points){
 const a=clip.position,b=clip.to??a;
 const spans=points?points.length-1:curve?128:1;
 let prev=points?[points[0].x,a[1],points[0].z]:a,length=0;
 for(let i=1;i<=spans;i++){
  const t=i/spans,q=1-t;
  const p=points?[points[i].x,a[1],points[i].z]:curve?a.map((v,k)=>q*q*v+2*t*q*curve[k]+t*t*b[k]):b;
  length+=Math.hypot(p[0]-prev[0],p[2]-prev[2]);
  for(const box of boxes){
   const [x,y,z]=box.position??[0,0,0], [sx,sy,sz]=box.size;
   if(y+sy/2<=a[1]+.01||y-sy/2>=a[1]+3.12*scale)continue;
   const pad=(y+sy/2>=a[1]+1.45*scale?.98:.76)*scale;
   const angle=box.rotation?.[1]??0,c=Math.cos(angle),s=Math.sin(angle);
   const local=v=>[(v[0]-x)*c-(v[2]-z)*s,(v[0]-x)*s+(v[2]-z)*c];
   if(crosses(local(prev),local(p),sx/2+pad,sz/2+pad))return {hit:box.id};
  }
  prev=p;
 }
 return {length};
}
export function planContacts(p,scaleFor=()=>1){
 const report=[];
 const moving=new Set([...(p.attachments??[]).map(a=>a.object),...(p.tracks??[]).map(t=>t.target)]);
 const boxes=(p.objects??[]).filter(o=>o.collider==='solid');
 for(const box of boxes){
  if(!box.id||box.type!=='box'||moving.has(box.id)||!Array.isArray(box.size)||box.size.length!==3||
   !box.size.every(v=>Number.isFinite(v)&&v>0)||box.rotation?.[0]||box.rotation?.[2])
   throw Error('Solid collider requires a named static upright box: '+box.id);
 }
 for(const c of p.performance??[]){
  if(c.contact===undefined)continue;
  if(!['check','avoid'].includes(c.contact)||((c.to||c.contact==='avoid')&&c.locomotion!=='grounded'))
   throw Error('Use contact check for stationary clips or check/avoid for grounded clips');
  if(moving.has(c.actor+'.root'))throw Error('Contact conflicts with authored root track: '+c.actor);
  const locations=new Set(p.shots.filter(s=>s.start<c.end&&s.end>c.start).map(s=>s.location));
  if(locations.size!==1)throw Error('Contact clip must stay in one location');
  const loc=p.storyLocations?.find(l=>locations.has(l.id));
  const active=loc?boxes.filter(o=>loc.objects.includes(o.id)):boxes;
  const scale=scaleFor(c.actor),result=inspect(c,c.curve,active,scale);
  if(!result.hit)continue;
  const label=c.actor+' @ '+c.start+'s / '+result.hit;
  if(c.contact==='check'){report.push('Kontak: '+label);continue}
  const [x,y,z]=c.position,dx=c.to[0]-x,dz=c.to[2]-z,len=Math.hypot(dx,dz);
  let found=false;
  // Search both sides with a bounded offset. Preserve endpoints and duration.
  for(let step=1;step<=32&&!found;step++)for(const sign of [1,-1]){
   const offset=step*.35*sign;
   const curve=[x+dx*.5+dz/len*offset,y,z+dz*.5-dx/len*offset];
   const test=inspect(c,curve,active,scale);
   if(test.hit||test.length>6*(c.end-c.start))continue;
   c.curve=curve;found=true;report.push('Menghindar: '+label);break;
  }
  if(!found)throw Error('Jalur terhalang: '+label+'. Geser posisi awal/akhir atau tambah durasi.');
 }
 return report;
}

// Check the actual rounded path against solids before committing a corner.
export function roundedPathClear(p,c,curve,scale=1){
 const loc=p.storyLocations?.find(l=>p.shots.some(s=>s.start<c.end&&s.end>c.start&&s.location===l.id));
 const boxes=(p.objects??[]).filter(o=>o.collider==='solid'&&(!loc||loc.objects.includes(o.id)));
 return !inspect(c,null,boxes,scale,curve.points).hit;
}
