"""Blender 4.3. X right, Y forward, Z up. Distances in metres."""
import bpy as b, bmesh, sys, os
from math import *
from mathutils import Vector, Matrix
from pathlib import Path
out=Path(__file__).resolve().parent
V=Vector
X=(1,0,0)
def mat(name,hexcode,metal=0,rough=.4,alpha=1):
 m=b.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF').inputs
 c=tuple((i/255)**2.2 for i in bytes.fromhex(hexcode))+(1,)
 for key,val in [('Base Color',c),('Metallic',metal),('Roughness',rough),('Alpha',alpha)]:p[key].default_value=val
 if name in ('Headlight','Brake','Signal'):
  p['Emission Color'].default_value=c;p['Emission Strength'].default_value=.6
 return m

def put(n,pos,data=None,par=None):
 o=b.data.objects.new(n,data);sc.collection.objects.link(o)
 o.parent=par or parent;o.location=V(pos)-(o.parent.matrix_world.translation if o.parent else V())
 if data is None:b.context.view_layer.update()
 return o
def shape(n,p,m,bm,bev=0,smooth=True):
 if bev:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bev,segments=3 if parent and root.name=='avanza' else 4,affect='EDGES',clamp_overlap=True)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 for f in bm.faces:f.smooth=smooth
 for e in bm.edges:
  if e.calc_face_angle(0)>.68:e.smooth=False
 me=b.data.meshes.new(n);bm.to_mesh(me);bm.free();me.materials.append(m)
 o=put(n,p,me)
 if bev:o.modifiers.new('Finish','WEIGHTED_NORMAL').keep_sharp=True
 return o
def box(p,d,m,r=.01,n='Panel',rot=(0,0,0)):
 bm=bmesh.new();bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Diagonal(V(d).to_4d()))
 o=shape(n,p,m,bm,min(min(d)*.47,r));o.rotation_euler=rot;return o
def egg(p,d,m,n='Shell',rot=(0,0,0)):
 bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=24 if root.name=='avanza' else 32,v_segments=12 if root.name=='avanza' else 16,radius=1,matrix=Matrix.Diagonal(V(d).to_4d()))
 o=shape(n,p,m,bm);o.rotation_euler=rot;return o
def rod(a,c,r,m,n='Bar',end=None):
 u=V(c)-V(a);bm=bmesh.new()
 bmesh.ops.create_cone(bm,cap_ends=True,segments=16 if root.name=='avanza' else 24,radius1=r,radius2=end or r,depth=u.length)
 o=shape(n,(V(a)+V(c))/2,m,bm);o.rotation_euler=u.to_track_quat('Z','Y').to_euler();return o
def loft(n,rows,m,r=0):
 bm=bmesh.new();vs=[[bm.verts.new(p) for p in row] for row in rows]
 for a,c in zip(vs,vs[1:]):
  for i in range(len(a)):bm.faces.new([a[i-1],a[i],c[i],c[i-1]])
 bm.faces.new(vs[0]);bm.faces.new(vs[-1])
 return shape(n,(0,0,0),m,bm,r)
def strip(n,pts,x,w,m,r=.004):
 return loft(n,[[(a,y,z) for y,z in pts] for a in (x-w/2,x+w/2)],m,r)
def ring(p,r,t,w,m,n='Ring'):
 bm=bmesh.new();rows=[]
 for i in range(56):
  a=i*pi/28;row=[]
  for j in range(16):
   k=j*pi/8
   f=lambda u:copysign(abs(u)**.65,u)
   rr=r+t*f(cos(k));row.append(bm.verts.new((w*f(sin(k)),rr*cos(a),rr*sin(a))))
  rows.append(row)
 for i,a in enumerate(rows):
  c=rows[i-1]
  for j in range(16):bm.faces.new([a[j-1],a[j],c[j],c[j-1]])
 shape(n,p,m,bm)
def key(o,i,t,a):
 o.rotation_euler[i]=a;o.keyframe_insert('rotation_euler',frame=1+24*t)
