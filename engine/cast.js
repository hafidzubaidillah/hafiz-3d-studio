// Data-only cast and attachment schema, with deterministic per-frame evaluation.
const id = v => typeof v==='string' && /^[a-z][a-z0-9_]{0,31}$/.test(v);
const color = v => typeof v==='string' && /^#[0-9a-f]{6}$/i.test(v);
const vec = v => Array.isArray(v) && v.length===3 && v.every(x=>Number.isFinite(x)&&Math.abs(x)<=1000);
const motions = ['idle','walk','talk','wave'];
const joints = ['root','head','leftArm','rightArm','leftLeg','rightLeg','mouth','leftElbow','rightElbow','leftKnee','rightKnee','leftHand','rightHand'];
const record = v => !!v && typeof v==='object' && !Array.isArray(v);
export function validateCast(project) {
  const cast=project.cast??[], ids=new Set(['hafiz']);
  if(!Array.isArray(cast)||cast.length>30)throw Error('Cast limit: 30 supporting characters');
  for(const c of cast){
    if(!record(c)||!id(c.id)||ids.has(c.id)||(c.shirt!==undefined&&!color(c.shirt))||(c.hair!==undefined&&!color(c.hair)))throw Error('Invalid cast character');
    ids.add(c.id);
  }
  for(const shot of project.shots){
    if(shot.cast===undefined)continue;
    if(!record(shot.cast))throw Error('Invalid shot cast');
    for(const [name,c] of Object.entries(shot.cast)){
      if(name==='hafiz'||!ids.has(name)||!record(c)||!vec(c.position)||
         (c.yaw!==undefined&&!Number.isFinite(c.yaw))||(c.motion!==undefined&&!motions.includes(c.motion))||
         (c.expression!==undefined&&!['neutral','surprised'].includes(c.expression))||
         (c.visible!==undefined&&typeof c.visible!=='boolean'))throw Error('Invalid shot cast: '+name);
    }
  }
  const props=project.attachments??[], objectIds=new Set((project.objects??[]).map(o=>o.id).filter(Boolean)), byObject=new Map();
  if(!Array.isArray(props)||props.length>200)throw Error('Invalid attachments');
  const anchor=a=>record(a)&&ids.has(a.actor)&&joints.includes(a.joint)&&vec(a.offset??[0,0,0]);
  for(const a of props){
    if(!record(a)||!objectIds.has(a.object)||!Number.isFinite(a.start)||!Number.isFinite(a.end)||a.start<0||a.end<=a.start||a.end>project.duration||!anchor(a)||(a.to!==undefined&&!anchor(a.to)))throw Error('Invalid attachment');
    if(a.carry!==undefined)validateCarry(project,a,props);
    if(!byObject.has(a.object))byObject.set(a.object,[]);
    byObject.get(a.object).push(a);
  }
  for(const items of byObject.values()){
    items.sort((a,b)=>a.start-b.start);
    for(let i=1;i<items.length;i++)if(items[i].start<items[i-1].end)throw Error('Overlapping attachment windows');
  }
  return project;
}
export function attachmentAt(a,t,duration){
  if(t<a.start||(t>=a.end&&!(t===duration&&a.end===duration)))return null;
  const q=Math.max(0,Math.min(1,(t-a.start)/(a.end-a.start)));
  return {from:{actor:a.actor,joint:a.joint,offset:a.offset??[0,0,0]},to:a.to?{...a.to,offset:a.to.offset??[0,0,0]}:null,weight:q*q*(3-2*q)};
}
export function compileAttachments(items=[],objects,actors,duration){
  const nodes=new Map(objects.children.filter(n=>n.name).map(n=>[n.name,n]));
  const resolve=a=>{const actor=actors.get(a.actor),joint=actor?.joints[a.joint];if(!joint)throw Error('Missing attachment joint');return joint};
  const compiled=items.map(a=>{
    const node=nodes.get(a.object);
    if(!node)throw Error('Attached object must be top-level: '+a.object);
    return {a,node,from:resolve(a),to:a.to?resolve(a.to):null};
  });
  if(items.some(a=>a.carry))compiled.sort((x,y)=>x.a.start-y.a.start);
  const rotations=new Map(compiled.filter(({a})=>a.carry?.space==='torso').map(({node})=>[node,node.quaternion.clone()]));
  const base=new Map(compiled.map(({node})=>[node,node.position.clone()]));
  return {
    reset(){for(const [n,q] of rotations)n.quaternion.copy(q);for(const [node,pos] of base)node.position.copy(pos)},
    apply(t){
      let count=0;
      for(const {a,node,from,to} of compiled){
        if(a.carry?.space==='torso'){
          if(movingCarry(a,node,actors.get(a.actor).joints,t,duration))count++;
          continue;
        }
        if(a.carry){if(carryPose(a,node,from,t))count++;continue}
        const v=attachmentAt(a,t,duration);if(!v)continue;
        const world=from.localToWorld(node.position.clone().set(...v.from.offset));
        if(to)world.lerp(to.localToWorld(node.position.clone().set(...v.to.offset)),v.weight);
        node.position.copy(node.parent.worldToLocal(world));count++;
      }
      return count;
    }
  };
}
export function poseSupporting(cast,shot,t,audioLevel){
  for(const [id,entry] of cast){
    entry.reset();
    const c=shot.cast?.[id];
    entry.actor.root.visible=!!c&&c.visible!==false;
    if(!c)continue;
    entry.actor.root.position.set(...c.position);
    entry.actor.root.rotation.set(0,c.yaw??0,0);
    entry.actor.pose(t,c.motion??'idle',c.expression??'neutral',audioLevel);
    // Actor pose supplies walk bob; preserve authored height.
    entry.actor.root.position.y+=c.position[1];
  }
}

