import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync,writeFileSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

test('research records match project IDs, stay separate and require full coverage',()=>{
 const root=mkdtempSync(join(tmpdir(),'hafiz-refs-'));
 const skill='skills/hafiz-3d-director',file=join(root,'research.json'),out=join(root,'result.zip');
 const run=(...args)=>spawnSync('python3',[skill+'/scripts/pack_project.py',root,out,...args],{encoding:'utf8'});
 try{
  copyFileSync(skill+'/examples/plant-557.json',join(root,'project.json'));
  const [row]=JSON.parse(readFileSync(skill+'/references/plant-research.json'));
  assert.equal(run().status,1);
  writeFileSync(file,JSON.stringify([row]));
  assert.equal(run().status,1);
  const p=JSON.parse(readFileSync(join(root,'project.json')));
  p.objects=p.objects.filter(o=>o.id==='plant');
  p.tracks=[];
  p.shots=[{start:0,end:p.duration,environment:'custom',motion:'idle',camera:'wide',position:[0,0,0]}];
  writeFileSync(join(root,'project.json'),JSON.stringify(p));
  for(const rows of [[],[row,row],...[{photos:[]},{photos:['file:///tmp/photo']},{ids:['unknown']},{observed:' '}].map(p=>[{...row,...p}])]){
   writeFileSync(file,JSON.stringify(rows));
   assert.equal(run('--references',file).status,1);
  }
  writeFileSync(file,JSON.stringify([row]));
  assert.equal(run('--references',file).status,0);
  const list=spawnSync('python3',['-c','import sys,zipfile,json;print(json.dumps(zipfile.ZipFile(sys.argv[1]).namelist()))',out],{encoding:'utf8'});
  assert.deepEqual(JSON.parse(list.stdout),['project.json']);
 }finally{rmSync(root,{recursive:true,force:true})}
});

test('furniture requires a source for each GLB and the stage even without strict flags',()=>{
 const out=mkdtempSync(join(tmpdir(),'hafiz-models-'));
 try{
  const refs=join(out,'refs.json');
  const rows=JSON.parse(readFileSync('assets/furniture/research.json'));
  const pack=data=>{
   writeFileSync(refs,JSON.stringify(data));
   return spawnSync('python3',['skills/hafiz-3d-director/scripts/pack_project.py','assets/furniture',join(out,'models.zip'),'--references',refs],{encoding:'utf8'});
  };
  for(const row of rows){
   const result=pack(rows.filter(other=>other!==row));
   assert.equal(result.status,1);
   assert.match(result.stderr,new RegExp('No reference for: '+row.ids[0]));
  }
  assert.equal(pack(rows).status,0);
 }finally{rmSync(out,{recursive:true,force:true})}
});
