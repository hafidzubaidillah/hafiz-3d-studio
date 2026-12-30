import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {applyMount,validateMounts} from '../engine/mount.js';

const project=JSON.parse(execFileSync('python3',['-B','-c',`
from hatchback import demo
from pack_project import validate
from pathlib import Path
import json
p=demo()
validate(p,Path('.'))
print(json.dumps(p))
p['shots'][0]['mount']['object']='street_missing'
try: validate(p,Path('.'))
except ValueError: pass
else: raise AssertionError('accepted missing host')
`],{cwd:'skills/hafiz-3d-director/scripts'}));
test('camera follows translation, yaw and roll without carrying changes to next shot',()=>{
 validateMounts(project);
 const host=new Group(), root=new Group(),cam=new PerspectiveCamera();
 host.name='city';root.add(host);
 for(const angle of [1.1,-.2,0]){
  host.position.set(angle,1,-5);
  host.rotation.set(0,angle,.22);
  for(const {mount} of project.shots){
   applyMount(mount,cam,root);
   assert.ok(host.worldToLocal(cam.position.clone()).distanceTo(new Vector3(...mount.eye))<1e-8);
   const ray=cam.getWorldDirection(new Vector3()).applyQuaternion(host.quaternion.clone().invert());
   assert.ok(ray.distanceTo(new Vector3(...mount.target).sub(new Vector3(...mount.eye)).normalize())<1e-8);
   assert.deepEqual(cam.up.toArray(),[0,1,0]);
   assert.equal(cam.fov,mount.fov);
  }
 }
});
test('reject ambiguous camera owners and references outside active location',()=>{
 const shot=project.shots[0];
 for(const patch of [{rig:{}},{orbit:{}},{pov:{}},{cinematic:{camera:[]}},{mount:{...shot.mount,fov:110}},{mount:{...shot.mount,object:'missing'}}]){
  assert.throws(()=>validateMounts({...project,shots:[{...shot,...patch}]}));
 }
 assert.throws(()=>validateMounts({...project,storyLocations:[{id:'a',objects:['street']}],shots:[{...shot,location:'a'}]}));
});
test('tire travel matches root translation through acceleration and braking',()=>{
 const path=project.tracks.find(t=>t.target==='city');
 const wheels=project.tracks.filter(t=>t.target.startsWith('city_tire'));
 assert.equal(wheels.length,4);
 for(const wheel of wheels)wheel.keys.forEach(({time,value},i)=>{
  assert.equal(time,path.keys[i].time);
  assert.ok(Math.abs(value[0]*.294-path.keys[i].value[2])<1e-8);
 });
});
