import {illuminate} from './daylight.js?v=534';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// For unnamed, unanimated profiles built from stacked cylinder slices, interpolate
// the silhouette. Preserve single cylinders, decorative bands and track targets.
function smoothProfiles(parent){
 const rows=parent.children.filter(m=>m.geometry?.type==='CylinderGeometry'&&!m.userData.finish&&!m.name&&
   m.position.x===0&&m.position.z===0&&!m.rotation.x&&!m.rotation.y&&!m.rotation.z);
 if(rows.length<5)return;
 for(const row of rows)row.geometry.computeBoundingBox();
 rows.sort((a,b)=>a.position.y-b.position.y);
 for(let i=0;i<rows.length;){
  const run=[rows[i++]];
  while(i<rows.length){
   const a=run.at(-1),b=rows[i],p={height:2*a.geometry.boundingBox.max.y},q={height:2*b.geometry.boundingBox.max.y};
   if(a.material.color.getHex()!==b.material.color.getHex()||Math.abs(a.position.y-b.position.y)>.56*(p.height+q.height)||
      Math.abs(p.height-q.height)>.06*p.height||Math.abs(a.position.y-b.position.y)<.8*p.height)break;
   run.push(b);i++;
  }
  // Only close tapered, dome-like contours, never regular stairs or flat caps.
  if(run.length<6)continue;
  const profile=run.map(a=>{
   const g=a.geometry;g.computeBoundingBox();const b=g.boundingBox.max;
   return new T.Vector2(b.x,a.position.y);
  });
  if(run.some(a=>Math.abs(a.geometry.boundingBox.max.x-a.geometry.boundingBox.max.z)>.001))continue;
  const signs=profile.slice(1).map((p,j)=>Math.sign(p.x-profile[j].x));
  if(!signs.every(x=>x===signs[0]&&x!==0))continue;
  const h=run[0].geometry.boundingBox.max.y;
  const lo=profile[0],hi=profile.at(-1);
  const radius=Math.max(lo.x,hi.x),height=hi.y-lo.y+2*h;
  if(Math.min(lo.x,hi.x)>.38*radius||height<.65*radius||height>1.65*radius)continue;
  const tip=signs[0]>0?profile:profile.slice().reverse();
  if(tip[1].x-tip[0].x<2*(tip.at(-1).x-tip.at(-2).x))continue;
  profile.unshift(new T.Vector2(signs[0]>0?0:lo.x,lo.y-h));
  profile.push(new T.Vector2(signs[0]>0?hi.x:0,hi.y+h));
  if(signs[0]>0)profile.push(new T.Vector2(0,hi.y+h));
  else profile.unshift(new T.Vector2(0,lo.y-h));
  const first=run.shift();
  first.geometry.dispose();first.geometry=new T.LatheGeometry(profile,48);first.position.y=0;
  for(const node of run){parent.remove(node);node.geometry.dispose();node.material.dispose()}
 }
}

// Project each subdivided face onto a rounded cuboid. UVs and bounds stay intact.
function bevel(old){
 const {width:w,height:h,depth:d}=old.parameters;
 const r=Math.min(.052,Math.min(w,h,d)*.145);
 if(r<.009||Math.max(w,h,d)>7)return old;
 const g=new T.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position,n=g.attributes.normal;
 const half=[w/2,h/2,d/2],v=new T.Vector3(),q=new T.Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  for(let k=0;k<3;k++){
   const a=v.getComponent(k),b=half[k]-r;
   q.setComponent(k,Math.sign(a)*b);
   if(Math.abs(a)<half[k]*.9)v.setComponent(k,Math.sign(a)*b);
  }
  v.sub(q).normalize();n.setXYZ(i,v.x,v.y,v.z);q.addScaledVector(v,r);p.setXYZ(i,q.x,q.y,q.z);
 }
 old.dispose();return g;
}

export function polishObjects(root){
 root.traverse(o=>{
  if(o.isGroup)smoothProfiles(o);
  if(!o.isMesh)return;
  const type=o.geometry.type;
  if(type==='BoxGeometry')o.geometry=bevel(o.geometry);
  if(!o.userData.finish)o.material.roughness=type==='SphereGeometry'?.43:type==='BoxGeometry'?.71:.54;
 });
}

