import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const styles={
  candle:[0x341e2d,0xffc8a2,0x964561,.32,0xffbb76,3.4,[-5,3,-3],0xffa248,1.65],
  moon:[0x233359,0xadc9ff,0x696884,.45,0xcedcff,3.1,[5,4,-3],0xd7e1ff,.85],
  daylight:[0xcbd3d8,0xfff8ea,0xacb0c4,1.6,0xffebcf,2.1,[-4,7,4],0xffedcd,0]
};
export function validateLook(o){
  if(o?.look!==undefined&&(!Object.hasOwn(styles,o.look)&&o.look!=='original'||typeof o.look!=='string'))throw Error('Invalid look');
  if(o?.lightOrigin!==undefined&&(!Array.isArray(o.lightOrigin)||o.lightOrigin.length!==3||!o.lightOrigin.every(v=>Number.isFinite(v)&&Math.abs(v)<=1000)))throw Error('Invalid lightOrigin');
}
const glow=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 v;
    void main(){v=uv-.5;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
      p.xy+=position.xy*1.3;p.z+=.07;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec2 v;void main(){
    float d=length(v);
    float a=exp(-10.*d)*.87+exp(-55.*d*d)*.46;
    gl_FragColor=vec4(vec3(1.,.56,.085),a*(1.-smoothstep(.36,.5,d)));
  }`
}));
glow.frustumCulled=false;
const flameMat=new T.MeshBasicMaterial({color:0xfffbc4,toneMapped:false});
const sky=new T.HemisphereLight(),key=new T.DirectionalLight(),lamp=new T.PointLight();
key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.014;key.shadow.bias=-.0003;
const frame=new T.Scene(),ortho=new T.Camera(),size=new T.Vector2(),zero=new T.Vector2();
const u={img:{value:null},px:{value:new T.Vector2()},mode:{value:0}};
const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 v;uniform sampler2D img;uniform vec2 px;uniform int mode;
 void main(){
   vec3 c=texture2D(img,v).rgb;
   float l=dot(c,vec3(.213,.715,.072));
   float edge=smoothstep(.12,.73,length(v-.5));
   if(mode==0){
     vec3 halo=vec3(0.);
     for(int i=0;i<24;i++){
       float f=float(i)+.5;
       vec3 s=texture2D(img,v+vec2(cos(f*2.4),sin(f*2.4))*px*f*1.7).rgb;
       halo+=s*smoothstep(.64,.94,s.r)*smoothstep(.38,.78,s.g)/24.;
     }
     c=mix(vec3(l),c,.9)*vec3(.91,.79,.73)+vec3(.157,.094,.138)*(1.-l);
     c+=vec3(1.,.62,.17)*halo.r*.64;
   }else if(mode==1){
     c=mix(vec3(l),c,.55)*vec3(.57,.65,.77)+vec3(.09,.12,.20)*(1.-l);
   }else{
     c=mix(vec3(l),c,.93)*vec3(.99,.98,.97)+vec3(.055,.064,.086)*(1.-l);
   }
   gl_FragColor=vec4(c*(1.-edge*(mode==2?.09:.18)),1.);
 }`
}));
quad.frustumCulled=false;frame.add(quad);
function grade(r,name){
  r.getDrawingBufferSize(size);
  const prev=u.img.value;
  if(!prev||prev.image.width!==size.x||prev.image.height!==size.y){
    prev?.dispose();
    u.img.value=new T.FramebufferTexture(size.x,size.y);
    u.px.value.set(1/size.x,1/size.y);
  }
  u.mode.value=name==='candle'?0:name==='moon'?1:2;
  r.copyFramebufferToTexture(zero,u.img.value);
  r.render(frame,ortho);
}
export function renderLook(r,scene,t,name,origin,paint){
  if(!name||name==='original')return paint();
  const [bg,top,bottom,fill,rim,power,pos,color,strength]=styles[name];
  const lights=[],back=scene.background,env=scene.environment,exposure=r.toneMappingExposure;
  scene.traverseVisible(n=>{if(n.isLight)lights.push(n)});
  let flame;
  if(name==='candle')scene.traverseVisible(n=>{if(n.isMesh&&n.name==='candle_flame')flame=n});
  const saved=flame?.material;
  const fog=scene.fog?.color.clone();
  try{
    for(const light of lights)light.visible=false;
    scene.background=new T.Color(bg);scene.environment=null;
    scene.fog?.color.set(bg);r.toneMappingExposure=1;
    sky.color.set(top);sky.groundColor.set(bottom);sky.intensity=fill;
    key.color.set(rim);key.position.set(...pos);key.intensity=power;
    lamp.color.set(color);lamp.position.set(...(origin??[-.8,1.45,1.15]));
    lamp.distance=5;lamp.intensity=strength*(name==='candle'?1+.045*Math.sin(9*t)+.03*Math.sin(16*t):1);
    if(flame){
      flame.material=flameMat;flame.getWorldPosition(glow.position);
      if(!origin)lamp.position.copy(glow.position);
      scene.add(glow);
    }
    scene.add(sky,key,lamp);
    paint();grade(r,name);
  }finally{
    if(flame){flame.material=saved;scene.remove(glow)}
    scene.remove(sky,key,lamp);scene.background=back;scene.environment=env;
    if(fog)scene.fog.color.copy(fog);
    for(const light of lights)light.visible=true;
    r.toneMappingExposure=exposure;
  }
}
