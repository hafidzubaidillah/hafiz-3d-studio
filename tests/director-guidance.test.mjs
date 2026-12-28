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

test('repository entry points select one production guide before engineering details',()=>{
 const path=base+'/SKILL.md';
 const direct='https://github.com/hafidzubaidillah/hafiz-3d-studio/blob/main/'+path;
 for(const file of ['README.md','AGENTS.md','CLAUDE.md','GEMINI.md']){
  const doc=read(file);
  assert.ok(doc.slice(0,480).includes(']('+path+')'),file);
  if(file!=='AGENTS.md')assert.ok(doc.includes('](AGENTS.md)'),file);
  if(file==='CLAUDE.md'||file==='GEMINI.md')assert.ok(doc.length<700,file);
 }
 assert.ok(read('README.md').includes(direct));
 const page=read('claude.html');
 assert.ok(page.split('id="repoPrompt">')[1].split('</div>')[0].includes(direct));
 const manifest=JSON.parse(read(base+'/manifest.json'));
 assert.ok(read(path).includes('v'+manifest.version));
 assert.ok(page.includes('HAFIZ-Director-'+manifest.version+'.zip'));
 for(const topic of Object.values(manifest.topics)){
  const file=resolve(base,topic.file);
  for(const [,link] of read(file).matchAll(/\]\(([^)#]+)\)/g)){
   if(!link.startsWith('https://'))assert.ok(existsSync(resolve(dirname(file),link)),link);
  }
 }
});
