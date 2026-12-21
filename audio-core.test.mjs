import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeWords,activity,alignScript,assemble} from './audio-core.mjs';
test('timestamps stay ordered and bounded',()=>{
 const chunks=[{text:'Halo',timestamp:[-.05,.5]},{text:'teman',timestamp:[.45,1]},{text:'akhir',timestamp:[1,3]},{text:'[MUSI]',timestamp:[.1,.1]},{text:'lama',timestamp:[.2,.4]},{text:'null',timestamp:[null,1]}];
 const r=normalizeWords(chunks,2);assert.deepEqual(r.words,[{text:'Halo',start:0,end:.5},{text:'teman',start:.5,end:1},{text:'akhir',start:1,end:2}]);assert.equal(r.warnings.clamped,2);assert.equal(r.warnings.outOfOrder,1);assert.equal(r.warnings.nonSpeech,1);assert.equal(r.warnings.invalid,1);
});
test('narration alignment does not invent timing',()=>{
 const r=alignScript('Hafiz: Halo teman baru.',[{text:'Halo',start:0,end:.3},{text:'baru',start:.8,end:1}]); assert.equal(r.matched,2);assert.equal(r.words[1].start,null);assert.equal(r.words[0].speaker,'Hafiz');assert.equal(r.coverage,.6667);
});
test('silence and duration',()=>{const r=activity(new Float32Array(16123),1.0077);assert.equal(r.segments.length,1);assert.equal(r.segments[0].active,false);assert.equal(r.energy.at(-1).end,1.0077);});
test('failed transcript retains analysis',()=>{const r=assemble({source:'a.mp3',duration:1,sampleRate:16000,channels:1,analysis:activity(new Float32Array(16000),1),error:'network',script:'Hafiz: Halo',language:'id'});assert.equal(r.transcription.status,'unavailable');assert.equal(r.scriptAlignment.words[0].start,null);assert.equal(r.segments.length,1);});