def hinge(n,p,i,a):
 o=put(n,p)
 for t,u in [(0,0),(3,0),(4,1),(5,1),(6,0)]:key(o,i,t,a*u)
 return o
def wheel(x,y,r,w,front,side):
 global parent
 p=V((x,y,r));old=parent
 if front and car:
  parent=put('Steer_'+side,p)
  for t,a in [(0,0),(2,0),(3,.29),(5,.29),(6,0)]:key(parent,2,t,a)
 parent=put('Wheel_'+side,p)
 for i in range(145):key(parent,0,i/24,-2*pi*min(1,i/48))
 def disc(x1,x2,rad,m):rod(p+V(X)*x1,p+V(X)*x2,rad,m,'Hub')
 R=.2032 if root.name=='avanza' else r*(.73 if not truck else .61)
 ring(p,(r+R)/2,(r-R)/2,w,rubber,'Tyre')
 ring(p,R,.011,w*.94,silver)
 disc(-.026,.026,R*.79,metal)
 disc(-w,w,.049,dark)
 for s in [-1,1]:
  if car and s*x<0:continue
  d=s*w*.89
  ring(p+V(X)*d,R*.92,.005,.006,paint if sport else dark)
  for j in range(10 if car else 6):
   a=j*2*pi/(10 if car else 6)
   box(p+V((d,R*.55*sin(a),R*.55*cos(a))),(.024,.038,R*.93),silver if (j%2 or not sport) and (root.name!='avanza' or j%2) else dark,.007,'Spoke',(-a+.11,0,0))
   discpos=p+V((d*.72,R*.66*sin(a),R*.66*cos(a)))
   rod(discpos-V(X)*.009,discpos+V(X)*.009,.009,dark)
  disc(d,d+s*.02,.045,silver)
  for j in range(5):
   a=j*2*pi/5;pt=p+V((d+s*.02,.03*cos(a),.03*sin(a)))
   rod(pt,pt+V(X)*s*.005,.006,dark)
 parent=old
 box((x+w*.53*(1 if x>=0 else -1),y-.11,r),(.04,.05,.12),red,.015,'Caliper')
def cabinSeat(x,y,h):
 box((x,y,h-.06),(.52,.48,.12),seat,.056,'Cushion')
 box((x,y-.23,h+.25),(.52,.14,.58),seat,.06,'Back',(.16,0,0))
 box((x,y-.29,h+.62),(.29,.14,.19),seat,.059,'Headrest')
 for a in [-.197,.197]:box((x+a,y-.166,h+.25),(.092,.084,.49),dark,.035,'Bolster',(.16,0,0))
 put('SeatTarget',(x,y,h))

