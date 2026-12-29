import {register} from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import '../tools/dom-stub.mjs';
register('./three-cdn-loader.mjs',import.meta.url);
const {dressingFor,validateDressing,livingSets}=await import('../engine/scenery.js');
const floor={type:'box',id:'ground',position:[0,-.1,0],size:[25,.2,25]};
const shot={environment:'custom',location:'warung',scenery:'warung'};
test('Only simple custom sets are dressed by default',()=>{
 assert.equal(dressingFor(shot,'warung',[floor]),'balanced');
 assert.equal(dressingFor(shot,'warung',[floor,{type:'group'}]),'classic');
 assert.equal(dressingFor({...shot,location:'taman_1'},'street',[floor]),'classic');
 assert.equal(dressingFor({...shot,scenery:'off'},'street',[floor]),'classic');
 assert.equal(dressingFor({...shot,dressing:'classic'},'market',[]),'classic');
 assert.throws(()=>validateDressing({shots:[{dressing:'noisy'}]}));
});
test('Use peak cast once per location and keep other locations independent',()=>{
 const crowded={...shot,cast:{a:{},b:{},c:{},d:{visible:false}}};
 const empty={...shot,location:'village',scenery:'village'};
 const scene=new T.Scene();
 const set=livingSets(scene,{shots:[shot,crowded,empty],objects:[floor],storyLocations:[{id:'warung',objects:['ground']}]},new T.Group());
 const frame=s=>set.frame(s,0,true,true,'morning');
 const root=frame(shot);
 assert.equal(root.userData.dressing,'quiet');
 assert.equal(frame(crowded),root);
 assert.equal(frame(empty).userData.dressing,'balanced');
 frame({...empty,scenery:'off'});assert.equal(scene.children[0].visible,false);
 set.dispose();assert.equal(scene.children.length,0);
});
test('Details stay deterministic, secondary motion is subtle and the main lane is clear',()=>{
 for(const style of ['village','market','warung','street','yard']){
  const scene=new T.Scene(),set=livingSets(scene,{objects:[floor]},new T.Group());
  const frame=(dressing,t)=>set.frame({...shot,scenery:style,dressing},t,true,true,'noon');
  const count=root=>root.children.reduce((n,o)=>n+(o.count??1),0);
  const quiet=count(frame('quiet',0)),root=frame('balanced',0);
  assert.ok(count(root)>quiet,style);
  const matrix=()=>root.children.filter(o=>o.isInstancedMesh).map(o=>o.instanceMatrix.array.slice());
  const initial=matrix();frame('balanced',.83);assert.notDeepEqual(matrix(),initial);
  frame('balanced',0);assert.deepEqual(matrix(),initial);
  if(['warung','market','village'].includes(style)){
   const m=new T.Matrix4();
   for(const o of root.children)if(o.isInstancedMesh){
    o.geometry.computeBoundingBox();
    for(let i=0;i<o.count;i++){
     o.getMatrixAt(i,m);
     const box=o.geometry.boundingBox.clone().applyMatrix4(m).translate(root.position);
     if(box.max.y>.08&&box.min.y<3.1)assert.ok(box.max.z<-.8,style);
    }
   }
  }
  set.dispose();assert.equal(scene.children.length,0);
 }
});
