import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync,writeFileSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

test('research records match project IDs, stay separate and preserve legacy packing',()=>{
 const root=mkdtempSync(join(tmpdir(),'hafiz-refs-'));
 const skill='skills/hafiz-3d-director',file=join(root,'research.json'),out=join(root,'result.zip');
 const run=(...args)=>spawnSync('python3',[skill+'/scripts/pack_project.py',root,out,...args],{encoding:'utf8'});
 try{
  copyFileSync(skill+'/examples/plant-557.json',join(root,'project.json'));
  const [row]=JSON.parse(readFileSync(skill+'/references/plant-research.json'));
  assert.equal(run().status,0);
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
