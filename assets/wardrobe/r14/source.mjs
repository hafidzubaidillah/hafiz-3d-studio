import {bakeHoodie} from '../hoodie-r10.mjs?v=10.1'
import {portrait} from '../r11/portrait.mjs?v=11.1'
import {hair} from '../r12/hair.mjs?v=12.1'
import {wardrobe,looks} from '../r13/wardrobe.mjs?v=13.2'
export {looks}
export function outfitSource(bytes,label,png,tile){
 return wardrobe(hair(portrait(bakeHoodie(new Uint8Array(bytes)),label,png),label),label,tile)
}
