import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import '../tools/dom-stub.mjs';
register('./three-cdn-loader.mjs',import.meta.url);
const {buildObjects}=await import('../engine/geometry-builder.js');
const home='skills/hafiz-3d-director';
const sample=JSON.parse(readFileSync(home+'/examples/props-569.json'));
test('box bevel keeps dimensions and maps wide planar faces proportionally',()=>{
 const box={type:'box',size:[4,1,2],edgeRadius:.1};
 const g=buildObjects([box]).children[0].geometry;
 assert.deepEqual(g.boundingBox.max.toArray(),[2,.5,1]);
 const {uv,normal,position}=g.attributes;
 for(let i=0;i<position.count;i++){
  assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<1e-5);
  if(normal.getZ(i)===1)assert.ok(Math.abs(uv.getX(i)-.5-position.getX(i)/4)<1e-6);
 }
 assert.throws(()=>buildObjects([{...box,edgeRadius:.51}]));
 assert.equal(buildObjects([{...box,edgeRadius:0}]).children[0].geometry.attributes.position.count,24);
});
test('transparent containers retain independent opaque caps',()=>{
 const root=buildObjects(sample.objects);
 for(const id of ['jug','jar']){
  const obj=root.getObjectByName(id),shell=obj.children[0],cap=root.getObjectByName(id+'_cap');
  assert.equal(cap.parent,obj);
  assert.equal(shell.material.depthWrite,false);
  assert.equal(shell.material.transparent,true);
  assert.equal(cap.children[0].material.transparent,false);
 }
 for(const opacity of [0,-1,1.1,NaN])assert.throws(()=>buildObjects([{type:'sphere',size:[1,1,1],finish:'clearPlastic',opacity}]));
});
test('strict packing checks background, moving parts and dimensions',()=>{
 const dir=mkdtempSync(join(tmpdir(),'research69-'));
 const rows=JSON.parse(readFileSync(home+'/references/props-research-569.json'));
 function run(records,project=sample){
  writeFileSync(join(dir,'project.json'),JSON.stringify(project));
  writeFileSync(join(dir,'refs.json'),JSON.stringify(records));
  return spawnSync(process.platform==='win32'?'python':'python3',[home+'/scripts/pack_project.py',dir,join(dir,'demo.zip'),'--references',join(dir,'refs.json'),'--require-references'],{encoding:'utf8'});
 }
 try{
  const valid=run(rows);assert.equal(valid.status,0,valid.stderr);
  assert.notEqual(run(rows.slice(0,2)).status,0);
  for(const moving of [[],['jug_cap']])assert.notEqual(run([rows[0],{...rows[1],moving},rows[2]]).status,0);
  const bad=structuredClone(sample);bad.objects[0].children[0].edgeRadius=10;
  assert.notEqual(run(rows,bad).status,0);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
