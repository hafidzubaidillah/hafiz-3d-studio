import * as T from 'three';
import {hafizChibi} from './engine/hafiz-chibi.js?v=5.3.48';
import {registry} from './engine/registry.js?v=5.3.46';
const $=id=>document.getElementById(id), stage=$('stage'), select=$('who'),range=$('deg'),run=$('run');
const r=new T.WebGLRenderer({antialias:true,alpha:true}), scene=new T.Scene(),cam=new T.OrthographicCamera(-6,6,6,-6,.1,50);
cam.position.z=15;
scene.add(new T.HemisphereLight(0xfff7ef,0xe2deff,2.06));
for(const [x,y,z,v,col] of [[-4,6,5,2.18,0xffeedf],[4,3,-2,2.8,0xbfeaff],[2,1,4,.52,0xffffff]]){
 const light=new T.DirectionalLight(col,v);light.position.set(x,y,z);scene.add(light);
}
const ctx=stage.getContext('2d');
let active=-1,angle=180,playing=false,req=0,last=0,drag=null;
const actors=registry.map((c,i)=>{
 select.add(new Option(c.name,i));
 const a=hafizChibi('default',i?c:null);a.pose(0,'idle','neutral');a.secondary(0,'idle');a.face('neutral',0,1.1);a.joints.head.rotation.set(0,0,0);
 scene.add(a.root);return a;
});
function layout(){
 const grid=active<0,w=grid?1440:960,h=grid?1440:1120;
 stage.width=w;stage.height=h;const factor=innerWidth<700?.6:1;r.setSize(w*factor,h*factor,false);
 const y=grid?6.48:2.16;
 Object.assign(cam,{top:y,bottom:-y,left:-y*w/h,right:y*w/h});cam.updateProjectionMatrix();
 actors.forEach(({root},i)=>{root.visible=grid||i===active;root.position.set(grid?(i%4-1.5)*3.24:0,(grid?(1-Math.floor(i/4))*4.32:0)-1.56,0)});
 draw(angle)
}
function draw(deg){
 angle=(deg%360+360)%360;range.value=angle;$('value').textContent=Math.round(angle)%360+'°';
 const grid=active<0,w=stage.width,h=stage.height,cw=w/(grid?4:1),ch=h/(grid?3:1);
 ctx.fillStyle='#152038';ctx.fillRect(0,0,w,h);
 actors.forEach(({root},i)=>{
  if(!root.visible)return;
  root.rotation.y=angle*Math.PI/180;
  const x=grid?i%4*cw:0,y=grid?Math.floor(i/4)*ch:0;
  ctx.save();ctx.translate(x,y);const fill=ctx.createLinearGradient(0,0,0,ch);
  fill.addColorStop(0,i===0?'#9ae3de':'#d5e2f5');fill.addColorStop(1,i===0?'#e3fcf7':'#f9f9ff');
  ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(6,6,cw-12,ch-12,22);ctx.fill();
  ctx.translate(cw*.5,ch*.861);ctx.scale(cw*.33,ch*.048);
  const shadow=ctx.createRadialGradient(0,0,0,0,0,1);shadow.addColorStop(0,'#22314655');shadow.addColorStop(1,'#26487500');
  ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();
  ctx.fillStyle='#16243d';ctx.font='bold '+(grid?26:54)+'px sans-serif';ctx.textAlign='center';ctx.fillText(registry[i].name,x+cw/2,y+ch*.954);
 });
 r.render(scene,cam);ctx.drawImage(r.domElement,0,0,w,h);
}
function tick(t){if(!playing)return;draw(angle+Math.min(100,t-last)*.04);last=t;req=requestAnimationFrame(tick)}
function pause(){cancelAnimationFrame(req);playing=false;run.textContent='▶ Putar'}
run.onclick=()=>{if(playing)return pause();playing=true;run.textContent='Ⅱ Jeda';last=performance.now();req=requestAnimationFrame(tick)};
select.onchange=()=>{active=Number(select.value);layout()};
let queued=0,requested=0;
function schedule(deg){
 requested=deg;
 if(!queued)queued=requestAnimationFrame(()=>{queued=0;draw(requested)});
}
range.oninput=()=>{pause();draw(+range.value)};
document.querySelectorAll('[data-angle]').forEach(el=>el.onclick=()=>{pause();draw(+el.dataset.angle)});
stage.onpointerdown=e=>{pause();drag=[e.clientX,angle];stage.setPointerCapture(e.pointerId)};
stage.onpointermove=e=>{if(drag)schedule(drag[1]+(e.clientX-drag[0])*360/stage.clientWidth)};
stage.onlostpointercapture=()=>drag=null;
layout();
