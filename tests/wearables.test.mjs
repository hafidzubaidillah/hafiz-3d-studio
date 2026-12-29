import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import '../tools/dom-stub.mjs';
import {registry,castProfile} from '../engine/registry.js';
import {compileStory} from '../engine/story.js';
register('./three-cdn-loader.mjs',import.meta.url);
const {hafizChibi}=await import('../engine/hafiz-chibi.js');
const {compileWearables}=await import('../engine/wearables.js');
const event=(slot,actor='hafiz',at='stored')=>({slot,actor,at,start:1,end:2});
test('all identities and hijab NPCs expose independent clothes and stable base layers',()=>{
 const slots=['top','bottom','leftShoe','rightShoe','hijab'];
 for(const c of [null,...registry.slice(1),castProfile({id:'n',npc:{cut:'hijab',glasses:true}})]){
  const a=hafizChibi('default',c,null,slots);
  const keys=slots.slice(0,c?.cut==='hijab'?5:4);
  const plan=compileWearables(keys.map(k=>event(k)),new Map([['hafiz',a]]),3);
  const nodes=Array.from(a.wearables.values()).flatMap(s=>s.parts);
  assert.equal(nodes.length,new Set(nodes).size);
  for(const t of [1.5,2,1,0]){
   plan.apply(t);
   for(const k of keys){
    const s=a.wearables.get(k);assert.ok(s.base.length&&s.parts.length);
    assert.ok(s.parts.every(n=>n.visible===(t<1||t>=2)));
    assert.ok(s.base.every(n=>n.visible===(t>=1&&t<2)));
   }
   if(c?.cut==='hijab'){
    assert.equal(a.wearables.get('brooch').parts[0].visible,t<1||t>=2);
    assert.ok(a.wearables.get('hijab').base.some(o=>o.material?.color.getHexString()==='18181b'));
   }
  }
 }
});
test('shoe switches between hand and world, supports reverse seek and rejects invalid slots',()=>{
 const a=hafizChibi('default',null,null,['leftShoe']),actors=new Map([['hafiz',a]]);
 const hand=event('leftShoe','hafiz','leftHand');
 const world={...hand,at:'world',position:[0,0,0],to:[2,0,0],start:2,end:3};
 const plan=compileWearables([hand,world],actors,4),o=plan.root.children[0];
 plan.apply(2.5);assert.equal(o.position.x,1);
 plan.apply(1.5);assert.ok(o.visible);assert.ok(o.position.distanceTo(a.joints.leftHand.getWorldPosition(o.position.clone()))<1e-6);
 assert.ok(a.wearables.get('rightShoe').parts.every(n=>n.visible));
 plan.apply(0);assert.ok(!o.visible);
 for(const cases of [[hand,hand],[event('skin')],[event('hijab')],[{...hand,at:'world'}]])assert.throws(()=>compileWearables(cases,actors,4));
});
test('local story intervals and offline validation agree',()=>{
 const scene=id=>({id,location:'room',duration:3,shots:[{start:0,end:3,environment:'custom',motion:'idle',camera:'wide',position:[0,0,0]}],wearables:[event('hijab','mama')]});
 const p={format:'hafiz-story-v1',title:'Test',motionRig:'articulated',universe:'hafiz-v1',locations:[{id:'room',objects:[]}],cast:[{id:'mama',identity:'MAMA_002'}],scenes:[scene('one'),scene('two')]};
 assert.deepEqual(compileStory(p).wearables.map(e=>e.start),[1,4]);
 const dir=mkdtempSync(join(tmpdir(),'wear70-'));
 function pack(){
  writeFileSync(join(dir,'project.json'),JSON.stringify(p));
  return spawnSync(process.platform==='win32'?'python':'python3',['skills/hafiz-3d-director/scripts/pack_project.py',dir,join(dir,'test.zip')],{encoding:'utf8'});
 }
 try{
  const valid=pack();assert.equal(valid.status,0,valid.stdout+valid.stderr);
  p.scenes[0].wearables.push(event('hijab','mama'));assert.notEqual(pack().status,0);
  p.scenes[0].wearables=[event('baseVest')];assert.notEqual(pack().status,0);
  p.scenes[0].wearables=[event('all','mama')];assert.equal(pack().status,0);
  p.scenes[0].wearables.push(event('leftSock','mama'));assert.notEqual(pack().status,0);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('all stores each registered slot, restores wardrobe, preserves closed base outfits',()=>{
 const adults=new Set(['MAMA_002','BU_RATNA_008','BU_SARI_010']);
 for(const c of [null,...registry.slice(1),castProfile({id:'extra',npc:{cut:'hijab',glasses:true}})]){
  const a=hafizChibi('default',c,null,['all']);
  const actors=new Map([['test',a]]),all=event('all','test');
  const plan=compileWearables([all],actors,3);
  const vest=a.root.getObjectByName('baseVest');
  assert.equal(!!a.root.getObjectByName('waist'),adults.has(c?.id));
  assert.equal(!!a.root.getObjectByName('highWaist'),adults.has(c?.id));
  for(const t of [0,1.5,2,1,0]){
   const stored=t>=1&&t<2;
   plan.apply(t);
   assert.equal(vest.visible,stored);
   for(const [name,slot] of a.wearables){
    for(const node of slot.parts)assert.equal(node.visible,!stored&&!name.endsWith('Sock'),name);
    for(const node of slot.base)assert.equal(node.visible,stored,name);
   }
  }
  assert.throws(()=>compileWearables([all,event('leftSock','test')],actors,3));
  assert.throws(()=>compileWearables([{...all,at:'rightHand'}],actors,3));
 }
});
test('socks are independent and remain concealed inside shoes',()=>{
 const a=hafizChibi('default',null,null,['leftSock','leftShoe']);
 const plan=compileWearables([{...event('leftShoe'),start:0}, {...event('leftSock'),end:3}],new Map([['hafiz',a]]),3);
 const sock=a.wearables.get('leftSock');
 for(const [t,covered,bare] of [[.5,true,false],[1.5,false,true],[2.5,false,false],[0,true,false]]){
  plan.apply(t);
  assert.equal(sock.parts[0].visible,covered);assert.equal(sock.base[0].visible,bare);
  assert.ok(a.wearables.get('rightShoe').parts.every(x=>x.visible));
 }
});
