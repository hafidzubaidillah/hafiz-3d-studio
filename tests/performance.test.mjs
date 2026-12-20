import test from 'node:test';
import assert from 'node:assert/strict';
import {validatePerformance,poseAt,performanceAt,dialogueAt} from '../engine/performance.js';
const clip={actor:'hafiz',action:'walk',start:0,end:4,position:[0,0,0],to:[4,0,0]};
const project={motionRig:'articulated',duration:8,performance:[clip],dialogue:[{actor:'hafiz',start:0,end:2,text:'Halo!'}]};
test('locomotion position, yaw, and random access',()=>{assert.equal(validatePerformance(project),project);assert.deepEqual(poseAt(clip,0).position,[0,0,0]);assert.deepEqual(poseAt(clip,4).position,[4,0,0]);const v=poseAt(clip,1.5);assert.equal(v.yaw,Math.PI/2);assert.notEqual(v.legs[0],v.legs[1]);assert.deepEqual(poseAt(clip,1.5),v);});
test('sit down and stand up pose endpoints',()=>{let c={...clip,to:undefined,action:'sitDown'};assert.equal(poseAt(c,4).position[1],-.43);assert.equal(poseAt(c,4).knees[0],1.48);c={...c,action:'standUp'};assert.equal(poseAt(c,4).position[1],0);});
test('turn and speaker boundaries',()=>{const c={...clip,action:'idle',to:undefined,yaw:Math.PI/2,yawEnd:0};assert.equal(poseAt(c,2).yaw,Math.PI/4);assert.equal(dialogueAt(project.dialogue,0,8).actor,'hafiz');assert.equal(dialogueAt(project.dialogue,2,8),null);assert.equal(performanceAt([clip],4,8).length,0);});
test('invalid overlapping clips, speaker and rig fail closed',()=>{for(const patch of [{motionRig:'legacy'},{performance:[clip,{...clip,start:1,end:3}]},{dialogue:[{actor:'missing',start:0,end:1,text:'Hi'}]},{dialogue:[...project.dialogue,{actor:'hafiz',start:1,end:3,text:'Hi'}]}])assert.throws(()=>validatePerformance({...project,...patch}));});