// A carry owns one arm during approach, transport and release. Object keys
// are scene positions relative to the attachment clock, never frame history.
function validateCarry(project,a,items){
 const c=a.carry,keys=c?.keys,span=a.end-a.start;
 if(!record(c)||!['leftHand','rightHand'].includes(a.joint)||a.to!==undefined||a.offset!==undefined||
    (c.clearance!==undefined&&(!Number.isFinite(c.clearance)||c.clearance<0||c.clearance>.35))||
    !Number.isFinite(c.pick)||c.pick<0||!vec(c.grip)||!Array.isArray(keys)||keys.length<2||keys.length>64)
   throw Error('Invalid carry keys or grip');
 const moving=c.space==='torso';
 if(c.space!==undefined&&!moving||!moving&&(c.pick===0||c.secondGrip!==undefined||c.wrist!==undefined||c.secondWrist!==undefined)||
    c.secondWrist!==undefined&&!c.secondGrip||
    [c.secondGrip,c.wrist,c.secondWrist].some(v=>v!==undefined&&!vec(v)))throw Error('Invalid carry space or wrist');
 for(const [i,k] of keys.entries()){
  if(!record(k)||!Number.isFinite(k.time)||!vec(k.position)||
     (i?k.time<=keys[i-1].time:c.pick===0?k.time!==0:k.time<=c.pick)||
     (moving?k.time>span+1e-7:k.time>=span)||
     k.rotation!==undefined&&(!moving||!vec(k.rotation))||
     k.space!==undefined&&(!moving||k.space!=='world'))throw Error('Invalid carry key');
 }
 if(moving&&keys.at(-1).space!=='world'&&(Math.abs(keys.at(-1).time-span)>1e-7||a.end!==project.duration))
  throw Error('End carry at a world position or hold through the last key');
 if(project.tracks?.some(t=>t.target===a.object&&(t.property==='position'||moving&&t.property==='rotation')))throw Error('Carry conflicts with prop track');
 for(const b of items){
  if(a===b||!b)continue;
  if(a.object===b.object&&!b.carry)throw Error('Mixed attachment and carry');
  if(a.start<b.end&&b.start<a.end&&[b,b.to].some(x=>x?.actor===a.actor&&(x.joint===a.joint||c.secondGrip&&['leftHand','rightHand'].includes(x.joint))))
   throw Error('Overlapping hand use');
 }
}
const smoothCarry=x=>x*x*(3-2*x);
function carryPose(a,node,hand,t){
 const {grip,pick,keys}=a.carry,clock=t-a.start,last=keys.at(-1);
 if(clock<0)return false;
 const pos=node.position,from=pos.clone();
 if(clock>=last.time)pos.set(...last.position);
 else if(clock>pick)for(let i=0;i<keys.length;i++){
  const b=keys[i],prev=keys[i-1],start=prev?.time??pick;
  if(clock<=b.time){
   if(prev)pos.set(...prev.position);
   pos.lerp(from.set(...b.position),smoothCarry((clock-start)/(b.time-start)));
   break;
  }
 }
 if(t>=a.end)return false;
 const phase=Math.min(1,clock/pick,(a.end-t)/(a.end-a.start-last.time));
 const goal=node.parent.localToWorld(pos.clone().add(from.set(...grip)));
 solveGrip(a,hand,goal,phase,t);
 return true;
}
function solveGrip(a,hand,goal,phase,t,orientation=null){
 const w=smoothCarry(phase);
 // Wrist target is an offset in scene axes. Solve in the shoulder parent's
 // frame, accounting for cast height, body lean and authored root yaw.
 const elbow=hand.parent,arm=elbow.parent;
 const v=arm.parent.worldToLocal(goal).sub(arm.position);
 // For a tabletop grip, fold the elbow at the side first. Then pass
 // above the prop and descend vertically. Reverse this path at release.
 const clearance=a.carry.clearance??0;
 let blend=w;
 if(clearance&&phase<1){
  const s=smoothCarry(Math.min(1,phase/.42));
  blend=s;
  const u=smoothCarry(Math.max(0,Math.min(1,(phase-.42)/.39)));
  const h=clearance*(1-smoothCarry(Math.max(0,(phase-.81)/.19)));
  v.lerp(v.clone().set(a.joint==='rightHand'?.104:-.104,-.21,.13),1-u);
  v.y+=h*u;
 }
 const L=elbow.position.length(),R=hand.position.length(),d=v.length();
 if(d>L+R+1e-5||d<Math.abs(L-R)+1e-6)throw Error('Carry out of reach: '+a.object+' at '+t.toFixed(3)+'s');
 const angle=n=>Math.acos(Math.max(-1,Math.min(1,n)));
 const pitch=-Math.atan2(Math.hypot(v.x,v.z),-v.y)+angle((L*L+d*d-R*R)/(2*L*d));
 const yaw=Math.atan2(v.x,v.z);
 const bend=-angle((d*d-L*L-R*R)/(2*L*R));
 const set=(bone,x,y)=>{
  const rot=bone.rotation.clone().set(x,y,0,'YXZ');
  bone.quaternion.slerp(bone.quaternion.clone().setFromEuler(rot),blend);
 };
 set(arm,pitch,yaw);set(elbow,bend,0);
 // Counter-rotate the wrist to keep the palm on top of the item.
 const wrist=elbow.getWorldQuaternion(hand.quaternion.clone()).invert();
 if(orientation)wrist.multiply(orientation);
 hand.quaternion.slerp(wrist,blend);
 return true;
}