def auto():
 global parent
 L,W,H,F,B,R,base,front,back,roofF,roofB,chair,h=(
 (2.1,.835,1.91,1.34,-.865,.285,1.12,1.96,.61,1.58,.66,1.12,.85) if truck else
 (2.19,.925,1.31,1.26,-1.21,.332,.84,.88,-1.44,.07,-.78,-.25,.40) if sport else
 (2.195,.865,1.70,1.34,-1.41,.311,1.035,1.50,-2.04,.79,-1.87,.25,.58))
 for s in (-1,1):
  for f,y in [(True,F),(False,B)]:wheel(s*(W-.126),y,R,.105,f,('Front' if f else 'Rear')+str(s))
 box((0,0,.29),(1.15,2*L-.26,.16),dark,.065,'Chassis')
 rear=.60 if truck else -L
 # Continuous fenders follow both arches. Leave the door openings empty.
 A=R+.049
 def top(y):
  return base-max(0,y-front)**1.6*(.106 if sport else .21) - (.065*max(0,-y-1.6))
 def floor(y):
  d=min(abs(y-F),abs(y-B))
  return R+sqrt(max(0,A*A-d*d)) if d<=A else .205
 def span(a,c):
  return sorted(set([a,c]+[v for v in [B,F,front,back]+[y+A*cos(i*pi/28) for y in (F,B) for i in range(29)]+[y+j*(A+.015) for y in (F,B) for j in [-1,1]] if a<v<c]))
 def wid(y):return W-(.205 if sport else .132)*(max(0,abs(y)-L+.61)/.61)**2
 def panel(a,c,name):
  rows=[]
  for y in span(a,c):
   w=wid(y);z=top(y);v=floor(y)
   rows.append([(u*w,y,v+(z-v)*t+(.073*exp(-((abs(y)-1.28)/.56)**2) if sport and abs(u)>.7 and t>.9 else 0)) for u,t in [(-.94,0),(.94,0),(1,.23),(1,.80),(.97,.94),(.82,.995),(0,1.02),(-.82,.995),(-.97,.94),(-1,.80),(-1,.23)]])
  loft(name,rows,paint,.009)
 df=F-A-.04 if not truck else 1.79
 db=.69 if truck else (-.80 if sport else -1.01)
 panel(df,L,'Hood');panel(rear,db,'Tail')
 box((0,(db+df)/2,.295),(W*1.89,df-db,.15),dark,.04,'Floor')
 box((0,(roofF+roofB)/2,H-.04),(W*1.74,roofF-roofB+.13,.10),paint,.048,'Roof')
 def window(y,a):
  angle=atan2(y-a,H-.09-base)
  box((0,(y+a)/2,(H-.09+base)/2),(W*1.70,.028,hypot(y-a,H-.09-base)),glass,.012,'Glass',(angle,0,0))
  for s in (-1,1):rod((s*W*.877,y,base),(s*W*.833,a,H-.05),.046,paint,'Pillar')
 window(front,roofF);window(back,roofB)
 y=min(front-.07,df+.08)
 box((0,y,base-.113),(W*1.83,.27,.21),dark,.061,'Dashboard')
 for x in [-.6,-.19,.19,.6]:box((x,y-.14,base-.10),(.124,.021,.055),metal)
 box((0,y-.15,base-.083),(.28,.026,.157),black)
 box((0,y-.167,base-.083),(.24,.009,.119),screen)
 for x in (-.39,.39):
  cabinSeat(x,chair,h)
  if not sport and not truck:
   for cy in [-.65,-1.49]:cabinSeat(x,cy,h+.02)
 yy=chair+.44
 rod((.39,y,base-.19),(.39,yy,base-.095),.05,dark)
 parent=put('SteeringWheel',(.39,yy,base-.095))
 for t,u in [(0,0),(2,0),(3,1),(5,1),(6,0)]:key(parent,1,t,-u)
 for j in range(36):
  def pt(i):return (.39+.16*cos(i*pi/18),yy,base-.095+.16*sin(i*pi/18))
  rod(pt(j),pt(j+1),.016,black)
  if j in (0,18,27):rod((.39,yy,base-.095),pt(j),.022,metal)
 egg((.39,yy,base-.095),(.066,.035,.055),dark)
 parent=root
 for s in [-1,1]:
  for i,(u,v) in enumerate([(db,df)] if sport or truck else [(-.12,df),(db,-.12)]):
   mid=(u+v)/2
   parent=hinge('Door_'+str(s)+'_'+str(i),(s*W*.98,v,base),2,s*1.02)
   pts=span(u+.006,v-.006)
   loft('DoorSkin',[[(s*W*a,y,floor(y)+(base-floor(y))*k) for a,k in [(.88,0),(.954,0),(1,.22),(1,.83),(.974,1),(.87,1)]] for y in pts],paint)
   box((s*(W+.006),u+.16,base-.091),(.035,.168,.041),silver,.016,'Handle')
   box((s*W*.994,mid,base-.17),(.014,v-u-.02,.014),metal)
   tip=min(v,roofF)
   if tip>u:
    p=[(s*W*.936,u+.016,base),(s*W*.936,v-.01,base),(s*W*.848,tip-.012,H-.07),(s*W*.848,u+.016,H-.07)]
    loft('Window',[[(x+d,y,z) for x,y,z in p] for d in (-.009,.009)],glass)
    for j in range(4):rod(p[j-1],p[j],.021,black,'Seal')
   if not i:
    rod((s*W*.95,v-.09,base),(s*(W+.11),v-.15,base+.088),.028,dark)
    egg((s*(W+.103),v-.15,base+.10),(.134,.076,.067),paint,'Mirror')
    egg((s*(W+.103),v-.197,base+.10),(.11,.035,.048),silver)
   parent=root
  for a,c,e,f in [(back,db,roofB,db),(df,front,min(df,roofF),roofF)]:
   if c-a>.04 and not truck:loft('QuarterGlass',[[(s*W*.924+d,a,base),(s*W*.924+d,c,base),(s*W*.838+d,f,H-.073),(s*W*.838+d,e,H-.073)] for d in (-.012,.012)],glass)
  if truck:box((s*W*.89,.638,1.411),(.071,.111,.777),paint,.02)
  box((s*W*.963,0,.215),(.069,1.65,.10),dark,.027,'Sill')
  for cy in [F,B]:
   if truck and cy==B:continue
   for j in range(24):
    def rim(i):return (s*W*.97,cy+A*cos(i*pi/24),R+A*sin(i*pi/24))
    rod(rim(j),rim(j+1),.015,metal,'Arch')
 if truck:
  box((0,-.79,.80),(1.66,2.55,.098),paint,.02,'Bed')
  for j in range(-8,9):box((j*.089,-.79,.85),(.046,2.47,.018),metal)
  for s in (-1,1):
   box((s*.807,-.79,1.016),(.063,2.55,.36),paint)
   for j in range(3):box((s*.837,-.79,.914+j*.10),(.018,2.45,.029),silver)
   for j in range(5):box((s*.848,-1.97+j*.59,1.016),(.028,.057,.38),paint)
   box((s*.713,.52,1.31),(.041,.05,1.01),metal)
  box((0,.52,1.80),(1.47,.05,.046),metal)
  parent=hinge('Tailgate',(0,-2.05,.86),0,1.48)
  box((0,-2.05,1.019),(1.55,.076,.34),paint)
  for x in [-.59,.59]:box((x,-2.09,.921),(.16,.045,.041),dark)
  parent=root
  box((0,-2.00,.68),(1.59,.224,.177),paint)
 z=top(L)-.124
 box((0,L-.025,.341),(1.54,.173,.257),black if truck else paint,.064,'Bumper')
 box((0,L+.032,.221),(1.50,.113,.057),dark,.025,'Splitter')
 if truck:
  box((0,L+.018,z),(.835,.073,.155),black,.019,'UpperGrille')
  for j in [-1,1]:box((0,L+.06,z+j*.039),(.825,.02,.012),metal)
  box((0,L+.026,.484),(1.48,.112,.176),dark,.04)
  box((0,L+.032,.655),(1.52,.081,.167),black,.025)
 if not sport and not truck:
  box((0,L+.031,z),(.86,.082,.067),black,.02)
  box((0,L+.072,z+.024),(.864,.016,.013),silver)
  for j in [-1,1]:rod((j*.36,L+.059,.617),(j*.54,L+.071,.264),.026,metal)
 if sport:
  for j in [-1,1]:
   loft('AirScoop',[[(j*x,y,h) for x,h in [(.373,.292),(.67,.273),(.741,.451),(.478,.414)]] for y in (L+.029,L+.089)],black,.01)
   rod((j*.421,L+.046,.562),(j*.702,L-.41,.687),.033,paint,'Brow')
   rod((j*.314,L+.042,.55),(j*.61,front,.877),.017,paint,'Crease')
   egg((j*.552,-L-.02,.704),(.214,.047,.075),black)
   box((j*.921,-.531,.461),(.018,.125,.27),dark,.007,'SideVent',(-.44,0,0))
 for j in [-1,1]:
  rod((j*.08,front-.008,base+.03),(j*.603,front-.047,base+.066),.009,black,'Wiper')
  box((j*.513,-L-.029,.627 if truck else .344),(.24,.028,.029),red)
 
 for j in range(6):
  box((0,L+.074,.315+.057*j),(.65 if truck or sport else 1.04-j*.079,.045,.051),black,.012,'Intake')
  box((0,L+.101,.326+.057*j),(.64 if truck or sport else 1.032-j*.079,.012,.01),metal)
 if not truck:box((0,-L,.31),(1.48,.103,.17),dark,.035)
 for s in [-1,1]:
  box((s*.54,L+.024,z),(.369,.071,.129),dark,.033,'Bezel')
  for i in range(3):egg((s*(.46+.075*i),L+.063,z),(.036,.018,.035),led,'Lens')
  box((s*.54,L+.071,z+.046),(.32,.02,.014),led)
  box((s*.689,L+.064,z-.021),(.047,.018,.047),amber)
  if not truck:
   if not sport:box((s*.597,L+.045,.399),(.24,.053,.155),black,.019)
   if not sport:egg((s*.616,L+.069,.399),(.042,.016,.042),led)
   rod((s*.556,-L+.1,.271),(s*.556,-L-.096,.271),.051,silver)
   rod((s*.556,-L-.085,.271),(s*.556,-L-.098,.271),.04,black)
  rz=.68 if truck else base-.144
  box((s*.555,-L-.009,rz),(.378,.051,.099),red,.024,'TailLamp')
  box((s*.685,-L-.04,rz),(.086,.011,.056),amber)
  box((s*.518,-L-.039,rz),(.198,.014,.016),led)
 if sport:box((0,-2.076,.866),(1.54,.212,.063),paint,.03,'Lip')
 for s in (-1,1):
  level=.683 if truck and s<0 else .449
  box((0,s*(L+.062),level),(.39,.112,.121),dark,.008,'Bracket')
  box((0,s*(L+.124),level),(.388,.018,.126),black,.009,'Plate')

