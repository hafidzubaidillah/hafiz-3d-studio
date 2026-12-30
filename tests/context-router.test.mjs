import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const home='skills/hafiz-3d-director';
const run=(file,...args)=>execFileSync(process.platform==='win32'?'python':'python3',[home+'/scripts/'+file+'.py',...args],{encoding:'utf8'});
const plan=(...args)=>JSON.parse(run('context_router',...args));
test('route by whole words, retain dependencies and allow manual selection',()=>{
 assert.deepEqual(plan('Perbaiki kamera POV').topics,['camera']);
 assert.deepEqual(plan('Perbaiki pencahayaan kamar').topics,['lighting','environment']);
 assert.deepEqual(plan('chair').topics,['schema']);
 assert.deepEqual(plan('ZIP kamera','--topics','plants').topics,['plants','props']);
 const routed=plan('Hafiz berjalan sambil memegang HP');
 assert.deepEqual(new Set(routed.topics),new Set(['characters','motion','interaction','acting']));
 assert.equal(new Set(routed.files).size,routed.files.length);
 assert.match(run('context_router','--topics','camera','--read'),/cameraBlend/);
 assert.doesNotMatch(run('context_router','--topics','camera','--read'),/Audio V6 resume/);
 run('context_router','--check');
});
test('all bundled asset fragments pack with unique IDs and linked tracks',()=>{
 const dir=mkdtempSync(join(tmpdir(),'director120-'));
 const seen=new Set();
 try{
  for(const name of ['fan','fan','plant','phone','books','clock','jug','jar']){
   const file=join(dir,'part'+seen.size+'.json');
   run('asset_builder',name,'obj'+seen.size,file,'--origin','1','2','3');
   const part=JSON.parse(readFileSync(file));
   assert.deepEqual(part.objects[0].position,[1,2,3]);
   const local=new Set();
   function visit(n){
    if(n.id){assert.ok(!seen.has(n.id));seen.add(n.id);local.add(n.id)}
    n.children?.forEach(visit);
   }
   visit(part.objects[0]);
   assert.ok(part.tracks.every(t=>local.has(t.target)));
   if(name==='fan')assert.equal(part.tracks.length,6);
   assert.deepEqual(part.research[0].ids,[part.objects[0].id]);
   assert.ok(part.research[0].photos[0].startsWith('https://'));
   writeFileSync(join(dir,'research.json'),JSON.stringify(part.research));
   delete part.research;
   const project=JSON.parse(readFileSync(home+'/examples/props-569.json'));
   writeFileSync(join(dir,'project.json'),JSON.stringify({...project,...part}));
   run('pack_project',dir,join(dir,'demo.zip'));
  }
 }finally{rmSync(dir,{recursive:true,force:true})}
});
