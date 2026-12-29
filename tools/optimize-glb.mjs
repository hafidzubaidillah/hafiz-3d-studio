import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {dedup,prune,reorder} from '@gltf-transform/functions';
import {MeshoptEncoder} from 'meshoptimizer';
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export async function optimize(bytes,wood){
 const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
 const doc=await io.readBinary(bytes);
 if(wood){
  const texture=doc.createTexture('Wood Table 001').setImage(wood).setMimeType('image/jpeg');
  for(const m of doc.getRoot().listMaterials()){
   if(m.getName()!=='wood')continue;
   m.setExtension('KHR_materials_unlit',null).setBaseColorTexture(texture).setBaseColorFactor([1,1,1,1]).setMetallicFactor(0).setRoughnessFactor(.76);
  }
  for(const mesh of doc.getRoot().listMeshes())for(const prim of mesh.listPrimitives()){
   if(prim.getMaterial()?.getName()!=='wood')continue;
   const p=prim.getAttribute('POSITION'),n=prim.getAttribute('NORMAL'),uv=new Float32Array(p.getCount()*2);
   for(let i=0;i<p.getCount();i++){
    const [x,y,z]=p.getElement(i,[]),[a,b]=n.getElement(i,[]);
    uv[i*2]=Math.abs(a)>.7?z:x;uv[i*2+1]=Math.abs(b)>.7?z:y;
   }
   prim.setAttribute('TEXCOORD_0',doc.createAccessor().setType('VEC2').setBuffer(p.getBuffer()).setArray(uv));
  }
 }
 await MeshoptEncoder.ready;
 await doc.transform(dedup(),prune(),reorder({encoder:MeshoptEncoder,target:'performance'}));
 return io.writeBinary(doc);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [src,dst,texture]=process.argv.slice(2);
 const bytes=await optimize(await readFile(src),texture?await readFile(texture):null);
 await writeFile(dst,bytes,{flag:'wx'});
}