def moto():
 global parent
 F=.69 if sport else .625;R=.31 if sport else .251
 wheel(0,-F,R,.084,False,'Rear')
 steer=put('Steer_Front',(0,F,R))
 for t,u in [(0,0),(2,0),(3,1),(5,1),(6,0)]:key(steer,2,t,.29*u)
 parent=steer
 wheel(0,F,R,.063,True,'Front')
 parent=root
 for s in [-1,1]:
  rod((s*.108,-F,R),(s*.108,-.061,.37),.039,metal)
  rod((s*.098,-F+.03,R),(s*.108,-.446,.66),.028,silver)
  for i in range(10):egg((s*.098,-F+.035+.014*i,R+.041+i*.022),(.039,.039,.012),red)
  parent=steer
  rod((s*.087,F,R),(s*.087,F-.17,.869),.025,silver)
  rod((s*.087,F-.09,.58),(s*.087,F-.17,.867),.031,gold)
  parent=root
  rod((s*.085,-.13,.37),(s*.215,-.13,.37),.021,black,'FootTarget')
 parent=steer
 rows=[]
 for i in range(33):
  a=(i-16)*.068
  rows.append([(x,F+sin(a)*(R+h),R+cos(a)*(R+h)) for x,h in [(-.09,.024),(-.09,.052),(-.06,.07),(0,.076),(.06,.07),(.09,.052),(.09,.024),(0,.05)]])
 loft('Fender',rows,paint)
 parent=root
 egg((0,-.24,.37),(.166,.247,.157) if sport else (.142,.164,.098),metal,'Motor')
 for i in range(9 if sport else 0):box((0,-.134,.369+.019*i),(.314,.201,.009),silver)
 for s in [-1,1]:rod((s*.128,-.244,.37),(s*.184,-.244,.37),.101,dark)
 rod((.129,-.10,.24),(.188,-.778,.431),.049,dark,'Exhaust',.089)
 rod((.189,-.758,.423),(.19,-.79,.434),.06,silver)
 rod((.19,-.786,.434),(.19,-.795,.437),.044,black)
 egg((.24,-.547,.371),(.051,.229,.066),silver,'Shield',(-.273,0,0))
 if sport:
  strip('Tail',[(-.964,.926),(-.60,.731),(-.24,.621),(.03,.708),(-.54,.892)],0,.316,paint,.028)
  egg((0,.158,.773),(.221,.297,.174),paint,'Tank',(-.16,0,0))
  strip('Fairing',[(-.16,.221),(.31,.206),(.401,.531),(.724,.784),(.51,.921),(.191,.804),(-.146,.533)],0,.363,dark,.032)
  for s in [-1,1]:
   strip('Blade',[(.048,.721),(.811,.766),(.602,.92),(.38,.916)],s*.185,.086,paint,.014)
   strip('Accent',[(-.094,.246),(.263,.211),(.412,.57),(.164,.341)],s*.184,.036,paint)
   for j in range(5):box((s*.19,.24+j*.026,.621),(.012,.014,.067),black,.003,'Vent',(-.41,0,0))
   egg((s*.104,.766,.825),(.081,.042,.028),led,'Lens',(-.23,s*.23,0))
  egg((0,.731,.808),(.177,.077,.054),black)
  egg((0,.573,.969),(.183,.038,.191),glass,'Windshield',(.793,0,0))
  egg((0,-.214,.805),(.156,.219,.062),seat,'Saddle')
  egg((0,-.583,.889),(.131,.177,.054),seat,'Pillion')
  put('SeatTarget',(0,-.214,.865));put('PassengerTarget',(0,-.583,.94))
 else:
  box((0,-.32,.437),(.382,.397,.337),seat,.095)
  box((0,0,.226),(.381,.876,.14),paint,.066,'Step')
  box((0,.064,.305),(.374,.628,.041),seat,.019,'Mat')
  box((0,-.202,.461),(.355,.198,.321),seat,.082)
  egg((0,-.524,.588),(.256,.404,.148),paint,'Apron')
  egg((0,-.471,.716),(.209,.41,.093),seat,'Saddle',(-.063,0,0))
  put('SeatTarget',(0,-.288,.793));put('PassengerTarget',(0,-.66,.819))
  strip('Legshield',[(.225,.202),(.394,.255),(.571,.792),(.427,.946),(.298,.799)],0,.345,paint,.051)
  egg((0,.472,.771),(.204,.132,.181),paint)
  egg((0,.56,.83),(.137,.054,.145),silver,'Rim',(.534,0,0))
  egg((0,.583,.847),(.116,.051,.118),led,'Headlamp',(.534,0,0))
  for s in (-1,1):
   egg((s*.163,.525,.713),(.037,.055,.063),amber)
   rod((s*.196,-.432,.679),(s*.167,-.852,.695),.009,silver)
   rod((s*.167,-.852,.695),(0,-.911,.72),.012,metal)
 y=.411 if sport else .368;z=.924 if sport else 1.014
 rod((0,.478,.818),(0,y,z),.044,dark)
 parent=steer
 parent=put('Handlebar',(0,y,z))
 box((0,y+.02,z),(.292,.174,.095),dark if sport else paint,.047,'Dash')
 egg((0,y-.052,z+.031),(.089,.057,.031),screen,'Speedometer',(-.66,0,0))
 for s in (-1,1):
  rod((0,y,z),(s*.337,y-.071,z),.018,silver)
  rod((s*.212,y-.045,z),(s*.339,y-.071,z),.023,rubber,'Grip')
  put('HandTarget',(s*.273,y-.057,z))
  rod((s*.181,y,z),(s*.317,y-.015,z),.008,silver,'Lever')
  rod((s*.159,y,z),(s*.313,y+.063,z+.152),.009,metal)
  egg((s*.313,y+.063,z+.152),(.077,.027,.061),dark,'Mirror')
  egg((s*.313,y+.046,z+.152),(.061,.019,.05),silver)
 parent=root
 yy=-.918
 box((0,yy+.073,.853 if sport else .601),(.28,.117,.08),dark,.032)
 egg((0,yy,.882 if sport else .611),(.092,.043,.061),red,'Brake')
 rod((0,-.691,.702),(0,-.935,.46),.025,black)
 box((0,-.934,.459),(.264,.02,.113),black,.009,'Plate',(-.26,0,0))
 for s in [-1,1]:egg((s*.12,yy+.032,.811 if sport else .597),(.037,.047,.034),amber)