const vertexShader='varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fragmentShader=`
varying vec2 uv0;
uniform sampler2D src,depthMap;
uniform vec2 pixel,clipRange;
uniform float focus,proj,aperture;
uniform mat4 localView,invProj;
uniform vec4 panes[2];
uniform int paneCount;
uniform vec2 raySlope;
uniform vec3 sunTint;
uniform float shaftPower,windowGlow;
// Project the window frame onto visible surfaces in the local coordinates of the room.
float transmission(vec3 p,vec4 pane){
 float travel=p.z-.22;
 vec2 q=(p.xy-pane.xy-travel*raySlope)/pane.zw;
 float penumbra=.025+.018*max(travel,0.);
 vec2 border=1.-smoothstep(vec2(.48-penumbra),vec2(.48+penumbra),abs(q));
 vec2 bars=smoothstep(vec2(0.),vec2(.028+penumbra),abs(q-vec2(0.,.14)));
 float mask=border.x*border.y*mix(.28,1.,bars.x*bars.y);
 return mask*smoothstep(-.08,.05,travel)*(1.-smoothstep(6.,10.,travel));
}
float dist(vec2 uv){
 float z=texture2D(depthMap,uv).r;
 return clipRange.x*clipRange.y/(clipRange.y-z*(clipRange.y-clipRange.x));
}
void main(){
 float z=dist(uv0);
 float radius=clamp(.22*proj/z,3.,25.);
 float coc=abs(1.-focus/z);
 float blur=focus>0.?min(14.,aperture*min(10.,.013/min(pixel.x,pixel.y))*smoothstep(.145,.53,coc)):0.;
 vec3 center=texture2D(src,uv0).rgb;
 vec3 col=center;
 float weight=1.,occ=0.;
 // Symmetric depth pairs cancel sloping surfaces. Far-depth rejection prevents halos.
 for(int i=0;i<8;i++){
  float fi=float(i)+.5;
  vec2 dir=vec2(cos(fi*2.4),sin(fi*2.4))*pixel;
  vec2 delta=dir*radius*(fi/8.);
  float a=z-dist(uv0+delta),b=z-dist(uv0-delta);
  float bias=.002+.00035*z;
  float ao=smoothstep(bias,.045,a)*(1.-smoothstep(.12,.34,a));
  float bo=smoothstep(bias,.045,b)*(1.-smoothstep(.12,.34,b));
  occ+=max(ao,bo)*smoothstep(-.002,.026,a+b);
 }
 // Paired disk samples stay on the same depth layer near silhouettes.
 if(blur>.3){
  for(int i=0;i<16;i++){
   float fi=float(i)+.5;
   vec2 delta=vec2(cos(fi*2.4),sin(fi*2.4))*pixel*sqrt(fi/16.)*blur;
   vec2 a=uv0+delta,b=uv0-delta;
   float za=dist(a),zb=dist(b);
   float wa=1.-smoothstep(.08,.29,abs(1.-za/z));
   float wb=1.-smoothstep(.08,.29,abs(1.-zb/z));
   // A defocused silhouette can blend with its surroundings, but keep
   // the sharp layer isolated to avoid leaking color across focused edges.
   wa=max(wa,smoothstep(.18,.38,abs(1.-focus/za))*smoothstep(1.,5.,blur));
   wb=max(wb,smoothstep(.18,.38,abs(1.-focus/zb))*smoothstep(1.,5.,blur));
   col+=texture2D(src,a).rgb*wa+texture2D(src,b).rgb*wb;
   weight+=wa+wb;
  }
 }
 col/=weight;
 col*=1.-min(.38,occ*.058/(1.+.35*blur));
 if(paneCount>0 && z<clipRange.y-.1){
  vec4 view=invProj*vec4(uv0*2.-1.,1.,1.);
  vec3 p=(localView*vec4(view.xyz*(-z/view.z),1.)).xyz;
  if(windowGlow!=0.){
   vec2 q=(p.xy-panes[0].xy)/panes[0].zw;
   vec2 apertureMask=1.-smoothstep(vec2(.47),vec2(.5),abs(q));
   float glass=apertureMask.x*apertureMask.y*(1.-smoothstep(.14,.24,abs(p.z-.22)));
   float brightness=smoothstep(.06,.46,dot(col,vec3(.2126,.7152,.0722)));
   if(windowGlow<0.){
    float moon=smoothstep(.025,.18,dot(col,vec3(.2126,.7152,.0722)));
    col=mix(col,vec3(.022,.082,.23),moon*glass);
   }else col+=sunTint*windowGlow*glass*brightness;
  }
  float light=transmission(p,panes[0]);
  if(paneCount>1)light+=transmission(p,panes[1]);
  col+=sunTint*light*(.035+.55*col);
  if(shaftPower>0.){
   // Integrate only as far as the first opaque surface on the camera ray.
   vec3 origin=localView[3].xyz;
   float density=0.;
   for(int j=0;j<18;j++){
    vec3 at=mix(origin,p,(float(j)+.5)/18.);
    density+=transmission(at,panes[0]);
    if(paneCount>1)density+=transmission(at,panes[1]);
   }
   col+=sunTint*(shaftPower*(windowGlow>0.?.00165:.0042)*min(z,14.)*density);
  }
 }
 float l=dot(col,vec3(.2126,.7152,.0722));
 col=mix(vec3(l),col,.94);
 col+=vec3(.004,.008,.016)*exp(-4.*l);
 col*=1.-.18*smoothstep(.14,.72,length(uv0-.5));
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

export function createVisual(r,scene,camera,sun,select){
 const gl=r.getContext();
 const supported=r.capabilities.isWebGL2&&r.extensions.has('EXT_color_buffer_float');
 const samples=supported?Math.min(4,...[gl.RGBA16F,gl.DEPTH_COMPONENT24].map(format=>
  Math.max(0,...gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)))):0;
 const compact=matchMedia('(pointer: coarse)').matches||innerWidth<760||navigator.deviceMemory<=4;
 if(!supported)select.querySelector('[value=film]').disabled=true;
 const useFilm=()=>supported&&(select.value==='film'||(select.value==='auto'&&!compact));
 select.options[0].textContent='Otomatis · '+(useFilm()?'Sinematik':'Ringan');
 const edge=new T.DirectionalLight(0xffedcc,1.22);
 const bounce=new T.DirectionalLight(0xb7dcff,.43);
 scene.add(edge,bounce,edge.target,bounce.target);
 sun.shadow.normalBias=.011;sun.shadow.bias=-.00015;
 sun.shadow.camera.left=sun.shadow.camera.bottom=-8;
 sun.shadow.camera.top=sun.shadow.camera.right=8;sun.shadow.camera.updateProjectionMatrix();
 const size=new T.Vector2(),post=new T.Scene(),ortho=new T.Camera();
 const uniforms={
 localView:{value:new T.Matrix4()},invProj:{value:new T.Matrix4()},
 windowGlow:{value:0},paneCount:{value:0},panes:{value:[new T.Vector4(),new T.Vector4()]},
 raySlope:{value:new T.Vector2()},shaftPower:{value:0},sunTint:{value:new T.Color()},src:{value:null},depthMap:{value:null},pixel:{value:new T.Vector2()},clipRange:{value:new T.Vector2()},aperture:{value:1},focus:{value:0},proj:{value:0}};
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthWrite:false,depthTest:false}));
 quad.frustumCulled=false;post.add(quad);
 let target=null,fx=null,modules=null;
 const option=select.querySelector('[value=fxaa]');
 if(option&&!supported)option.disabled=true;
 async function prepareFX(){
  if(!supported)throw Error('WebGL2 required');
  modules??=await import('https://cdn.jsdelivr.net/npm/postprocessing@6.35.4/build/index.js');
 }
 function release(){
  if(fx){fx.dispose();fx=null}
  target?.dispose();target=null;
  uniforms.src.value=uniforms.depthMap.value=null;
 }
 function light(point,indoor){
  const at=point?new T.Vector3(...point):new T.Vector3(0,1.4,0);
  const strength=indoor?.08:Math.min(1,sun.intensity/2.7);
  edge.intensity=1.48*strength;bounce.intensity=.46*strength;
  edge.target.position.copy(at);bounce.target.position.copy(at);
  edge.position.set(4,4,-5).applyQuaternion(camera.quaternion).add(at);
  bounce.position.set(-4,1,4).applyQuaternion(camera.quaternion).add(at);
 }
 function daylight(name,ambient,set,roomWindow,sources){
  uniforms.windowGlow.value=0;
  uniforms.paneCount.value=0;
  edge.color.set(0xffedcc);bounce.color.set(0xb7dcff);
  ambient.color.set(0xfff4df);ambient.groundColor.set(0x77849b);
  const soft=name&&useFilm();
  const filter=soft?T.PCFShadowMap:T.PCFSoftShadowMap;
  if(r.shadowMap.type!==filter){
   r.shadowMap.type=filter;
   // Three caches the filter in material programs across mode changes.
   scene.traverse(o=>{if(o.receiveShadow&&o.material)for(const m of [].concat(o.material))m.needsUpdate=true});
  }
  sun.shadow.radius=soft?(name==='noon'?2.2:3.6):1;
  if(name)illuminate(name,ambient,sun,scene,edge,bounce,uniforms,set,camera);
  if(name&&sources&&set?.userData.panes?.length){
   uniforms.sunTint.value.multiplyScalar(sources.skyPower??1);
   if(sources.direction){
    const d=new T.Vector3(...sources.direction).normalize().applyQuaternion(set.quaternion.clone().invert());
    // The window normal faces the room. A light inside cannot project inward.
    if(d.z>=-.02)uniforms.paneCount.value=0;
    else uniforms.raySlope.value.set(d.x/d.z,d.y/d.z);
   }
  }
  if(name&&roomWindow){
   // Lock the rim and indirect fill to the room, independent of camera cuts.
   const slope=uniforms.raySlope.value;
   edge.position.set(-slope.x,-slope.y,-1).applyQuaternion(set.quaternion).add(edge.target.position);
   bounce.position.set(.3,.5,1).applyQuaternion(set.quaternion).add(bounce.target.position);
   const night=name==='night';
   edge.intensity=night?1.28:2.35;
   bounce.intensity=night?1.05:.84;
   uniforms.windowGlow.value=night?-1:1.05;
  }
 }
 function paint(distance,aperture){
  if(select.value==='fxaa'&&modules){
   const auto=r.autoClear;
   try{
    if(!fx){
     const {EffectComposer,RenderPass,EffectPass,FXAAEffect,VignetteEffect}=modules;
     fx=new EffectComposer(r,{frameBufferType:T.HalfFloatType});
     fx.addPass(new RenderPass(scene,camera));
     fx.addPass(new EffectPass(camera,new FXAAEffect(),new VignetteEffect({offset:.32,darkness:.24})));
    }
    r.getDrawingBufferSize(size);
    if(fx.inputBuffer.width!==size.x||fx.inputBuffer.height!==size.y)fx.setSize(size.x/r.getPixelRatio(),size.y/r.getPixelRatio(),false);
    r.autoClear=false;fx.render(0);return;
   }catch(error){console.warn(error);release();select.value='light'}
   finally{r.autoClear=auto;r.setRenderTarget(null)}
  }
  if(!useFilm()){release();r.render(scene,camera);return}
  r.getDrawingBufferSize(size);
  if(!target||target.width!==size.x||target.height!==size.y){
   release();
   const depthTexture=new T.DepthTexture(size.x,size.y,T.UnsignedIntType);
   target=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,depthTexture,samples});
   uniforms.src.value=target.texture;uniforms.depthMap.value=depthTexture;
   uniforms.pixel.value.set(1/size.x,1/size.y);
  }
  uniforms.focus.value=distance;uniforms.aperture.value=aperture;
  uniforms.proj.value=.5*size.y*camera.projectionMatrix.elements[5];
  uniforms.clipRange.value.set(camera.near,camera.far);
  try{
   r.setRenderTarget(target);
   if(!target.userDataChecked&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
    r.setRenderTarget(null);release();
    select.value='light';select.options[0].textContent='Otomatis · Ringan';
    select.querySelector('[value=film]').disabled=true;
    select.options[0].disabled=true;
    r.render(scene,camera);return;
   }
   target.userDataChecked=true;
   r.render(scene,camera);
  }
  finally{r.setRenderTarget(null)}
  r.render(post,ortho);
 }
 return {paint,light,release,prepareFX,useFilm,daylight,slope:uniforms.raySlope.value,shafts(value){uniforms.shaftPower.value=value}};
}
