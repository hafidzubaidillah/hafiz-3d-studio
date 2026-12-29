import {checkFabric,createFabric,createPanel} from './fabric.js?v=5.3.73';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const vector=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=1000);
const zero=[0,0,0];
// Freeze the garment's rest shape only when a detached representation is needed.
// Materials and geometry stay owned by the character. The pivot is bottom center.
function detached(actor,parts){
 actor.root.updateMatrixWorld(true);
 const pivot=new T.Group(),bounds=new T.Box3();
 for(const part of parts)part.traverse(o=>{
  if(!o.isMesh)return;
  const m=new T.Mesh(o.geometry,o.material);
  m.matrixAutoUpdate=false;
  m.matrix.copy(o.matrixWorld);
  m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;
  pivot.add(m);
  if(o.name!=='toon-outline')bounds.expandByObject(m);
 });
 const center=bounds.getCenter(new T.Vector3());
 center.y=bounds.min.y;
 for(const m of pivot.children)m.matrix.premultiply(new T.Matrix4().makeTranslation(-center.x,-center.y,-center.z));
 pivot.visible=false;
 return pivot;
}
export function compileWearables(rows=[],actors,duration,attachments=[],panels=[]){
 if(!Array.isArray(rows)||rows.length>300)throw Error('Invalid wearables');
 const root=new T.Group(),slots=new Map();
 const expanded=rows.flatMap(r=>{
  if(r?.slot!=='all')return [r];
  const actor=actors.get(r.actor);
  if(!actor||r.at!=='stored')throw Error('Use stored for all wearable slots');
  return [...actor.wearables.keys()].map(slot=>({...r,slot}));
 });
 const fabrics=new Map(),actions=[];
 for(const r of expanded){
  const actor=actors.get(r?.actor),slot=actor?.wearables.get(r?.slot);
  if(!slot||!Number.isFinite(r.start)||!Number.isFinite(r.end)||r.start<0||r.end<=r.start||r.end>duration+1e-7||
    !['stored','world','cloth','leftHand','rightHand'].includes(r.at)||
    !vector(r.position===undefined&&r.at!=='world'?zero:r.position)||
    ['to','rotation','rotationEnd'].some(k=>r[k]!==undefined&&!vector(r[k]))||
    (r.at==='stored'&&['position','rotation','to','rotationEnd'].some(k=>k in r)))throw Error('Invalid wearable slot, time or placement');
  if(r.at==='cloth'){
   checkFabric(r);
   actions.push(r);
  }else if(['fabric','release','barriers'].some(k=>k in r))throw Error('Fabric settings need cloth');
  if(!slots.has(slot))slots.set(slot,{actor,slot,name:r.slot,events:[]});
  const state=slots.get(slot);
  if(state.events.some(x=>r.start<x.end&&x.start<r.end))throw Error('Overlapping wearable intervals');
  state.events.push(r);
 }
 if(!Array.isArray(panels)||panels.length>15||[...actions,...panels].reduce((sum,r)=>sum+(r?.end-r?.start),0)>36+1e-7)throw Error('Cloth time budget exceeded');
 for(const r of actions){
  const overlaps=x=>x!==r&&x.actor===r.actor&&r.start<x.end&&x.start<r.end;
  if(expanded.some(x=>overlaps(x)&&(x.at==='cloth'||x.at.endsWith('Hand')||
      r.slot==='hijab'&&x.slot==='brooch'))||attachments.some(overlaps))
   throw Error('Conflicting cloth or hand intervals');
 }
 const sheets=panels.map(e=>createPanel(e,duration));
 for(const sheet of sheets)root.add(sheet.root);
 for(const s of slots.values()){
  for(const e of s.events)if(e.at==='cloth'){
   const parts=s.slot.parts.concat(s.name==='hijab'?s.actor.wearables.get('brooch').parts:[]);
   const cloth=createFabric(s.actor,parts,e);
   fabrics.set(e,cloth);root.add(cloth.root);
  }
  if(s.events.every(e=>e.at==='stored'||e.at==='cloth'))continue;
  s.proxy=detached(s.actor,s.slot.parts);
  if(s.name==='hijab'){
   s.pin=detached(s.actor,s.actor.wearables.get('brooch').parts.concat(s.slot.parts));
   root.add(s.pin);
  }
  root.add(s.proxy);
 }
 const v=new T.Vector3(),q=new T.Quaternion(),rot=new T.Euler();
 const active=(s,t)=>s?.events.find(e=>e.start<=t&&t<e.end);
 function removed(e,t){
  if(!e)return false;
  return e.at!=='cloth'||(t-e.start>.4&&(e.release!==undefined||e.end-t>.4));
 }
 function apply(t){
  for(const sheet of sheets)sheet.draw(t);
  for(const cloth of fabrics.values())cloth.root.visible=false;
  for(const state of slots.values()){
   if(state.name==='top'){
    for(const key of ['tie','bowTie','apron']){
     const child=state.actor.wearables.get(key);
     if(child&&!slots.has(child))for(const o of child.parts)o.visible=!removed(active(state,t),t);
    }
   }
   const {actor,slot,name,proxy,pin}=state,e=active(state,t);
   const cloth=fabrics.get(e);
   const reaching=cloth&&!removed(e,t);
   const parent=name==='brooch'?'hijab':['tie','bowTie','apron'].includes(name)?'top':null;
   const covered=parent&&removed(active(slots.get(actor.wearables.get(parent)),t),t);
   const exposed=!name.endsWith('Sock')||!!active(slots.get(actor.wearables.get(name.replace('Sock','Shoe'))),t);
   for(const o of slot.parts)o.visible=exposed&&(!e||!!reaching)&&!covered;
   for(const o of slot.base)o.visible=exposed&&!!e&&!reaching;
   if(proxy)proxy.visible=false;
   if(pin)pin.visible=false;
   if(name==='hijab'&&!slots.has(actor.wearables.get('brooch')))
    for(const o of actor.wearables.get('brooch').parts)o.visible=!e||!!reaching;
   if(cloth){cloth.draw(t);continue}
   if(!e||e.at==='stored')continue;
   const obj=pin&&!active(slots.get(actor.wearables.get('brooch')),t)?pin:proxy;
   const u=(t-e.start)/(e.end-e.start),f=u*u*(3-2*u);
   const a=e.rotation??zero,b=e.rotationEnd??a;
   obj.position.fromArray(e.position??zero);
   if(e.to)obj.position.lerp(v.fromArray(e.to),f);
   obj.quaternion.setFromEuler(rot.set(...a.map((n,i)=>n+(b[i]-n)*f)));
   obj.visible=true;
   if(e.at!=='world'){
    const hand=actor.joints[e.at];
    obj.visible=actor.root.visible;
    hand.localToWorld(obj.position);
    obj.quaternion.premultiply(hand.getWorldQuaternion(q));
   }
  }
 }
 return {root,apply,dispose(){root.removeFromParent();for(const cloth of [...fabrics.values(),...sheets])cloth.dispose()}};
}
