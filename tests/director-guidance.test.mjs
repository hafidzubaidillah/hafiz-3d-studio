import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';

const read=p=>readFileSync(p,'utf8');
const base='skills/hafiz-3d-director';
test('Director has one production entry, valid local links and a synced download',()=>{
 const pointer=read('skills/SKILL.md');
 assert.match(pointer,/hafiz-3d-director\/SKILL.md/);
 assert.doesNotMatch(pointer,/^name:/m);
 for(const file of ['SKILL.md','references/engine-reference.md','references/props.md','references/living-environment.md']){
  const text=read(base+'/'+file);
  for(const [,path] of text.matchAll(/\]\(([^)#]+)\)/g)){
   if(!path.startsWith('https://')) assert.ok(existsSync(resolve(base,dirname(file),path)),file+' '+path);
  }
 }
 execFileSync('python3',['tools/sync_director.py','--check']);
});
test('shared reference covers the packer object catalog and performance expressions',()=>{
 const doc=read(base+'/references/engine-reference.md');
 const names=read(base+'/scripts/pack_project.py').match(/typ in \{([^}]+)\}, "Unsupported object type"/)[1];
 const expressions=JSON.parse(read('engine/performance.js').match(/const expressions=(\[[^;]+\])/)[1]);
 const catalog=doc.split('### Shared object catalog')[1].split('###')[0];
 for(const name of JSON.parse('['+names+']'))assert.ok(catalog.includes(name),name);
 for(const name of expressions)assert.ok(doc.split('Performance expressions include ')[1].split('.')[0].split(', ').includes(name),name);
});
