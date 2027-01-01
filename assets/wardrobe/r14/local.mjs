import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {outfitSource} from './source.mjs'
export function source(dir,label){
 const img=p=>new Uint8Array(readFileSync(new URL('../'+p,import.meta.url)))
 return outfitSource(readFileSync(dir+'/models/'+label+'.glb'),label,img('r11/'+label+'.png'),img('r13/tile.png'))
}
