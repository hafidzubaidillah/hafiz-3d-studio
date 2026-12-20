import test from 'node:test';
import assert from 'node:assert/strict';
import {validateCinematics,cinematicAt} from '../engine/cinematics.js';
const camera=(time,x,fov)=>({time,eye:[x,3,8],target:[0,1,0],fov});
const light=(time,sun,background)=>({time,sun,ambient:1,background,sunColor:'#ffffff',sunPosition:[4,8,5]});
const shot={start:5,end:9,cinematic:{camera:[camera(0,0,35),camera(4,4,55)],lighting:[light(0,0,'#000000'),light(4,4,'#ffffff')],fadeIn:1,fadeOut:1}};
test('shot-local camera and light interpolation and deterministic seeks',()=>{validateCinematics({shots:[shot]});const a=cinematicAt(shot,7);assert.deepEqual(a.camera.eye,[2,3,8]);assert.equal(a.camera.fov,45);assert.equal(a.lighting.sun,2);assert.deepEqual(a.lighting.background,[.5,.5,.5]);assert.equal(cinematicAt(shot,9).camera.fov,55);assert.deepEqual(cinematicAt(shot,7),a);});
test('fade at boundaries and return to default when omitted',()=>{assert.equal(cinematicAt(shot,5).fade,1);assert.equal(cinematicAt(shot,5.5).fade,.5);assert.equal(cinematicAt(shot,7).fade,0);assert.equal(cinematicAt(shot,8.5).fade,.5);assert.equal(cinematicAt(shot,9).fade,1);assert.deepEqual(cinematicAt({start:0,end:1},.5),{camera:null,lighting:null,fade:0});});
test('invalid config rejected',()=>{for(const c of [{fadeIn:3,fadeOut:3},{camera:[camera(0,0,200)]},{lighting:[light(5,1,'#ffffff')]},{camera:[camera(1,0,35),camera(0,1,35)]}])assert.throws(()=>validateCinematics({shots:[{...shot,cinematic:c}]}));});