exec((out/'scoopy.py').read_text())
exec((out/'ninja.py').read_text())
exec((out/'avanza.py').read_text())

def build(k):
 global sc,parent,root,paint,dark,metal,seat,silver,gold,rubber,led,red,amber,screen,glass,black,car,sport,truck
 b.ops.wm.read_factory_settings(use_empty=True);sc=b.context.scene
 sc.render.fps=24;sc.frame_start=1;sc.frame_end=145
 parent=None;parent=root=put(k,(0,0,0))
 sport=k in ('supra','ninja');truck=k=='carry';car=k in ('avanza','supra','carry')
 paint=mat('Paint',dict(scoopy='338779',ninja='72dc18',avanza='6484ac',supra='ce2039',carry='ebefef')[k],.46,.215)
 black=mat('Onyx','131821');dark=mat('Graphite','29313c',.3)
 rubber=mat('Rubber','191b22',0,.68);metal=mat('Steel','505967',.68,.27)
 silver=mat('Alloy','c2cbd1',.79,.218);gold=mat('Fork','d59c41',.69)
 seat=mat('Seat','753d28' if k=='scoopy' else '3b4251',0,.67)
 led=mat('Headlight','d4f6ff');red=mat('Brake','e51727');amber=mat('Signal','ff8b14')
 screen=mat('Display','248bad');glass=mat('Glass','163451',.29,.132,.72)
 (avanza if k=='avanza' else scoopy if k=='scoopy' else auto if car else ninja)()
 sc.frame_set(1)
 b.ops.export_scene.gltf(filepath=str(out/(k+'.glb')),export_apply=True,export_extras=True,export_animation_mode='SCENE',export_frame_range=True,export_force_sampling=True)

 stage(k)

