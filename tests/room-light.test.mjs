import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import * as T from 'three';
register('./three-cdn-loader.mjs',import.meta.url);
const {windowFrame,contactLayer,validateRoomLight}=await import('../engine/room-light.js');
const w={position:[3,2,1],width:3,height:2,yaw:90};
test('window origin, facing and fallback do not drift after cuts',()=>{
 const frame=windowFrame(),fallback=new T.Group();
 for(const yaw of [90,-30,0,90]){
  const g=frame({...w,yaw},fallback);
  assert.ok(g.localToWorld(new T.Vector3(0,0,.22)).distanceTo(new T.Vector3(...w.position))<1e-7);
  assert.equal(g.userData.panes[0][2],3);
  assert.ok(Math.abs(g.getWorldDirection(new T.Vector3()).x-Math.sin(yaw*Math.PI/180))<1e-7);
  assert.equal(frame(undefined,fallback),fallback);
 }
});
test('legacy shots, invalid room data, shallow and raised contact floors',()=>{
 const check=s=>validateRoomLight({shots:[s]});
 check({});check({windowLight:w,contactFloor:0});check({contactFloor:2});
 for(const bad of [null,{}, {...w,width:-1},{...w,height:NaN},{...w,yaw:361},{...w,position:[1,2]}])
  assert.throws(()=>check({windowLight:bad}));
 for(const contactFloor of [null,'0',Infinity,1001])assert.throws(()=>check({contactFloor}));
});
test('single contact draw follows planted soles, fades on lift and resets on seek',()=>{
 const root=new T.Group(),leftFoot=new T.Group(),rightFoot=new T.Group();
 root.add(leftFoot,rightFoot);root.position.set(3,2,1);root.rotation.y=Math.PI/2;
 leftFoot.position.y=rightFoot.position.y=.145;
 const actors=new Map([['hafiz',{root,joints:{leftFoot,rightFoot}}]]);
 const update=contactLayer(new T.Scene()),matrix=new T.Matrix4();
 const m=update(actors,2);assert.equal(m.count,2);
 m.getMatrixAt(0,matrix);assert.ok(Math.abs(matrix.elements[12]-3.072)<1e-5);
 leftFoot.position.y+=.15;update(actors,2);
 assert.ok(m.instanceColor.getX(0)<1&&m.instanceColor.getX(0)>0);
 leftFoot.position.y+=.4;update(actors,2);assert.equal(m.count,1);
 leftFoot.position.y=.145;update(actors,2);assert.equal(m.count,2);
 assert.equal(m.instanceColor.getX(0),1);
 root.visible=false;assert.equal(update(actors,2).count,0);
 root.visible=true;assert.equal(update(actors,undefined).visible,false);
});
