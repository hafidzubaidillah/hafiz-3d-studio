import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {buildObjects} from './geometry-builder.js?v=5.3.69';
import {compileTracks,applyTracks} from './animation-engine.js?v=5.3.73';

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
    const visual=q.visual??{};
    const number=(v,d,min,max)=>{v=v??d;if(!Number.isFinite(v)||v<min||v>max)throw Error('Invalid visual parameter');return v};
    const color=(v,d)=>{v=v??d;if(typeof v!=='string'||!/^#[0-9a-f]{6}$/i.test(v))throw Error('Invalid light color');return v};
    const exposure=number(visual.exposure,1,.1,4);
    let composer=null,passes=[],postSize=new T.Vector2();
    const bloom=visual.bloom,ao=visual.ao;
    let postModules=null;
    if(bloom!==undefined||ao!==undefined){
      const strength=number(bloom?.strength,.35,0,2),radius=number(bloom?.radius,.4,0,1),threshold=number(bloom?.threshold,.85,0,2);
      const base='https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/';
      const [{EffectComposer},{RenderPass},{UnrealBloomPass},{OutputPass}]=await Promise.all([
        import(base+'EffectComposer.js'),import(base+'RenderPass.js'),import(base+'UnrealBloomPass.js'),import(base+'OutputPass.js')]);
      const SSAOPass=ao===undefined?null:(await import(base+'SSAOPass.js')).SSAOPass;
      const aoRadius=number(ao?.radius,8,1,32),aoMin=number(ao?.minDistance,.005,0,.1),aoMax=number(ao?.maxDistance,.1,.001,1);
      if(aoMax<=aoMin)throw Error('Invalid AO distance');
      postModules={EffectComposer,RenderPass,UnrealBloomPass,OutputPass,strength,radius,threshold,SSAOPass,aoRadius,aoMin,aoMax};
    }
    const environment=visual.environment;
    let envTarget=null;
    if(environment!==undefined){
      const intensity=number(environment.intensity,1,0,3);
      const {RoomEnvironment}=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js');
      const room=new RoomEnvironment();
      scene.userData.environmentSetup=renderer=>{
        const pmrem=new T.PMREMGenerator(renderer);
        try{envTarget=pmrem.fromScene(room,.04);scene.environment=envTarget.texture;
          // Three r160 reads environment strength from the PBR materials.
          scene.traverse(node=>{
            const mats=Array.isArray(node.material)?node.material:[node.material];
            for(const mat of mats)if(mat?.isMeshStandardMaterial&&!mat.envMap)mat.envMapIntensity=intensity;
          });
        }
        finally{pmrem.dispose();room.dispose()}
      };
      scene.userData.environmentRoom=room;
    }
    const shadowSize=number(visual.shadowSize,2048,512,2048);
    if(![512,1024,2048].includes(shadowSize))throw Error('Invalid shadow size');
    const lights=visual.lights??[
      {type:'directional',color:'#fff3df',intensity:2.5,position:[4,7,4],shadow:true},
      {type:'hemisphere',color:'#ffffff',ground:'#9caad5',intensity:1.9}
    ];
    if(!Array.isArray(lights)||lights.length>8)throw Error('Maximum eight lights');
    let shadows=0;const lightAnimations=[];
    for(const l of lights){
      const c=color(l.color,'#ffffff'),i=number(l.intensity,1,0,100);
      let light;
      if(l.type==='hemisphere')light=new T.HemisphereLight(c,color(l.ground,'#808080'),i);
      else if(l.type==='directional')light=new T.DirectionalLight(c,i);
      else if(l.type==='point')light=new T.PointLight(c,i,number(l.distance,0,0,1000),2);
      else if(l.type==='spot')light=new T.SpotLight(c,i,number(l.distance,0,0,1000),number(l.angle,.6,.05,1.5),number(l.penumbra,.5,0,1),2);
      else throw Error('Unknown light type');
      light.position.set(...vector(l.position,[4,7,4]));
      if(light.target){light.target.position.set(...vector(l.target,[0,0,0]));scene.add(light.target)}
      if(l.shadow!==undefined&&typeof l.shadow!=='boolean')throw Error('Invalid shadow flag');
      if(l.shadow&&!light.shadow)throw Error('Hemisphere cannot cast a shadow');
      if(l.shadow&&light.shadow){
        if(++shadows>2)throw Error('Maximum two shadow lights');
        // Point shadow faces share a 4x2 atlas. Limit its width on mobile GPUs.
        const side=light.isPointLight?Math.min(512,shadowSize):shadowSize;
        light.castShadow=true;light.shadow.mapSize.set(side,side);
        if(light.isPointLight||light.isSpotLight){
          const far=light.distance||100;
          Object.assign(light.shadow.camera,{near:Math.min(.035,far*.02),far});
          light.shadow.camera.updateProjectionMatrix();
        }
        light.shadow.normalBias=light.isDirectionalLight?.012:.009;light.shadow.bias=-.0001;light.shadow.radius=3;
        if(light.isDirectionalLight){const b=number(l.shadowBounds,8,1,50);Object.assign(light.shadow.camera,{left:-b,right:b,top:b,bottom:-b,near:.1,far:100});light.shadow.camera.updateProjectionMatrix()}
      }
      if(l.keys!==undefined){
        if(!Array.isArray(l.keys)||!l.keys.length||l.keys.length>300)throw Error('Invalid light keys');
        let last=-1;
        const keys=l.keys.map(k=>{
          const time=number(k.time,NaN,0,duration);
          if(time<=last)throw Error('Light keys must increase');last=time;
          return {time,intensity:number(k.intensity,i,0,100),position:vector(k.position,l.position??[4,7,4]),color:new T.Color(color(k.color,c))};
        });
        lightAnimations.push({light,keys});
      }
      scene.add(light);
    }
    if(visual.fog){const f=visual.fog,near=number(f.near,10,0,1000),far=number(f.far,40,near+.01,2000);scene.fog=new T.Fog(color(f.color,background),near,far);}
    root.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true}});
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
    return {tracks,dispose(){for(const pass of passes){pass.noiseTexture?.dispose();pass.ssaoMaterial?.dispose();pass.dispose?.()}composer?.dispose();if(envTarget)envTarget.dispose();else scene.userData.environmentRoom?.dispose();release(scene)},draw(t,r,cam,wrap=(sc,paint)=>paint()){
      applyTracks(tracks,t);
      for(const {light,keys} of lightAnimations){
        let a=keys[0],b=a;
        for(const k of keys){b=k;if(k.time>=t)break;a=k}
        let u=a===b?0:Math.max(0,Math.min(1,(t-a.time)/(b.time-a.time)));u=u*u*(3-2*u);
        light.intensity=a.intensity+(b.intensity-a.intensity)*u;
        light.position.set(...a.position.map((x,j)=>x+(b.position[j]-x)*u));
        light.color.copy(a.color).lerp(b.color,u);
      }
      for(const mixer of mixers)mixer.setTime(t);
      if(scene.userData.environmentSetup){const setup=scene.userData.environmentSetup;delete scene.userData.environmentSetup;setup(r)}
      cam.position.copy(eye.position);cam.lookAt(aim.position);
      cam.fov=fov;cam.updateProjectionMatrix();const previous=r.toneMappingExposure;r.toneMappingExposure=exposure;try{wrap(scene,()=>{
        if(postModules){
          if(!composer){
            const {EffectComposer,RenderPass,UnrealBloomPass,OutputPass,strength,radius,threshold}=postModules;
            composer=new EffectComposer(r);
            passes=[new RenderPass(scene,cam)];
            if(postModules.SSAOPass){
              const aoPass=new postModules.SSAOPass(scene,cam,1,1,32);
              aoPass.kernelRadius=postModules.aoRadius;aoPass.minDistance=postModules.aoMin;aoPass.maxDistance=postModules.aoMax;
              passes.push(aoPass);
            }
            if(bloom!==undefined)passes.push(new UnrealBloomPass(new T.Vector2(1,1),strength,radius,threshold));
            passes.push(new OutputPass());
            for(const pass of passes)composer.addPass(pass);
          }
          const size=r.getSize(new T.Vector2());
          if(!size.equals(postSize)){composer.setSize(size.x,size.y);postSize.copy(size)}
          composer.render(0);
        }else r.render(scene,cam);});
      }finally{r.toneMappingExposure=previous}
    }};
  }catch(e){release(scene);throw e}
}
