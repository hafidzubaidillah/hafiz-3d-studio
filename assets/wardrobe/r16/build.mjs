import {source} from '../r14/local.mjs'
import {looks} from '../r14/source.mjs'
import {clips} from '../r15/motion.mjs'
import {rig} from '../r15/rig.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const [dir,out,key='Sekolah',clip='Rangkaian']=process.argv.slice(2)
if(!dir||!out||!looks.some(([k])=>k===key)||!Object.hasOwn(clips,clip))throw Error('Usage: node build.mjs R9_directory output_directory [outfit] [clip]')
mkdirSync(out+'/models',{recursive:true})
const models=['Sky','Rose'].map((label,i)=>{
 const file='models/'+label+'.glb'
 writeFileSync(out+'/'+file,rig(source(dir,label),key,label))
 return {id:i?'girl':'boy',file,position:[i?.51:-.51,0,0],clip}
})
writeFileSync(out+'/project.json',JSON.stringify({format:'hafiz-custom-v1',clothVersion:16,clothWind:0,title:'HAFIZ | Kain R16',duration:clips[clip],aspect:'landscape',background:'#dfe9f1',camera:{eye:[0,1.02,4.55],target:[0,.83,0],fov:31},models},null,2))
