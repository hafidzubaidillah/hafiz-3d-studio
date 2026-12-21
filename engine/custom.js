import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {buildObjects} from './geometry-builder.js?v=4.7.0';
import {compileTracks,applyTracks} from './animation-engine.js?v=4.7.0';

function vector(v, fallback){
  v=v??fallback;
  if(!Array.isArray(v)||v.length!==3||v.some(n=>!Number.isFinite(n)||Math.abs(n)>1000)) throw Error('Expected [x,y,z]');
  return v;
}
function release(scene){
  const textures=new Set();
  scene.traverse(n=>{
    n.geometry?.dispose();
    n.skeleton?.dispose();
    for(const m of [n.material].flat().filter(Boolean)){
      for(const v of Object.values(m)) if(v?.isTexture) textures.add(v);
      m.dispose();
    }
    n.shadow?.dispose();
  });
  for(const t of textures){t.image?.close?.(); t.dispose()}
  scene.clear();
}

async function readGLB(entry){
  const data=await entry.async('arraybuffer');
  const view=new DataView(data);
  const uint=i=>view.getUint32(i,true);
  if(data.byteLength<20||uint(0)!==0x46546c67||uint(4)!==2||uint(8)!==data.byteLength||
     uint(16)!==0x4e4f534a||uint(12)>8*1024*1024) throw Error('Invalid GLB 2.0: '+entry.name);
  const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,uint(12))));
  if([...meta.buffers??[],...meta.images??[]].some(x=>x.uri!==undefined))
    throw Error('Embed buffers and images inside GLB: '+entry.name);
  if((meta.nodes?.length||0)>5000||(meta.images?.length||0)>64||
    (meta.accessors??[]).reduce((sum,a)=>sum+a.count,0)>12000000) throw Error('Model too complex');
  const manager=new T.LoadingManager();
  manager.setURLModifier(url=>{
    if(url.startsWith('blob:')) return url;
    throw Error('External files blocked');
  });
  const {GLTFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js');
  return new GLTFLoader(manager).parseAsync(data,'');
}

export async function customScene(q,zip){
  const {duration,models=[],objects=[],camera={},background='#bfcddd'}=q;
  if(!Number.isFinite(duration)||duration<=0||duration>600||typeof q.title!=='string'||
    !['portrait','landscape'].includes(q.aspect)||!/^#[a-f0-9]{6}$/i.test(background)||
    !Array.isArray(models)||models.length>24||!Array.isArray(objects)||!(models.length+objects.length))
    throw Error('Check title, duration, aspect, background and models/objects');
  const scene=new T.Scene(),root=buildObjects(objects),aim=new T.Group(),eye=new T.Group();
  scene.add(root);
  const mixers=[];
  try{
    scene.background=new T.Color(background);
    const key=new T.DirectionalLight(0xfff3df,2.5);
    key.position.set(4,7,4); key.castShadow=true;
    key.shadow.mapSize.set(1024,1024);
    scene.add(key,new T.HemisphereLight(0xffffff,0x9caad5,1.9));
    eye.name='camera';aim.name='target';
    eye.position.set(...vector(camera.eye,[0,2,6]));
    aim.position.set(...vector(camera.target,[0,1,0]));
    root.add(eye,aim);
    const fov=camera.fov??40;
    if(!Number.isFinite(fov)||fov<10||fov>100) throw Error('Camera FOV 10–100');
    let total=0;
    const plans=models.map(m=>{
      if(typeof m.id!=='string'||!/^[-\w]{1,80}$/.test(m.id)||typeof m.file!=='string'||
        !/^models\/[\w .-]+\.glb$/i.test(m.file)) throw Error('Use an ID and models/name.glb');
      const entry=zip?.file(m.file);
      if(!entry||entry.unsafeOriginalName!==m.file) throw Error('Missing ZIP model: '+m.file);
      total+=entry._data.uncompressedSize;
      if(total>100*1024*1024) throw Error('Models exceed 100 MiB');
      const node=new T.Group();node.name=m.id;
      node.position.set(...vector(m.position,[0,0,0]));
      node.rotation.set(...vector(m.rotation,[0,0,0]));
      const scale=vector(m.scale,[1,1,1]);
      if(scale.some(x=>x<=0)) throw Error('Invalid scale');
      node.scale.set(...scale);root.add(node);
      return {m,node,entry};
    });
    // Register only instance wrappers, so internal node names can repeat across files.
    const tracks=compileTracks(q.tracks,root,{joints:{}},duration);
    for(const {m,node,entry} of plans){
      const glb=await readGLB(entry);
      node.add(glb.scene);
      glb.scene.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true});
      if(m.clip!==undefined){
        const clip=glb.animations.find(a=>a.name===m.clip);
        if(!clip) throw Error(m.id+' clips: '+(glb.animations.map(a=>a.name).join(', ')||'none'));
        const mixer=new T.AnimationMixer(glb.scene);
        mixer.clipAction(clip).play();mixers.push(mixer);
      }
    }
    return {tracks,dispose(){release(scene)},draw(t,r,cam){
      applyTracks(tracks,t);
      for(const mixer of mixers)mixer.setTime(t);
      cam.position.copy(eye.position);cam.lookAt(aim.position);
      cam.fov=fov;cam.updateProjectionMatrix();r.render(scene,cam);
    }};
  }catch(e){release(scene);throw e}
}
