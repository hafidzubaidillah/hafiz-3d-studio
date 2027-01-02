import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {actor} from './load.mjs'
import {segment,wave,envelope} from './dialogue.mjs'

const input={numberOfChannels:1,sampleRate:100,duration:1,getChannelData:()=>new Float32Array(100).fill(.3)}
const pcm=segment(input,.5,1)
assert.equal(pcm.length,100)
assert.equal(pcm[50],0)
assert.throws(()=>segment(input,1,1))
assert.deepEqual(envelope(pcm,100),[[0,3],[.5,0]])
assert.deepEqual(envelope(new Float32Array(24000),24000),[[0,0]])
assert.equal(wave(pcm,100).byteLength,244)

// Unpack the Studio ZIP first. The speaker is the only model with a mouth track.
const dir=process.argv[2]
if(dir){
 const project=JSON.parse(readFileSync(dir+'/project.json','utf8'))
 const data=readFileSync(dir+'/audio/narration.wav')
 const rate=data.readUInt32LE(24)
 let start=12
 while(start+8<=data.length&&data.toString("ascii",start,start+4)!=="data"){
  const n=data.readUInt32LE(start+4);start+=8+n+(n%2)
 }
 const samples=Float32Array.from(new Int16Array(data.buffer,data.byteOffset+start+8,data.readUInt32LE(start+4)/2),n=>n/32768)
 assert(Math.abs(samples.length/rate-project.duration)<.001)
 const keys=envelope(samples,rate)
 let speakers=0
 for(const model of project.models){
  const a=await actor(readFileSync(dir+'/'+model.file))
  const mouth=a.root.getObjectByName('Head').children.filter(n=>n.name.startsWith('Mouth_'))
  if(!mouth.length)continue
  speakers++
  assert.equal(mouth.length,4)
  for(const [t,i] of [...keys,...keys.slice().reverse()]){
   a.sample(t+.001,model.clip)
   assert.deepEqual(mouth.filter(n=>n.scale.x===1).map(n=>n.name),['Mouth_'+i])
  }
  a.sample(.5,model.clip==='Netral'?'Napas':'Netral')
  assert(mouth.every(n=>!n.scale.x))
  console.log(model.id,keys.length,'changes verified')
 }
 assert.equal(speakers,1)
}
