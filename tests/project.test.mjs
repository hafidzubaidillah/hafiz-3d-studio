import assert from 'node:assert/strict';
import {validate,demo,shotAt} from '../engine/project.js';
assert.equal(validate(demo),demo);
assert.equal(shotAt(demo,4).motion,'talk');
assert.throws(()=>validate({...demo,character:'other'}));
assert.throws(()=>validate({...demo,duration:20}));
assert.throws(()=>validate({...demo,shots:[{...demo.shots[0],start:1}]}));
console.log('Project validation tests passed');
