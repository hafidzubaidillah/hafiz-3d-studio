import test from 'node:test';
import assert from 'node:assert/strict';
import {identity,registry,checkRoster} from '../engine/registry.js';
import {compileStory} from '../engine/story.js';
import {validateCast} from '../engine/cast.js';
const group={motionRig:'articulated',universe:'hafiz-v1',shots:[],cast:registry.slice(1).map((c,i)=>({identity:c.id,id:'member'+i}))};
test('12 unique persistent profiles, one main character',()=>{
 assert.equal(registry.length,12);assert.equal(new Set(registry.map(c=>c.id)).size,12);
 assert.equal(identity('HAFIZ_001').name,'Hafiz');assert.throws(()=>{identity('HANA_004').hair='#000000'});
 assert.equal(checkRoster(validateCast(group)),group);
});
test('outfits leave original profile unchanged',()=>{
 const base=JSON.stringify(registry);
 for(const outfit of ['school','sport','sleep','default'])checkRoster({...group,outfit,cast:group.cast.map(c=>({...c,outfit}))});
 assert.equal(JSON.stringify(registry),base);
});
test('unknown, duplicated or restyled identities rejected',()=>{
 for(const c of [{identity:'X'},{identity:'HAFIZ_001'},{identity:'PAPA_003',hair:'#000000'},{identity:'HANA_004',outfit:'xyz'}])assert.throws(()=>checkRoster({...group,cast:[c]}));
 assert.throws(()=>checkRoster({...group,cast:[group.cast[0],group.cast[0]]}));
});
test('legacy projects and multi-location stories',()=>{
 const old={cast:[{id:'raka',shirt:'#ffffff'}]};assert.equal(checkRoster(old),old);
 const p=compileStory({...group,title:'Family',outfit:'sleep',format:'hafiz-story-v1',locations:[{id:'home',objects:[]}],scenes:[{id:'one',duration:2,location:'home',shots:[{start:0,end:2}]}]});
 assert.equal(checkRoster(p).outfit,'sleep');assert.equal(p.universe,'hafiz-v1');
});