// Sample both endpoints against the current torso, so a turn never interpolates
// through the inside of the path. Only world keys remain fixed during travel.
function movingCarry(a,node,j,t,duration){
 const c=a.carry,u=t-a.start,last=c.keys.at(-1),span=a.end-a.start;
 if(u<0)return false;
 const held=Math.abs(last.time-span)<=1e-7;
 if(t>=a.end&&!(held&&t===duration&&t===a.end)){
  if(last.space==='world'){
   node.position.set(...last.position);
   node.rotation.set(...(last.rotation??[0,0,0]));
  }
  return false;
 }
 const basis=j.spine;
 const local=k=>{
  const pos=node.position.clone().set(...k.position);
  const rot=node.quaternion.clone().setFromEuler(node.rotation.clone().set(...(k.rotation??[0,0,0])));
  if(k.space!=='world'){
   node.parent.worldToLocal(basis.localToWorld(pos));
   rot.premultiply(basis.getWorldQuaternion(rot.clone())).premultiply(node.parent.getWorldQuaternion(rot.clone()).invert());
  }
  return {pos,rot};
 };
 if(u>=c.pick){
  const i=c.keys.findIndex(k=>k.time>=u);
  if(i<0||i===0&&c.pick===0){
   const key=local(i<0?last:c.keys[0]);
   node.position.copy(key.pos);node.quaternion.copy(key.rot);
  }else{
   const next=c.keys[i],prev=c.keys[i-1],start=prev?.time??c.pick;
   const w=smoothCarry((u-start)/(next.time-start)),b=local(next);
   if(prev){
    const v=local(prev);node.position.copy(v.pos);node.quaternion.copy(v.rot);
   }
   node.position.lerp(b.pos,w);node.quaternion.slerp(b.rot,w);
  }
 }
 const phase=Math.min(1,c.pick?u/c.pick:1,held?1:(a.end-t)/(span-last.time));
 function solve(joint,grip,angles){
  const goal=node.localToWorld(node.position.clone().set(...grip));
  const q=node.getWorldQuaternion(node.quaternion.clone());
  if(angles)q.multiply(q.clone().setFromEuler(node.rotation.clone().set(...angles)));
  solveGrip({...a,joint},j[joint],goal,phase,t,q);
 }
 solve(a.joint,c.grip,c.wrist);
 if(c.secondGrip)solve(a.joint==='rightHand'?'leftHand':'rightHand',c.secondGrip,c.secondWrist);
 return true;
}
