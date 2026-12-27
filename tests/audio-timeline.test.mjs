import {test} from 'node:test';
import assert from 'node:assert/strict';
import {audioSelection,outputDuration,pictureTime,planarBlock} from '../engine/audio-timeline.js';

test('failed replacement clears both the label and old audio',async()=>{
 let current;
 const slot=audioSelection((...values)=>current=values);
 const first={name:'voice.wav'};
 await slot.select(first,async f=>f);
 assert.equal(current[0],first);
 await assert.rejects(slot.select({name:'bad.wav'},async()=>{throw Error('decode failed')}));
 assert.deepEqual(current,[null,'','narration',false]);
});
test('pending decodes cannot restore an old file over a new choice or project',async()=>{
 let current,finish;
 const slot=audioSelection((...values)=>current=values);
 const pending=()=>slot.select({name:'old'},()=>new Promise(resolve=>finish=resolve));
 const old=pending();
 assert.equal(current[3],true);
 await slot.select({name:'new'},async()=>42);
 finish(1);await old;
 assert.deepEqual(current,[42,'new','narration',false]);
 const another=pending();
 slot.reset();finish(2);await another;
 assert.deepEqual(current,[null,'','narration',false]);
});
test('long audio retains the final authored video frame, including fractional durations',()=>{
 assert.equal(outputDuration(1.5,null),1.5);
 assert.equal(outputDuration(1.5,{duration:1}),1.5);
 assert.equal(outputDuration(1.5,{duration:2}),2);
 assert.equal(pictureTime(.5,1.5),.5);
 assert.equal(pictureTime(1.5,1.5),44/30);
 assert.equal(pictureTime(2,1.51),45/30);
});
test('short stereo sound ends in silence without leaking into the second channel',()=>{
 const a={numberOfChannels:2,length:3,getChannelData:i=>Float32Array.from(i?[4,5,6]:[1,2,3])};
 assert.deepEqual([...planarBlock(a,0,2)],[1,2,4,5]);
 assert.deepEqual([...planarBlock(a,2,2)],[3,0,6,0]);
 assert.deepEqual([...planarBlock(a,4,2)],[0,0,0,0]);
});
