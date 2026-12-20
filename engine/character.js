import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export function character(style={}){const root=new T.Group(),skin=0xdca77d,hair=style.hair??0x28252b,cloth=style.shirt??0x526b91;function mesh(p,g,c,x,y,z){const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.8}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}function ball(p,c,x,y,z,a,b,d){const m=mesh(p,new T.SphereGeometry(1,32,24),c,x,y,z);m.scale.set(a,b,d);return m}function box(p,c,x,y,z,a,b,d){return mesh(p,new T.BoxGeometry(a,b,d),c,x,y,z)}function joint(p,x,y,z){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}ball(root,cloth,0,1.35,0,.43,.52,.28);const head=joint(root,0,2.15,0);ball(head,skin,0,0,0,.52,.49,.44);ball(head,hair,0,.25,-.04,.54,.3,.46);for(let i=0;i<5;i++)ball(head,hair,-.36+i*.18,.25,.27,.16,.17,.19);const eyes=[];for(const x of [-.18,.18]){eyes.push(ball(head,0x25242a,x,.01,.416,.055,.075,.025));ball(head,skin,x*2.8,-.04,0,.09,.13,.09)}const mouth=ball(head,0x733d39,0,-.19,.405,.1,.025,.025);const arms=[],legs=[],elbows=[],knees=[],hands=[];
for(const s of [-1,1]){
const a=joint(root,s*.48,1.65,0);arms.push(a);
if(style.articulated){ball(a,cloth,0,-.14,0,.14,.19,.15);const e=joint(a,0,-.29,0);elbows.push(e);ball(e,cloth,0,-.09,0,.137,.18,.145);const h=joint(e,0,-.28,0);hands.push(h);ball(h,skin,0,0,0,.13,.15,.13)}
else{ball(a,cloth,0,-.25,0,.14,.32,.15);ball(a,skin,0,-.57,0,.13,.15,.13)}
const l=joint(root,s*.21,.95,0);legs.push(l);
if(style.articulated){ball(l,0x303744,0,-.19,0,.17,.25,.17);const k=joint(l,0,-.41,0);knees.push(k);ball(k,0x303744,0,-.16,0,.16,.23,.16);box(k,0x22252c,0,-.41,.08,.34,.19,.48)}
else{ball(l,0x303744,0,-.35,0,.17,.4,.17);box(l,0x22252c,0,-.82,.08,.34,.19,.48)}
}
const joints={root,head,leftArm:arms[0],rightArm:arms[1],leftLeg:legs[0],rightLeg:legs[1],mouth};
if(style.articulated)Object.assign(joints,{leftElbow:elbows[0],rightElbow:elbows[1],leftKnee:knees[0],rightKnee:knees[1],leftHand:hands[0],rightHand:hands[1]});
function face(expression='neutral',level=0,t=0){
const blink=t%4<.12?.15:1;
mouth.scale.x=expression==='happy'?.145:expression==='worried'||expression==='sad'?.075:.1;
mouth.scale.y=level>0?.025+.09*level:expression==='surprised'?.08:expression==='happy'?.035:.025;
const eyeY=expression==='surprised'?.10:expression==='happy'?.055:expression==='sad'?.058:.075;
for(const eye of eyes)eye.scale.y=eyeY*blink;
}
return {root,joints,face,pose(t,motion,expression='neutral',level=0){
const walk=motion==='walk',wave=motion==='wave',talk=motion==='talk';
root.position.y=walk?.035*Math.abs(Math.sin(t*7)):0;
for(let i=0;i<2;i++){const s=i?1:-1;legs[i].rotation.x=walk?s*.5*Math.sin(t*7):0;arms[i].rotation.x=walk?-s*.4*Math.sin(t*7):talk?.15*Math.sin(t*4):0;arms[i].rotation.z=wave&&i===1?2.1+.25*Math.sin(t*6):s*.08}
head.rotation.y=.08*Math.sin(t*1.7);face(expression,talk?level:0,t);
}}}
