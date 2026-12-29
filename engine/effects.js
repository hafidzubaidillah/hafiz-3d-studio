import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const palette={water:'#239bbd',fire:'#ff651e',puddle:'#42b4df',ripple:'#d0faff',splash:'#59cffa',rain:'#a1dfff',steam:'#fff4e6',dust:'#c9a67f',sparkle:'#ffde61'};
export function validateEffects(p){
 const rows=p.effects===undefined?[]:p.effects;
 if(!Array.isArray(rows)||rows.length>128)throw Error('Invalid effects list');
 let total=0;
 for(const e of rows){
  if(!e||typeof e.type!=='string'||!Object.hasOwn(palette,e.type)||
    !Number.isFinite(e.start)||!Number.isFinite(e.end)||e.start<0||e.end<=e.start||e.end>p.duration||
    !Array.isArray(e.position)||e.position.length!==3||e.position.some(x=>!Number.isFinite(x)||Math.abs(x)>1000)||
    (e.size!==undefined&&(!Number.isFinite(e.size)||e.size<.05||e.size>20))||
    (e.count!==undefined&&(!Number.isInteger(e.count)||e.count<1||e.count>256))||
    (e.color!==undefined&&(typeof e.color!=='string'||!/^#[a-f0-9]{6}$/i.test(e.color))))throw Error('Invalid effect');
  if(e.type==='water'&&(!Number.isFinite(e.depth)||e.depth<=0||e.depth>20))throw Error('Invalid water depth');
  total+=count(e);
 }
 if(total>4096)throw Error('Too many effect particles');
}
const count=e=>e.type==='water'?96:e.type==='fire'?12+(e.count??24):e.type==='puddle'?1:e.count??(e.type==='ripple'?3:32);
const random=i=>{const x=Math.sin(12.9898*i+7.12)*43758.5453;return x-Math.floor(x)};
// Positions come exclusively from the timeline. Backwards seeks never integrate old velocities.
export function createEffects(scene,p){
 validateEffects(p);
 const temp=new T.Object3D();
 const rows=p.effects??[],pools=rows.filter(e=>e.type==='water');
 const active=(e,t)=>e.start<=t&&(t<e.end||t===e.end&&t===p.duration);
 const layers=rows.map((e,index)=>{
  if(e.type==='water')return waterLayer(scene,e,active);
  if(e.type==='fire')return fireLayer(scene,e,rows,active);
  const kind=e.type,n=count(e),flat=kind==='ripple'||kind==='puddle';
  const geometry=kind==='ripple'?new T.RingGeometry(.965,1,64):flat?new T.CircleGeometry(1,64):new T.SphereGeometry(1,8,6);
  const Surface=kind==='splash'?T.MeshStandardMaterial:T.MeshBasicMaterial;
  const material=new Surface({color:e.color??palette[kind],transparent:true,depthWrite:false,side:kind==='splash'?T.FrontSide:T.DoubleSide,opacity:({splash:.69,puddle:.56,steam:.19,dust:.27,rain:.63})[kind]??.9});
  const obj=new T.InstancedMesh(geometry,material,n);obj.frustumCulled=false;obj.visible=false;
  obj.position.fromArray(e.position);obj.renderOrder=kind==='puddle'?1:2;scene.add(obj);
  const seeds=Array.from({length:n},(_,i)=>[1,2,3,4].map(k=>random(index*1024+i*4+k)));
  return {obj,draw(t){
   obj.visible=t>=e.start&&t<e.end;if(!obj.visible)return;
   const u=(t-e.start)/(e.end-e.start),s=e.size??1;
   for(let i=0;i<n;i++){
    const [a,b,c,d]=seeds[i],angle=a*2*Math.PI,x=Math.cos(angle),z=Math.sin(angle);
    const f=(u*(kind==='rain'?5:2)+d)%1,fade=Math.sin(f*Math.PI);
    temp.rotation.set(0,0,0);temp.position.set(0,0,0);
    if(flat){
     const ring=kind==='ripple',r=ring?(u+i/n)%1:1;
     temp.rotation.x=-Math.PI/2;temp.position.y=ring?.018:.007;
     temp.scale.set(r,ring?r:.69,1);
    }else if(kind==='splash'){
     const q=Math.max(0,Math.min(1,(u-.11*d)/(.60+.28*c))),r=(.5+.85*b)*q;
     temp.position.set(x*r,4*q*(1-q)*(.36+1.1*c),z*r);
     temp.scale.setScalar((.018+.032*d)*Math.sin(Math.PI*q)**.45);temp.scale.y*=1.6;
    }else if(kind==='rain'){
     temp.position.set((a-.5)*2+.07*f,1-f,(b-.5)*2);
     temp.scale.set(.0018,.027+c*.024,.0018);temp.rotation.z=.07;
    }else{
     const dust=kind==='dust',r=dust?f*b:.24*b;
     temp.position.set(x*r+.11*Math.sin(f*5+a*6),f*(dust?.3:1.3),z*r);
     temp.scale.setScalar(fade*(kind==='sparkle'?.045:(.09+.18*c)));if(kind==='sparkle')temp.scale.y*=2;
    }
    temp.position.multiplyScalar(s);temp.scale.multiplyScalar(s);temp.updateMatrix();obj.setMatrixAt(i,temp.matrix);
   }
   obj.instanceMatrix.needsUpdate=true;
  }};
 });
 return {
  // Sample after base locomotion on a fresh pose, before manual upper poses and grips.
  immerse(t,actors,owners){
   if(!pools.length)return;
   for(const layer of layers)layer.clear?.();
   for(const [id,{root,joints}] of actors){
    if(!root.visible)continue;
    const pos=root.position,h=root.scale.y;
    const clip=owners?.get(id)?.clip;
    // A jump adds height above the immersed baseline. Keep its arc intact.
    const base=clip&&(!clip.to||clip.position[1]===clip.to[1])?clip.position[1]:pos.y;
    let depth=0,zone;
    for(const e of pools){
     if(!active(e,t))continue;
     const [x,y,z]=e.position,r=e.size??1;
     const shore=r-Math.hypot(x-pos.x,z-pos.z);
     const d=e.depth*T.MathUtils.smoothstep(shore,0,Math.min(.7*r,1.7*h));
     if(d>depth&&base>=y-e.depth-.05&&base<=y+.16*h){depth=d;zone=e}
    }
    if(!zone)continue;
    const [x,y,z]=zone.position;
    const strength=T.MathUtils.smoothstep(depth/h,1.12,1.72);
    const bob=.055*Math.sin(t*3.6)*strength;
    const sub=Math.min(depth/h,1.48)-bob;
    // Preserve airborne paths and already authored bottom heights.
    const weight=1-T.MathUtils.smoothstep((base-y)/h,.06,.16);
    pos.y+=Math.min(0,y-sub*h-base)*weight;
    if(pos.y>y+.06*h)continue;
    const w=strength*weight;
    if(w){
     for(const side of ['left','right']){
      const sign=side==='left'?-1:1,beat=sign*Math.sin(5*t);
      const turn=(key,rx,rz=0)=>{
       const node=joints[side+key];if(!node)return;
       const q=node.quaternion.clone().setFromEuler(new T.Euler(rx,0,rz));
       node.quaternion.slerp(q,w);
      };
      turn('Leg',-.36+.44*beat,sign*.12);
      turn('Knee',.68-.32*beat);
      turn('Arm',-.66+.4*beat,sign*(1.05+.25*Math.cos(5*t)));
      turn('Elbow',-.55+.22*beat);
     }
    }
    const moving=owners?.get(id)?.owner==='stride';
    layers[rows.indexOf(zone)].wake(t,pos.x-x,pos.z-z,h,moving||w>.1);
   }
  },
  draw(t){
   let lights=0;
   for(const l of layers){
    l.draw(t);
    if(l.lamp)l.lamp.visible=l.obj.visible&&l.lamp.intensity>0&&lights++<4;
   }
  },
  dispose(){for(const {obj} of layers){
   scene.remove(obj);
   obj.traverse(o=>{o.dispose?.();o.geometry?.dispose();o.material?.dispose()});
  }}
 };
}

function mesh(parent,geometry,color,opacity=1){
 const mat=new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1});
 const m=new T.Mesh(geometry,mat);parent.add(m);return m;
}
function waterLayer(scene,e,active){
 const obj=new T.Group(),r=e.size??1;
 obj.name='Water';obj.position.fromArray(e.position);scene.add(obj);
 const surface=mesh(obj,new T.CircleGeometry(r,80),e.color??palette.water,.925);
 surface.rotation.x=-Math.PI/2;surface.renderOrder=1;
 const lines=Array.from({length:32},(_,i)=>{
  const a=i*2.4,d=Math.sqrt((i+.5)/32)*r*.91;
  const line=mesh(obj,new T.CircleGeometry(1,10),i%3?'#99f0ed':'#e0ffff',.48);
  line.rotation.x=-Math.PI/2;line.renderOrder=2;
  line.position.set(Math.cos(a)*d,.009,Math.sin(a)*d);
  return line;
 });
 const rings=new T.InstancedMesh(new T.RingGeometry(.945,1,36),new T.MeshBasicMaterial({color:0xd5ffff,transparent:true,opacity:.77,depthWrite:false}),62);
 rings.count=0;rings.frustumCulled=false;rings.renderOrder=3;obj.add(rings);
 const tmp=new T.Object3D();tmp.rotation.x=-Math.PI/2;
 return {obj,clear(){rings.count=0},wake(t,x,z,h,moving){
  const limit=r-Math.hypot(x,z);
  for(let i=0;i<2&&rings.count<62;i++){
   const f=(t*(moving?1.35:.52)+i*.5)%1;
   const radius=Math.min(limit,(.39+f*(moving?.68:.34))*h);
   if(radius<.08)continue;
   tmp.position.set(x,.017,z);tmp.scale.set(radius,radius,1);tmp.updateMatrix();
   rings.setMatrixAt(rings.count,tmp.matrix);
   rings.setColorAt(rings.count++,new T.Color().setScalar(.25+.75*Math.sin(Math.PI*f)));
  }
  rings.instanceMatrix.needsUpdate=true;
  if(rings.instanceColor)rings.instanceColor.needsUpdate=true;
 },draw(t){
  obj.visible=active(e,t);if(!obj.visible)return;
  lines.forEach((m,i)=>{
   const u=.5+.5*Math.sin(2.5*t+i*3.1);
   m.scale.set(r*(.022+.057*u),r*.0035,1);m.material.opacity=.1+.48*u;
  });
 }};
}

function fireLayer(scene,e,rows,active){
 const obj=new T.Group(),s=e.size??1,[x,y,z]=e.position;
 obj.name='Fire';obj.position.fromArray(e.position);obj.scale.setScalar(s);scene.add(obj);
 let wet=Infinity;
 for(const a of rows){
  const [ax,ay,az]=a.position;
  if(a.end<=e.start||a.start>=e.end||Math.hypot(ax-x,az-z)>(a.size??1))continue;
  if(a.type==='water'?y<=ay&&y>=ay-a.depth:a.type==='splash'&&Math.abs(y-ay)<.45*(a.size??1))
   wet=Math.min(wet,Math.max(a.start,e.start));
 }
 const lamp=new T.PointLight(0xff852f,0,4*s);lamp.position.y=.53;obj.add(lamp);
 const flames=Array.from({length:11},(_,i)=>{
  const g=new T.SphereGeometry(1,9,7),v=g.attributes.position;
  for(let j=0;j<v.count;j++){
   const h=(v.getY(j)+1)*.5,k=1.49-1.24*h;
   v.setXYZ(j,k*v.getX(j)+.66*h*h,h,k*v.getZ(j));
  }
  const m=mesh(obj,g,i===0?'#ffef98':i%2?e.color??palette.fire:'#ffbc32',.88);
  m.renderOrder=i%2?3:i?4:5;
  return m;
 });
 const motes=Array.from({length:e.count??24},(_,i)=>{
  const smoke=i%3===0;
  const m=mesh(obj,new T.IcosahedronGeometry(1,1),smoke?'#685f59':'#ffcd50',.8);
  m.renderOrder=5;return m;
 });
 return {obj,lamp,draw(t){
  obj.visible=active(e,t)&&t<wet+1.55;if(!obj.visible)return;
  const elapsed=t-e.start,after=t-wet;
  const power=wet===e.start?0:1-T.MathUtils.smoothstep(after,0,.28);
  lamp.intensity=power*s*s*(7+Math.sin(t*17)+.72*Math.sin(t*25));
  flames.forEach((m,i)=>{
   m.visible=power>0;
   const a=2.4*i,r=.099*Math.sqrt(i),u=Math.sin(11*t+i*7);
   m.position.set(r*Math.cos(a),-.035,r*Math.sin(a));
   m.rotation.set(.12*Math.sin(t*6+i),a,.23*u);
   m.scale.set(.185,(i%2?.68:.41)+.42*(1-i/11)+.17*u,.19).multiplyScalar(power);
  });
  motes.forEach((m,i)=>{
   const smoke=i%3===0,f=(elapsed*(smoke?.72:1.4)+random(i))%1;
   const steam=after>=0;
   m.visible=smoke||power>0;
   const a=i*2.4,r=.13+f*.28;
   m.position.set(r*Math.cos(a)+.16*Math.sin(4*f+t),.42+1.65*f,r*Math.sin(a));
   if(smoke)m.material.color.set(steam?'#f4fbff':'#685f59');
   m.material.opacity=Math.sin(f*Math.PI)*(smoke?(steam?.42:.17):power)*(1-T.MathUtils.smoothstep(after,.48,1.55));
   m.scale.setScalar(smoke?.09+f*.26:.017);if(!smoke)m.scale.y*=2.7;
  });
 }};
}
