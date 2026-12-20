import test from 'node:test';
import assert from 'node:assert/strict';
import {validateCast,attachmentAt,compileAttachments} from '../engine/cast.js';
import {compileTracks,applyTracks} from '../engine/animation-engine.js';
const a={object:'parcel',start:0,end:2,actor:'hafiz',joint:'rightArm',offset:[0,0,0],to:{actor:'raka',joint:'leftArm'}};
const p={duration:4,objects:[{id:'parcel'}],cast:[{id:'raka',shirt:'#ffffff'}],shots:[{cast:{raka:{position:[1,0,0]}}}],attachments:[a]};
test('cast declaration, shot references, attachment validation',()=>{assert.equal(validateCast(p),p);for(const patch of [{cast:[{id:'hafiz'}]},{cast:[{id:'raka'},{id:'raka'}]},{attachments:[a,{...a,start:1,end:3}]},{attachments:[{...a,actor:'missing'}]},{shots:[{cast:{unknown:{position:[0,0,0]}}}]}])assert.throws(()=>validateCast({...p,...patch}));});
test('half-open attachment handoff, smooth blend and final endpoint',()=>{assert.equal(attachmentAt(a,1,4).weight,.5);assert.equal(attachmentAt(a,2,4),null);assert.equal(attachmentAt({...a,end:4},4,4).weight,1);assert.equal(attachmentAt(a,-1,4),null);});
function vec(x=0,y=0,z=0){return {v:[x,y,z],clone(){return vec(...this.v)},set(...v){this.v=v;return this},copy(o){return this.set(...o.v)},lerp(o,q){return this.set(...this.v.map((v,i)=>v+(o.v[i]-v)*q))}}}
const joint=x=>({localToWorld(v){v.v[0]+=x;return v}});
test('attached object moves between actor joints and resets exactly on seek',()=>{const parent={worldToLocal(v){return v}},parcel={name:'parcel',position:vec(9,0,0),parent};const actors=new Map([['hafiz',{joints:{rightArm:joint(-2)}}],['raka',{joints:{leftArm:joint(2)}}]]);const c=compileAttachments([a],{children:[parcel]},actors,4);for(const [t,x] of [[0,-2],[1,0],[1.5,1.375],[3,9],[0,-2]]){c.reset();c.apply(t);assert.equal(parcel.position.v[0],x)}});
test('secondary cast tracks target independent joint',()=>{const root={position:vec()},other={joints:{root}},primary={joints:{root:{position:vec()}}};const tracks=compileTracks([{target:'raka.root',property:'position',keys:[{time:0,value:[0,0,0]},{time:4,value:[4,0,0]}]}],{traverse(){}},primary,4,new Map([['raka',other]]));applyTracks(tracks,2);assert.deepEqual(root.position.v,[2,0,0]);assert.deepEqual(primary.joints.root.position.v,[0,0,0]);});
