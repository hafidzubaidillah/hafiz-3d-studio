import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import '../tools/dom-stub.mjs';
import {planContacts} from '../engine/contact.js';
import {planMotion,stridePose} from '../engine/locomotion.js';
import {snapshotPose} from '../engine/animation-engine.js';
import {readFileSync} from 'node:fs';
import {registry} from '../engine/registry.js';
register('./three-cdn-loader.mjs',import.meta.url);
const {hafizChibi}=await import('../engine/hafiz-chibi.js');
const project=()=>JSON.parse(readFileSync(new URL('../diagnostics/contact-543/project.json',import.meta.url)));
test('Sweep, reroute, preserve timestamps, detect blocked endpoints',()=>{
 const p=project(),c=p.performance[1];
 assert.equal(planContacts(p).length,1);assert.ok(c.curve);
 assert.deepEqual(planContacts(p),[]);
 assert.deepEqual([c.start,c.end,c.to],[2,5,[-3.8,0,0]]);
 c.to=[0,0,0];assert.throws(()=>planContacts(p),/terhalang/);
});
test('Check-only detects idle intersections and respects location boundaries',()=>{
 const p=project();
 p.performance=[{actor:'hafiz',position:[0,0,0],action:'idle',start:0,end:1,contact:'check'}];
 const before=JSON.stringify(p);assert.equal(planContacts(p).length,1);assert.equal(before,JSON.stringify(p));
 p.shots[0].location='yard';p.storyLocations=[{id:'yard',objects:[]}];
 assert.deepEqual(planContacts(p),[]);
});
test('Thin rotated obstacles, overhead clearance and dynamic collider guard',()=>{
 const p=project(),box=p.objects.find(o=>o.collider);
 box.size=[.01,1,.04];box.rotation=[0,.7,0];p.performance[1].contact='check';
 assert.equal(planContacts(p).length,1);
 box.position[1]=5;assert.deepEqual(planContacts(p),[]);
 p.tracks=[{target:box.id}];assert.throws(()=>planContacts(p),/static/);
});
test('Natural gait on 12 rigs keeps planted feet fixed and clears the barrier',()=>{
 let maxSlip=0,minY=Infinity,flightFrames=0;
 for(const style of registry){
  const a=hafizChibi('default',style),reset=snapshotPose(a),p=project();
  planContacts(p,()=>style.height);const plan=planMotion(p);
  for(const c of p.performance){
   let prev=[];
   for(let i=0;i<=300;i++){
    const t=c.start+(c.end-c.start)*i/300;reset();
    const feet=stridePose(a,plan.get(c),t);a.root.updateMatrixWorld(true);
    const v=a.root.position;
    assert.ok(Math.abs(v.x)>.8+.75*style.height||Math.abs(v.z)>.325+.75*style.height);
    if(feet.every(f=>!f.planted)){assert.equal(c.action,'run');flightFrames++}
    for(const [k,side] of ['left','right'].entries()){
     const j=a.joints[side+'Foot'],pos=j.getWorldPosition(j.position.clone());
     minY=Math.min(minY,pos.y-.145*style.height);
     if(prev[k]&&feet[k].planted)maxSlip=Math.max(maxSlip,prev[k].distanceTo(pos));
     prev[k]=feet[k].planted?pos:null;
    }
   }
  }
 }
 console.log({maxSlip,minY,flightFrames});
 assert.ok(flightFrames>0&&minY>=-1e-5&&maxSlip<1e-6);
});
