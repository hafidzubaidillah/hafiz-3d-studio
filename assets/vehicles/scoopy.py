# Geometry built using the primitives in build.py. Right = +X, nose = +Y.
def scoopy():
 global parent
 F=.6255;R=.2424
 green=mat('PrestigeGreen','355e4c',.38,.305)
 trim=mat('Bottle','234337',.34,.32)
 saddle=mat('Nappa','684739',0,.52)
 cocoa=mat('Espresso','392b26',0,.57)
 thread=mat('Welt','b28b70',.05,.58)
 ivory=mat('Pinstripe','cbd6bf',.22,.32)
 chrome=mat('Polish','dde1df',.69,.18)
 pearl=mat('Satin','c7cecd',.36,.31)
 lens=mat('Crystal','c0d5da',.12,.14,.28)
 dial=mat('LCD','92b1aa',.07,.31)
 shadow=mat('Recess','090e11',.1,.55)
 sides=(-1,1)
 def interp(rows,n=5):
  out=[]
  for i,(a,b) in enumerate(zip(rows,rows[1:])):
   for j in range(n):
    u=j/n
    out.append([x+(y-x)*(3-2*u)*u*u+.5*u*(1-u)*((y-p)*(1-u)-(q-x)*u)
      for p,x,y,q in zip(rows[max(0,i-1)],a,b,rows[min(len(rows)-1,i+2)])])
  return out+[rows[-1]]
 def tube(name,pts,r,m,steps=3,count=8):
  line=list(map(V,interp(pts,steps)));rows=[];normal=None
  for j,p in enumerate(line):
   axis=(line[min(j+1,len(line)-1)]-line[max(j-1,0)]).normalized()
   if normal is None:normal=axis.orthogonal()
   side=axis.cross(normal).normalized();normal=side.cross(axis).normalized()
   rows.append([p+r*(normal*cos(2*pi*i/count)+side*sin(2*pi*i/count)) for i in range(count)])
  return loft(name,rows,m)
 def oval(a,k):return copysign(abs(a)**k,a)
 def skin(name,sections,m,k=.74,upright=False):
  def point(row,a):
   y,w,z,h=row
   x=w*oval(cos(a),k);v=z+(h-z)*(.5+.5*oval(sin(a),k))
   return (x,v,y) if upright else (x,y,v)
  return loft(name,[[point(row,i*pi/24) for i in range(48)] for row in interp(sections)],m)
 def arc(name,p,x,y,r,m,start=0,end=360,n=40):
  tube(name,[V(p)+V(x)*cos(radians(start+(end-start)*i/n))+V(y)*sin(radians(start+(end-start)*i/n)) for i in range(n+1)],r,m,1,10)
 # Stepped saddle and split cowls
 cowl=skin('RearCowl',[(-.89,.034,.555,.59),(-.853,.115,.536,.65),(-.769,.184,.536,.701),(-.639,.224,.528,.723),(-.489,.234,.514,.716),(-.347,.22,.472,.687),(-.255,.209,.412,.631),(-.183,.181,.399,.601),(-.11,.131,.48,.586),(-.074,.061,.55,.581)],green)
 skin('CenterPanel',[(-.366,.09,.39,.51),(-.289,.168,.312,.557),(-.17,.185,.299,.58),(-.061,.169,.303,.583),(.009,.118,.305,.575),(.026,.057,.326,.566)],cocoa,.61)
 skin('SeatBase',[(-.742,.049,.69,.722),(-.65,.164,.697,.751),(-.43,.188,.677,.735),(-.244,.171,.596,.668),(-.077,.148,.575,.641),(.024,.084,.57,.609),(.039,.04,.572,.593)],shadow,.62)
 skin('Seat',[(-.746,.035,.718,.747),(-.696,.131,.719,.783),(-.575,.17,.719,.793),(-.451,.18,.696,.788),(-.321,.171,.645,.761),(-.208,.16,.605,.746),(-.104,.155,.593,.748),(-.039,.141,.588,.744),(.014,.11,.584,.691),(.039,.061,.581,.614),(.042,.026,.583,.593)],saddle,.59)
 put('SeatTarget',(0,-.208,.746));put('PassengerTarget',(0,-.575,.793))
 for s in sides:
  tube('SideStitch',[(s*x,y,z) for x,y,z in [(.028,.041,.59),(.076,.028,.65),(.107,-.012,.713),(.135,-.097,.734),(.144,-.201,.726),(.15,-.325,.747),(.164,-.44,.776),(.155,-.573,.784),(.121,-.695,.766),(.034,-.744,.74)]],.00135,thread)
  tube('GrabRail',[(s*.158,-.56,.695),(s*.184,-.62,.711),(s*.166,-.729,.757),(s*.112,-.773,.766),(0,-.78,.765)],.016,dark,6,12)
  tube('CowlSweep',[(s*x,y,z) for x,y,z in [(.161,-.792,.615),(.209,-.708,.643),(.231,-.603,.656),(.237,-.498,.65),(.23,-.399,.631),(.22,-.338,.604),(.214,-.308,.571)]],.0048,ivory)
  tube('CowlAccent',[(s*x,y,z) for x,y,z in [(.213,-.697,.627),(.232,-.601,.639),(.238,-.497,.633),(.232,-.401,.612),(.221,-.352,.59)]],.002,chrome)
  # Passenger pegs
  rod((s*.147,-.377,.461),(s*.18,-.296,.337),.021,metal)
  rod((s*.167,-.373,.459),(s*.196,-.32,.378),.015,pearl)
  rod((s*.184,-.298,.339),(s*.226,-.298,.339),.014,rubber)
  put('PassengerFoot',(s*.213,-.299,.34))
 # Curved floorboard with raised rubber tread
 skin('Undertray',[(-.307,.103,.339,.381),(-.217,.174,.242,.348),(-.108,.193,.185,.312),(.008,.191,.162,.286),(.159,.191,.157,.271),(.265,.194,.176,.307),(.323,.186,.257,.418),(.356,.134,.382,.481)],green,.58)
 box((.0,.075,.185),(.278,.38,.08),black,.033,'Belly')
 skin('Deck',[(-.212,.148,.287,.359),(-.126,.191,.286,.342),(-.016,.192,.26,.307),(.146,.19,.243,.281),(.23,.192,.249,.291),(.297,.178,.288,.375),(.337,.15,.365,.475)],seat,.4)
 for s in sides:
  put('FootTarget',(s*.124,.133,.285))
  for i in range(5):
   x=s*(.073+.021*i)
   tube('Rib',[(x,.014,.304),(x,.095,.29),(x,.162,.284),(x,.214,.29)],.0023,cocoa)
  tube('Sill',[(s*.191,-.13,.301),(s*.195,0,.257),(s*.192,.156,.245),(s*.194,.234,.252),(s*.198,.298,.328)],.0045,chrome)
 # Underseat service cover
 skin('ServiceCover',[(.31,.121,-.054,.033),(.377,.158,-.119,.028),(.47,.153,-.101,.022),(.56,.147,-.089,.037),(.58,.111,-.051,.035)],mat('Mocha','433530',0,.54),.58,True)
 box((0,.039,.545),(.047,.009,.025),black,.004,'Latch')
 box((0,.045,.542),(.025,.005,.005),silver,.001,'Tab')
 # Front panel, sculpted knee recess and storage pockets
 fair=skin('Legshield',[(.232,.119,.211,.284),(.276,.183,.219,.316),(.384,.193,.267,.378),(.52,.205,.291,.433),(.625,.21,.275,.555),(.728,.206,.248,.58),(.814,.183,.219,.55),(.881,.142,.205,.488),(.938,.061,.264,.397),(.944,.028,.29,.361)],green,.8,True)
 skin('KneePanel',[(.269,.141,.182,.298),(.328,.17,.216,.314),(.494,.18,.254,.369),(.623,.162,.24,.377),(.774,.156,.203,.36),(.884,.111,.189,.314),(.92,.067,.224,.286)],black,.61,True)
 for s in sides:
  egg((s*.103,.236,.647),(.071,.068,.088),trim,'Pocket')
  egg((s*.103,.221,.722),(.06,.046,.013),shadow,'Tray')
  tube('Edge',[(s*.178,.301,.4),(s*.195,.319,.536),(s*.195,.306,.699),(s*.147,.259,.816),(s*.083,.237,.88)],.005,trim)
  tube('Brow',[(s*.149,.289,.824),(s*.18,.352,.808),(s*.189,.413,.798),(s*.167,.488,.789)],.004,ivory)
  rod((s*.091,.238,.781),(s*.091,.175,.784),.027,metal,'Switch')
  rod((s*.091,.177,.784),(s*.091,.17,.784),.022,shadow,'Key')
  box((s*.091,.167,.784),(.013,.009,.032),dark,.004)
 # Curved optical unit. The black carrier separates two white arcs.
 a=.693;up=V((0,-sin(a),cos(a)));normal=V((0,cos(a),sin(a)));p=V((0,.497,.846))
 for idx,(w,d,h,m) in enumerate([(.126,.046,.149,trim),(.12,.043,.142,chrome),(.114,.04,.136,shadow)]):
  egg(p+normal*(idx*.009),(w,d,h),m,'Optic', (a,0,0))
 for start in [10,190]:
  arc('Daylight',p+normal*.049,(.089,0,0),up*.102,.011,led,start,start+160,32)
 for j in [-1,0,1]:
  box(p+normal*.062+V((j*.035,0,0)),(.032,.017,.032),led,.005,'Projector',(a,0,0))
 egg(p+normal*.035,(.114,.042,.135),lens,'Cover',(a,0,0))
 for s in sides:
  for offset,m in [(0,shadow),(.006,pearl),(.012,lens)]:
   egg((s*.161,.518+offset,.697),(.036,.023,.064),m,'Indicator',(.03,0,-s*.67))
  egg((s*.167,.548,.696),(.015,.009,.025),amber,'Bulb')
  for j in range(-3,4):rod((s*.15,.551,.697+j*.011),(s*.175,.535,.697+j*.011),.0013,chrome)

 # Project trim directly to both curved panels.
 b.context.view_layer.update()
 for o in list(root.children):
  if o.name.startswith(('CowlSweep','CowlAccent','Brow')):
   for pt in o.data.vertices:
    x,y,z=pt.co
    panel=fair if o.name.startswith('Brow') else cowl
    sign=copysign(1,x)
    ok,hit,_,_=panel.ray_cast((sign,y,z),(-sign,0,0))
    if ok:pt.co.x=hit.x+sign*.0015
 for s in sides:
  for j in [0,1]:
   points=[]
   for i in range(8):
    t=j*.56+i*.061
    x=s*(.092+.028*sin(t*1.4));z=.753-.084*t
    ok,hit,_,_=fair.ray_cast((x,1,z),(0,-1,0))
    if ok:points.append(hit)
   if points:tube('AirSlot',points,.008,shadow,1)
 # Rear optics, plate holder and mud flap
 strip('Mudguard',[(-.719,.55),(-.89,.535),(-1.001,.296),(-.975,.305),(-.855,.467),(-.725,.492)],0,.13,rubber)
 box((0,-.948,.446),(.233,.017,.081),shadow,.007,'Plate',(-.453,0,0))
 box((0,-.922,.503),(.135,.042,.038),black,.008,'PlateLight')
 box((0,-.977,.38),(.09,.016,.025),red,.006,'Reflector')
 for off,m in [(0,shadow),(.008,mat('Ruby','930e1c',.22,.21))]:
  egg((0,-.858-off,.61),(.084,.035,.083),m,'Stop',(-.54,0,0))
 for start in [18,198]:
  arc('BrakeRing',(0,-.885,.625),(.061,0,0),(0,.031,.055),.007,red,start,start+144)
 egg((0,-.894,.624),(.048,.012,.036),red,'StopLamp',(-.54,0,0))
 for j in range(5):
  tube('Prism',[(-.044,-.897,.596+j*.005),(0,-.911,.593+j*.005),(.044,-.897,.596+j*.005)],.0015,red)
 for s in sides:
  egg((s*.119,-.827,.592),(.047,.025,.036),pearl,'RearLens',(-.39,0,s*.72))
  egg((s*.133,-.85,.599),(.012,.008,.013),amber,'Turn')

 # Rear drive, cooling shroud and exhaust
 egg((0,-.328,.296),(.154,.178,.127),metal,'Engine')
 egg((-.121,-.49,.273),(.061,.254,.108),black,'CVT')
 egg((-.161,-.495,.269),(.034,.232,.083),dark,'Transmission')
 for y in [-.62,-.339]:
  ring((-.187,y,.259),.054,.005,.009,metal)
  for i in range(6):rod((-.2,y+.049*sin(i*pi/3),.259+.049*cos(i*pi/3)),(-.207,y+.049*sin(i*pi/3),.259+.049*cos(i*pi/3)),.005,silver)
 egg((-.13,-.561,.433),(.069,.202,.062),dark,'Airbox')
 rod((-.088,-.63,.247),(-.121,-.48,.539),.019,silver)
 tube('Spring',[(-.109+.032*cos(a),-.554+.032*sin(a)+.0026*a,.374+.0049*a) for a in [i*pi/8 for i in range(137)]],.005,black,1)
 ring((.157,-.315,.267),.054,.01,.012,metal)
 for j in range(12):
  a=j*pi/6
  rod((.167,-.315,.267),(.167,-.315+.05*sin(a),.267+.05*cos(a)),.004,dark)
 tube('Header',[(.074,-.251,.239),(.127,-.29,.18),(.144,-.394,.193),(.153,-.526,.239)],.017,metal)
 rod((.128,-.397,.219),(.134,-.786,.35),.062,black,'Muffler',.078)
 rod((.134,-.785,.35),(.134,-.807,.357),.029,metal)
 rod((.134,-.802,.356),(.134,-.811,.359),.022,shadow)
 egg((.187,-.584,.307),(.051,.196,.071),pearl,'HeatShield',(-.31,0,0))
 for y,z in [(-.704,.349),(-.47,.27)]:rod((.177,y,z),(.227,y,z),.011,metal)
 # Centre stand folds under the drivetrain.
 for s in sides:
  tube('Stand',[(s*.105,-.246,.212),(s*.119,-.354,.165),(s*.135,-.47,.159)],.008,black)
  box((s*.135,-.47,.159),(.039,.046,.013),dark,.005)
 # Front assembly rotates around an inclined axis through the fork.
 steer=put('Steer_Front',(0,.415,.77))
 for front in [False,True]:
  y=F if front else -F
  parent=steer if front else root
  parent=put('Wheel_Front' if front else 'Wheel_Rear',(0,y,R))
  for j in range(49):key(parent,0,j/24,-2*pi*j/48)
  key(parent,0,6,-2*pi)
  p=(0,y,R)
  ring(p,.1974,.045,.05,rubber,'Tyre')
  for i in range(32):
   for s in sides:
    pts=[]
    for j in range(7):
     t=j/6
     x=.045*t
     a=(i+(.42 if s<0 else 0)+.4*t)*pi/16
     rr=.19584+.045*(1-(x/.05)**(2/.65))**(.65/2)
     pts.append((s*x,y+rr*sin(a),R+rr*cos(a)))
    tube('Tread',pts,.00155,shadow,1,5)
  ring(p,.146,.01,.036,pearl,'Rim')
  rod((-.042,y,R),(.042,y,R),.032,pearl,'Axle')
  for s in sides:
   ring((s*.046,y,R),.191,.0014,.003,dark)
   ring((s*.037,y,R),.143,.002,.002,chrome)
  for j in range(5):
   a=2*pi*j/5
   def pt(r,t,x):return (x,y+r*cos(a+t),R+r*sin(a+t))
   loft('CastSpoke',[[pt(r,t,x) for t,x in [(-w+q,-.016),(-w+q,.016),(w+q,.016),(w+q,-.016)]] for r,w,q in [(.023,.54,0),(.065,.193,.12),(.119,.112,.181),(.144,.204,.21)]],pearl,.004)
   for s in sides:tube('SpokeInlay',[pt(.046,.091,s*.016),pt(.098,.16,s*.016),pt(.131,.21,s*.016)],.002,chrome)
  if front:
   ring((-.039,y,R),.083,.016,.003,silver,'BrakeDisc')
   for j in range(24):
    a=2*pi*j/24
    rod((-.042,y+.084*cos(a),R+.084*sin(a)),(-.043,y+.084*cos(a),R+.084*sin(a)),.0035,shadow)
    if j%4==0:rod((-.036,y,R),(-.036,y+.077*cos(a),R+.077*sin(a)),.009,metal)
  else:rod((-.08,y,R),(.085,y,R),.071,metal,'Drum')
 parent=steer
 for s in sides:
  rod((s*.067,F,R),(s*.067,.42,.693),.014,chrome,'Fork')
  rod((s*.067,F,R),(s*.067,.492,.516),.021,pearl,'Slider',.017)
  rod((s*.067,F,R),(s*.095,F,R),.014,metal)
  rod((s*.085,F,R),(s*.098,F,R),.009,chrome)
 egg((-.054,.55,.283),(.024,.036,.051),dark,'Caliper')
 rows=[]
 for j in range(45):
  t=j/44;a=-1.06+1.924*t;w=.086*(.15+.85*sin(t*pi)**.37)
  rows.append([(x*w,F+sin(a)*(R+h),R+cos(a)*(R+h)-.029*t**6*(h-.012)/.067) for x,h in [(-1,.012),(-.98,.029),(-.79,.057),(-.47,.072),(0,.079),(.47,.072),(.79,.057),(.98,.029),(1,.012),(.59,.036),(0,.042),(-.59,.036)]])
 loft('FrontFender',rows,green)
 # Handlebar and digital cluster
 rod((0,.397,.81),(0,.297,1.011),.038,black)
 parent=put('Handlebar',(0,.292,1.004))
 egg((0,.292,.979),(.201,.103,.061),black,'DashBase')
 egg((0,.291,1.003),(.197,.099,.052),green,'DashShell')
 for s in sides:
  rod((s*.105,.297,1.01),(s*.33,.226,1.002),.015,black)
  rod((s*.208,.259,1.004),(s*.336,.221,1.002),.019,rubber,'Grip')
  put('HandTarget',(s*.275,.24,1.003))
  for j in range(9):
   x=.218+.014*j
   rod((s*x,.257-.0042*j,1.003),(s*(x+.003),.256-.0042*j,1.003),.02,black)
  box((s*.192,.268,1.007),(.051,.064,.063),dark,.016,'Controls')
  for i in range(2):box((s*.193,.236,1.001+.019*i),(.025,.012,.011),metal,.003,'Button')
  tube('Lever',[(s*.177,.308,1.012),(s*.22,.318,1.021),(s*.276,.307,1.018),(s*.34,.291,1.014)],.006,black)
  egg((s*.34,.291,1.014),(.0065,.007,.007),dark)
  tube('MirrorStem',[(s*.157,.308,1.021),(s*.161,.308,1.077),(s*.198,.309,1.105),(s*.281,.302,1.148)],.006,black)
  rod((s*.157,.308,1.025),(s*.16,.308,1.055),.013,black)
  egg((s*.281,.305,1.151),(.062,.028,.062),green,'Mirror',(.0,.0,s*.32))
  egg((s*.281,.289,1.151),(.061,.018,.061),black,'Gasket')
  egg((s*.281,.281,1.151),(.056,.012,.056),chrome,'MirrorGlass')
 p=V((0,.253,1.047));u=V((0,.86,.51));v=V((0,-.51,.86))
 egg(p,(.09,.088,.026),shadow,'Binnacle',(.535,0,0))
 arc('Bezel',p+.013*v,(.077,0,0),u*.075,.003,metal)
 egg(p+.022*v,(.045,.044,.006),dial,'LCD',(.535,0,0))
 arc('Eco',p+.023*v,(.055,0,0),u*.053,.003,mat('Eco','38d695'),46,134,20)
 for s in sides:
  egg(p+.021*v+V((s*.059,0,0)),(.005,.005,.005),amber)
  box(p+.029*v+V((s*.008,0,0)),(.003,.024,.002),shadow,.0006,'Digit',(.535,0,0))
  box(p+.029*v+u*(s*.012),(.016,.003,.002),shadow,.0006,'Digit',(.535,0,0))
 for j in range(13):
  t=radians(28+j*10)
  box(p+.019*v+(.066*cos(t))*V(X)+u*(.065*sin(t)),(.002,.004,.002),pearl,.0005,'Scale',(.535,0,0))
 for i in range(7):box(p+.028*v-u*.028+V(((i-3)*.005,0,0)),(.003,.005,.002),black,.0004,'Fuel',(.535,0,0))
 parent=root
 from mathutils import Quaternion
 steer.rotation_mode='QUATERNION'
 for t,a in [(0,0),(2,0),(3,.29),(5,.29),(6,0)]:
  steer.rotation_quaternion=Quaternion((0,-.437,1),a)
  steer.keyframe_insert('rotation_quaternion',frame=1+24*t)

