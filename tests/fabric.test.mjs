import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import '../tools/dom-stub.mjs';
import {compileStory} from '../engine/story.js';
register('./three-cdn-loader.mjs',import.meta.url);
const {hafizChibi}=await import('../engine/hafiz-chibi.js');
const {compileWearables}=await import('../engine/wearables.js');
const {simulateFabric,createPanel}=await import('../engine/fabric.js');
const event={actor:'hafiz',slot:'top',at:'cloth',start:0,end:3,release:1.3};
const panel={start:0,end:3,position:[0,2,0],width:1,height:.7,color:'#6790aa',pin:'rail',wind:1,release:1.2,barriers:[[-2,.4,-2,2,.6,2]]};
test('gravity, damping, contact and material presets',()=>{
 const points=simulateFabric(event,1.2,.85);
 assert.equal(points.length,181);
 for(const f of points)assert.ok(f.every((x,i)=>Number.isFinite(x)&&(i%3!==1||x>=.0179)));
 assert.ok(points.at(-1)[7]<.15);
 assert.notDeepEqual(points[80],simulateFabric({...event,fabric:'denim'},1.2,.85)[80]);
});
test('gripped garment follows wrists, deforms, seeks backwards and restores original layers',()=>{
 const actor=hafizChibi('default',null,null,['top']);
 const timeline=compileWearables([event],new Map([['hafiz',actor]]),4);
 const obj=timeline.root.children[0],shirt=actor.wearables.get('top');
 function sample(t){
  actor.pose(t,'idle','neutral');timeline.apply(t);
  return obj.children[0].geometry.attributes.position.array.slice();
 }
 const first=sample(1.2);
 const hand=actor.joints.leftHand;
 const p=hand.getWorldPosition(hand.position.clone());
 assert.ok(p.z>.49&&p.y>1.34);
 assert.equal(shirt.parts[0].visible,false);assert.equal(shirt.base[0].visible,true);
 assert.notDeepEqual(first,sample(2.8));
 sample(.2);assert.equal(obj.visible,false);assert.equal(shirt.parts[0].visible,true);
 assert.deepEqual(sample(1.2),first);
 sample(3);assert.equal(obj.visible,false);assert.equal(shirt.parts[0].visible,true);
 timeline.dispose();
});
test('panels pin to a rail, release onto a box and restore exactly on seek',()=>{
 const sheet=createPanel(panel,4);
 const y=()=>sheet.root.geometry.attributes.position.getY(0);
 sheet.draw(.7);assert.equal(y(),2);
 sheet.draw(2.8);assert.ok(y()>=.599&&y()<.7);
 sheet.draw(.7);assert.equal(y(),2);
 sheet.draw(3);assert.equal(sheet.root.visible,false);
 sheet.dispose();
});
test('reject impossible fabric events and overlapping hand use',()=>{
 const actor=hafizChibi('default',null,null,['top']),actors=new Map([['hafiz',actor]]);
 for(const override of [{slot:'watch'},{release:-1},{barriers:[[0,1,0,1,0,1]]},{fabric:'stone'}])
  assert.throws(()=>compileWearables([{...event,...override}],actors,4));
 assert.throws(()=>compileWearables([event],actors,4,[{actor:'hafiz',start:1,end:2}]));
 assert.throws(()=>createPanel({...panel,pin:'other'},4));
});
test('story offsets preserve relative release and packer rejects invalid settings',()=>{
 const scene=id=>({id,location:'room',duration:3,shots:[{start:0,end:3,environment:'custom',motion:'idle',camera:'wide',position:[0,0,0]}],wearables:[event],clothPanels:[panel]});
 const p={format:'hafiz-story-v1',title:'Test',motionRig:'articulated',universe:'hafiz-v1',locations:[{id:'room',objects:[]}],scenes:[scene('one'),scene('two')]};
 const q=compileStory(p);
 assert.equal(q.clothPanels[1].start,3);assert.equal(q.wearables[1].release,1.3);
 const dir=mkdtempSync(join(tmpdir(),'fabric72-'));
 function pack(){
  writeFileSync(join(dir,'project.json'),JSON.stringify(p));
  return spawnSync(process.platform==='win32'?'python':'python3',['skills/hafiz-3d-director/scripts/pack_project.py',dir,join(dir,'test.zip')],{encoding:'utf8'});
 }
 try{
  const valid=pack();assert.equal(valid.status,0,valid.stdout+valid.stderr);
  p.scenes[0].wearables=[{...event,release:8}];assert.notEqual(pack().status,0);
  p.scenes[0].wearables=[];p.scenes[0].clothPanels=[{...panel,wind:8}];assert.notEqual(pack().status,0);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