def stage(k):
 global parent
 parent=None
 sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=False
 sc.world=b.data.worlds.new('Softbox');sc.world.color=(.43,.49,.57)
 box((0,0,-.055),(200,200,.1),mat('Floor','b6c4d2'),.01)
 for a,e,w in [((4,3,6),530,4),((-4,1,4),360,3),((1,-5,4),450,3)]:
  l=b.data.lights.new('Soft','AREA');l.energy=e;l.shape='DISK';l.size=w
  put('Light',a,l).rotation_euler=(-V(a)).to_track_quat('-Z','Y').to_euler()
 cam=sc.camera=put('Camera',(0,0,0),b.data.cameras.new('Studio'));cam.data.lens=53
 sc.render.resolution_percentage=100;sc.render.resolution_x=720;sc.render.resolution_y=480
 sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=92
 for i,(a,f) in enumerate([((-1,1.18,.46),1),((1,-1,.42),1),((-1,.01,.16),49),((1,.83,.69),97)]):
  target=V((0,0,(.76 if not sport else .6) if car else .55))
  cam.location=target+V(a).normalized()*(8.6 if car else 3.96)
  cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
  sc.frame_set(f);sc.render.filepath=str(out/(k+str(i)+'.jpg'))
  if not i:b.ops.wm.save_as_mainfile(filepath=str(out/(k+'.blend')))
  if k in ('ninja','scoopy','avanza'):break
  b.ops.render.render(write_still=True)
for k in sys.argv[sys.argv.index('--')+1:]:build(k)
