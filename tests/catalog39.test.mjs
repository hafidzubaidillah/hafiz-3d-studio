import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync,execFileSync} from 'node:child_process';
import {register} from 'node:module';
import {compileStory} from '../engine/story.js';
import {compileTracks,applyTracks} from '../engine/animation-engine.js';
register('./three-cdn-loader.mjs',import.meta.url);
globalThis.location={search:''};
globalThis.document={createElement:()=>({getContext:()=>({measureText:()=>({width:10}),fillText(){}})})};
const {buildObjects}=await import('../engine/geometry-builder.js');
const dir='skills/hafiz-3d-director',py=process.platform==='win32'?'python':'python3';
const sample=name=>JSON.parse(readFileSync(dir+'/samples/catalog/'+name+'.json'));
function setup(t){
 const root=mkdtempSync(join(tmpdir(),'catalog39-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const out=join(root,'result.zip');
 const put=(name,value)=>writeFileSync(join(root,name+'.json'),JSON.stringify(value));
 const run=(...flags)=>spawnSync(py,[dir+'/scripts/pack_project.py',root,out,...flags],{encoding:'utf8'});
 function unpack(){
  const r=run();assert.equal(r.status,0,r.stderr);
  return JSON.parse(execFileSync(py,['-c','import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);assert z.namelist()==["project.json"];sys.stdout.buffer.write(z.read("project.json"))',out]));
 }
 put('project',sample('project'));put('assets',sample('assets'));
 return {root,out,put,run,unpack};
}
test('catalog dry run, renderer tracks, contact scale and reversible seek',t=>{
 const {root,out,run,unpack}=setup(t);
 assert.equal(run('--check').status,0);assert.ok(!existsSync(out));
 const p=unpack();assert.equal(p.objects.length,4);
 assert.deepEqual(JSON.parse(readFileSync(join(root,'project.json'))),sample('project'));
 const book=p.objects[2];assert.equal(book.contactShadows[0].width,3.2*.85);
 const group=buildObjects(p.objects);
 const tracks=compileTracks(p.tracks,group,{joints:{}},6);
 for(const [time,x] of [[0,0],[2.6,-1.95],[6,0],[2.6,-1.95]]){
  applyTracks(tracks,time);assert.equal(group.getObjectByName('novel_book3_cover').rotation.x,x);
 }
});
test('scene-local motion remaps jar offsets and keeps static duplicates still',t=>{
 const {put,unpack}=setup(t);
 const p=sample('project');
 const s=id=>({id,location:id,duration:2,shots:[{...p.shots[0],end:2,cinematic:undefined}]});
 put('project',{format:'hafiz-story-v1',universe:p.universe,motionRig:p.motionRig,title:'Test',
  locations:['a','b'].map(id=>({id,objects:[]})),scenes:[s('a'),s('b')]});
 put('assets',[{asset:'jar',scene:'a',prefix:'first'},{asset:'jar',scene:'b',prefix:'second',scale:.5,yaw:90,position:[2,0,3],play:[.5,1.5]}]);
 const q=compileStory(unpack());assert.equal(q.tracks.length,2);
 const tr=q.tracks.find(t=>t.property==='position');
 assert.equal(tr.target,'second_jar_cap');assert.equal(tr.keys[0].time,2.5);assert.equal(tr.keys.at(-1).time,3.5);
 assert.deepEqual(tr.keys[0].value,[0,.176,0]);
 assert.deepEqual(q.objects[1].position,[2,0,3]);assert.equal(q.objects[1].rotation[1],Math.PI/2);
});
test('bad recipes and missing manual sources preserve existing ZIP',t=>{
 const {put,unpack,out,run}=setup(t);
 unpack();const saved=readFileSync(out);
 const item={asset:'fan',prefix:'one'};
 for(const bad of [[item,item],[{...item,play:[2,7]}],[{...item,scale:0}],[{...item,scene:'a'}],[{...item,asset:'plant',play:[0,1]}],[{...item,typo:1}]]){
  put('assets',bad);const r=run();assert.equal(r.status,1);assert.match(r.stderr,/assets.json\[/);
 }
 put('assets',[item]);put('project',{...sample('project'),objects:[{id:'unknown',type:'box',size:[1,1,1],color:'#888888'}]});
 assert.match(run().stderr,/No reference for: unknown/);assert.deepEqual(readFileSync(out),saved);
});
test('scaled catalog parts and independent controls coexist with authored motion',t=>{
 const {put,unpack}=setup(t);
 put('assets',[{asset:'fan',prefix:'desk',scale:.4,play:[.2,4]},{asset:'phone',prefix:'mobile',play:[3,3.3]},
 {asset:'jug',prefix:'water',scale:.35,grounded:true,play:[2,3]}]);
 put('project',{...sample('project'),tracks:[{target:'mobile_hp_volume',property:'position',keys:[{time:0,value:[-.093,.015,0]},{time:1,value:[-.092,.015,0]}]}]});
 const p=unpack(),g=buildObjects(p.objects);
 const tracks=compileTracks(p.tracks,g,{joints:{}},6);
 assert.equal(p.objects[2].contactShadows[0].depth,1.35*.35);
 applyTracks(tracks,3.15);assert.equal(g.getObjectByName('mobile_hp_power').position.x,-.0918);
 assert.ok(g.getObjectByName('desk_fan_rotor').rotation.z>0);
});
