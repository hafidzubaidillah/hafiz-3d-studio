import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import '../tools/dom-stub.mjs';
import {planMotion,stridePose} from '../engine/locomotion.js';
import {roundedPathClear} from '../engine/contact.js';
import {snapshotPose} from '../engine/animation-engine.js';
import {registry} from '../engine/registry.js';
register('./three-cdn-loader.mjs',import.meta.url);
const {hafizChibi}=await import('../engine/hafiz-chibi.js');
function make(points,action='walk'){
 return {universe:'hafiz-v1',motionRig:'articulated',motionTransitions:'continuous',performance:points.slice(1).map((to,i)=>({actor:'hafiz',position:points[i],to,start:i*2,end:(i+1)*2,action,locomotion:'grounded',gait:'natural'}))};
}
test('Continuous 45, 90, 135 turns and S chain at walking and running speeds',()=>{
 let minSpeed=Infinity,slip=0;
 for(const action of ['walk','run'])for(const points of [[[0,0,-3],[0,0,0],[3,0,3]],[[0,0,-3],[0,0,0],[3,0,0]],[[0,0,-3],[0,0,0],[3,0,-3]],[[0,0,-3],[0,0,0],[3,0,0],[3,0,3]]]){
  const p=make(points,action),rows=[...planMotion(p).values()];
  assert.equal(rows[0].steps.length,rows.length);
  for(const style of registry){
   const a=hafizChibi('default',style),reset=snapshotPose(a);
   let prev,prevFeet;
   for(let i=0;i<=240*rows.length;i++){
    const t=i/120,r=rows[Math.min(rows.length-1,Math.floor(t/2))];reset();
    const feet=stridePose(a,r,t);a.root.updateMatrixWorld(true);
    const pos=a.root.position.clone(),ankles=['left','right'].map(s=>a.joints[s+'Foot'].getWorldPosition(a.root.position.clone()));
    if(prev&&t>.5&&t<rows.length*2-.5&&Math.abs(t/2-Math.round(t/2))<.1)minSpeed=Math.min(minSpeed,pos.distanceTo(prev)*120);
    if(prevFeet)for(let k=0;k<2;k++)if(feet[k].planted&&prevFeet[k])slip=Math.max(slip,ankles[k].distanceTo(prevFeet[k]));
    prevFeet=ankles.map((v,k)=>feet[k].planted?v:null);prev=pos;
   }
  }
 }
 console.log({minSpeed,slip});assert.ok(minSpeed>.25&&slip<1e-6);
});
test('Rounded corner preserves endpoints and time; unsafe round uses old pivot',()=>{
 const p=make([[0,0,-3],[0,0,0],[3,0,0]]);
 let [a,b]=planMotion(p).values();
 assert.equal(a.c.end,2);assert.equal(b.c.start,2);
 assert.equal(a.curve.points[0].z,-3);assert.equal(b.curve.points.at(-1).x,3);
 p.objects=[{id:'block',type:'box',collider:'solid',position:[.9,.5,-.9],size:[.2,1,.2]}];
 [a,b]=planMotion(p,{pathClear:(c,path)=>roundedPathClear(p,c,path)}).values();
 assert.ok(a.exitTurn&&b.entryTurn);
});
