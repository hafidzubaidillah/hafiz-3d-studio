"""2023 ZX-25R study. Metres. +Y forward, +X rider right. Uses build.py primitives."""
def ninja():
 global parent
 from mathutils import Quaternion
 lime=mat('Lime','78db11',.23,.255)
 leaf=mat('Krypton','279539',.35,.3)
 ink=mat('Carbon','12171c',.25,.32)
 coal=mat('RubberBlack','0a0e13',.05,.54)
 ruby=mat('Racing','d4152c',.23,.29)
 ceramic=mat('Porcelain','e0e7eb',.24,.23)
 alloy=mat('Aluminium','aebac1',.63,.23)
 brass=mat('Titanium','a0784c',.65,.34)
 optic=mat('Optic','596e80',.45,.14)
 screenGlass=mat('Smoked','243646',.08,.13,.53)
 sleeve=mat('Sleeve','383c41',.54,.23)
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
 def panel(name,pts,m,th=.007,r=.002):
  # One side panel defined by its outside surface. Mirror on the centreline.
  for s in sides:loft(name,[[(s*(x+d),y,z) for x,y,z in pts] for d in (-th,0)],m,r)
 def face(name,pts,m,th=.01,r=.002):
  loft(name,[[(x,y+d,z) for x,y,z in pts] for d in (-th,0)],m,r)
 def axle(x,y,z,length,r,m,n='Cap'):
  rod((x-length/2,y,z),(x+length/2,y,z),r,m,n)
 def bolts(x,y,z,r,count,size,m):
  for j in range(count):
   a=j*2*pi/count
   axle(x,y+r*cos(a),z+r*sin(a),.004,size,m,'Fastener')
 # A separate steering pivot is shared by fork, front wheel, bars and fender.
 steer=put('Steer_Front',(0,.477,.765))
 for front,y,r,w in [(False,-.69,.3059,.075),(True,.69,.2929,.055)]:
  parent=steer if front else root
  parent=put('Wheel_Front' if front else 'Wheel_Rear',(0,y,r))
  for i in range(49):key(parent,0,i/24,-1.85*i/(48*r))
  key(parent,0,6,-1.85/r)
  p=(0,y,r)
  # Rounded tyre cross-section with alternating diagonal sipes.
  rr=(r+.214)/2;dr=r-rr
  ring(p,rr,dr,w,rubber,'Tyre')
  for j in range(34):
   for s in sides:
    path=[]
    for i in range(8):
     t=i/7;u=.035+.886*t
     a=(j+(.5 if s<0 else 0)+t*(.91-.39*t))*pi/17
     h=rr+dr*(1-u**(2/.65))**.325-.00145
     path.append((s*w*u,y+h*sin(a),r+h*cos(a)))
    tube('Groove',path,.0015,coal,1,5)
  ring(p,.21,.012,w*.79,ink,'Rim')
  axle(0,y,r,2*w,.042,metal,'Hub')
  for s in sides:
   ring((s*w*.785,y,r),.211,.002,.002,lime,'RimTape')
   ring((s*w*.785,y,r),.218,.0015,.002,sleeve)
  for i in range(5):
   a=2*pi*i/5
   def pt(rad,delta,x):return (x,y+rad*cos(a+delta),r+rad*sin(a+delta))
   for s in sides:
    loft('Spoke',[[pt(rad,delta+d,x) for d,x in [(-h,-.013),(-h,.013),(h,.013),(h,-.013)]] for rad,delta,h in [(.026,0,.43),(.105,.09,.092),(.167,.11+s*.106,.042),(.207,.12+s*.152,.049)]],ink,.002)
  dx=-.052 if front else .076
  rad=.155 if front else .11
  ring((dx,y,r),rad-.017,.017,.0035,alloy,'Rotor')
  ring((dx,y,r),rad-.038,.006,.004,metal,'Carrier')
  for i in range(8):
   a=pi*i/4
   rod((dx,y,r),(dx,y+(rad-.035)*cos(a),r+(rad-.035)*sin(a)),.009,metal,'RotorWeb')
  for s in sides:
   for k in range(2):
    bolts(dx+s*.0028,y,r,rad-.009-k*.014,28,.0033,coal)
   bolts(dx+s*.004,y,r,rad-.038,8,.0055,brass)
  if not front:
   ring((-.092,y,r),.102,.01,.005,sleeve,'Sprocket')
   for j in range(6):rod((-.092,y,r),(-.092,y+.099*cos(j*pi/3),r+.099*sin(j*pi/3)),.011,sleeve)
   bolts(-.098,y,r,.075,6,.006,alloy)
 parent=steer
 for s in sides:
  x=s*.091
  rod((x,.69,.293),(x,.418,.891),.0185,silver,'Stanchion')
  rod((x,.577,.54),(x,.402,.935),.027,ink,'Fork')
  rod((x,.578,.535),(x,.594,.502),.03,metal,'DustSeal')
  rod((x,.69,.293),(x,.651,.379),.029,dark,'Clamp')
 axle(0,.69,.2929,.219,.016,metal)
 for s in sides:axle(s*.109,.69,.2929,.014,.011,silver)
 box((-.072,.559,.34),(.056,.059,.124),metal,.016,'Caliper',(-.39,0,0))
 for i in [-1,1]:axle(-.103,.551+i*.013,.34-i*.032,.01,.014,ink)
 tube('BrakeLine',[(-.095,.56,.388),(-.107,.54,.547),(-.121,.44,.737),(-.072,.419,.919)],.005,coal)
 rows=[]
 for j in range(35):
  a=-1+j*1.83/34;w=.087*(1-.62*(j/34)**5)
  rows.append([(x*w,.69+sin(a)*(.293+h),.293+cos(a)*(.293+h)) for x,h in [(-1,.02),(-.89,.044),(0,.07),(.89,.044),(1,.02),(0,.06)]])
 loft('Fender',rows,lime)
 panel('ForkGuard',[(.104,.657,.611),(.103,.771,.594),(.099,.702,.526),(.103,.691,.382),(.103,.663,.418),(.099,.589,.579)],lime,.011)
 panel('GuardVent',[(.105,.624,.59),(.106,.696,.594),(.106,.653,.568)],ink)
 for s in sides:
  for j in range(2):axle(s*.105,.657+j*.016,.504-j*.055,.008,.006,alloy)
 parent=root
 # Engine, pipes, link suspension and asymmetric final drive
 box((0,.096,.436),(.325,.31,.364),sleeve,.066,'InlineFour',(-.19,0,0))
 for i in range(4):
  x=(i-1.5)*.068
  rod((x,.107,.426),(x,.169,.645),.043,metal,'Cylinder')
  tube('Header',[(x,.184,.563),(x,.266,.506),(x,.279,.339),(x,.204,.19),(x,.035,.163),(.063+x*.42,-.187,.177)],.017,brass,5)
 box((0,.315,.568),(.35,.054,.246),coal,.014,'Radiator',(-.24,0,0))
 for i in range(23):axle(0,.372-i*.0024,.461+i*.0095,.303,.0028,metal,'Fin')
 tube('Collector',[(.05,-.048,.174),(.064,-.197,.177),(.151,-.323,.225),(.183,-.455,.291)],.034,silver)
 rod((.179,-.394,.26),(.204,-.8,.526),.065,ink,'Silencer',.083)
 rod((.201,-.752,.495),(.208,-.817,.538),.085,metal,'Endcap',.068)
 rod((.208,-.817,.538),(.209,-.827,.545),.053,coal)
 rod((.209,-.827,.545),(.21,-.837,.552),.033,alloy)
 rod((.21,-.837,.552),(.211,-.84,.554),.027,coal)
 strip('HeatShield',[(-.43,.238),(-.729,.418),(-.75,.513),(-.5,.364)],.256,.022,sleeve,.009)
 for s in sides:
  axle(s*.155,.026,.403,.05,.102,metal,'Crankcase')
  axle(s*.179,.026,.403,.016,.078,sleeve)
  bolts(s*.182,.026,.403,.089,10,.005,alloy)
  strip('Swingarm',[(-.723,.275),(-.704,.347),(-.181,.469),(-.121,.422),(-.185,.32)],s*.115,.042,dark,.013)
  axle(s*.137,-.69,.306,.025,.022,metal)
  axle(s*.151,-.69,.306,.007,.013,alloy)
  strip('Pivot',[(-.23,.296),(-.128,.321),(-.079,.594),(.198,.711),(.332,.789),(.235,.832),(-.203,.632)],s*.135,.057,ink,.016)
  axle(s*.167,-.166,.405,.016,.026,silver)
  axle(s*.179,-.166,.405,.011,.016,coal)
  for u,v in [((-.15,.561),(-.673,.837)),((-.287,.632),(-.117,.688)),((-.662,.837),(-.234,.702)),((-.239,.689),(.287,.813))]:
   rod((s*.108,*u),(s*.108,*v),.017,ink,'Trellis')
  strip('HeelGuard',[(-.176,.339),(-.316,.388),(-.327,.471),(-.244,.43)],s*.178,.022,alloy,.006)
  axle(s*.202,-.265,.39,.09,.014,sleeve,'FootTarget')
  rod((s*.118,-.628,.803),(s*.177,-.546,.638),.012,metal)
  rod((s*.124,-.421,.713),(s*.177,-.546,.638),.012,metal)
  axle(s*.19,-.546,.638,.063,.011,alloy,'PassengerFoot')
 tube('Chain',[(-.093,-.166,.438),(-.093,-.69,.42),(-.093,-.79,.364),(-.093,-.794,.254),(-.093,-.69,.193),(-.093,-.166,.349),(-.093,-.128,.398),(-.093,-.166,.438)],.007,brass)
 for i in range(34):axle(-.1,-.68+i*.015,.195+i*.0045,.005,.004,metal)
 rod((0,-.308,.53),(0,-.244,.393),.022,metal,'Link')
 axle(0,-.244,.395,.225,.022,metal)
 axle(0,-.307,.53,.141,.026,metal)
 for s in sides:
  rod((s*.071,-.307,.53),(s*.121,-.21,.656),.014,ink)
  rod((s*.087,-.29,.53),(s*.144,-.16,.385),.014,metal)
  rod((s*.133,-.191,.647),(s*.139,-.056,.571),.032,metal)
  rod((s*.126,-.064,.58),(s*.126,.156,.677),.027,metal)
  axle(s*.172,-.109,.575,.026,.016,alloy)
  rod((s*.162,-.166,.434),(s*.178,-.293,.411),.015,sleeve)
 rod((0,-.299,.527),(0,-.153,.653),.024,alloy)
 tube('Shock',[(.044*cos(t),-.308+.0028*t+.025*sin(t),.53+.0025*t-.029*sin(t)) for t in [i*pi/7 for i in range(113)]],.005,ruby,1)

 # Tank, rider seat and raised pillion
 skin('Tank',[(-.168,.063,.744,.787),(-.121,.13,.735,.851),(-.052,.174,.746,.929),(.038,.204,.775,.978),(.147,.214,.812,.961),(.252,.182,.82,.923),(.308,.118,.829,.88),(.332,.056,.84,.86)],lime,.79)
 egg((0,.083,.97),(.061,.057,.009),alloy,'Cap',(-.12,0,0))
 egg((0,.083,.978),(.043,.041,.006),metal,'Latch',(-.12,0,0))
 skin('Subframe',[(-.796,.025,.886,.917),(-.73,.137,.828,.929),(-.536,.175,.769,.896),(-.394,.156,.694,.805),(-.255,.135,.668,.763),(-.115,.135,.691,.789),(.113,.176,.709,.846),(.371,.122,.761,.847)],ink)
 skin('Saddle',[(-.513,.087,.785,.856),(-.451,.143,.752,.835),(-.349,.152,.725,.795),(-.26,.138,.735,.785),(-.165,.107,.745,.79),(-.108,.051,.758,.808)],coal,.54)
 skin('Pillion',[(-.753,.05,.904,.939),(-.675,.122,.894,.954),(-.535,.129,.867,.935),(-.49,.119,.855,.905)],coal,.56)
 put('SeatTarget',(0,-.26,.785));put('PassengerTarget',(0,-.675,.954))
 panel('TailFin',[(.112,-.794,.927),(.152,-.674,.946),(.17,-.495,.891),(.153,-.415,.792),(.138,-.269,.711),(.151,-.47,.732),(.151,-.69,.802),(.1,-.789,.87)],lime,.059,.007)
 panel('TailStripe',[(.154,-.673,.93),(.176,-.51,.882),(.165,-.464,.821),(.162,-.582,.886)],ink)
 panel('TailSlash',[(.157,-.655,.912),(.177,-.536,.874),(.169,-.471,.821),(.169,-.535,.856)],ruby)
 strip('Bracket',[(-.72,.869),(-.784,.787),(-.964,.569),(-.927,.567),(-.647,.809)],0,.051,ink)
 box((0,-.961,.589),(.251,.02,.121),ink,.008,'Plate',(-.52,0,0))
 box((0,-.908,.659),(.093,.026,.024),red,.006,'Reflector')
 axle(0,-.862,.715,.298,.011,ink)
 for s in sides:
  box((s*.149,-.862,.715),(.07,.047,.034),optic,.015,'Blinker')
  box((s*.149,-.884,.715),(.045,.01,.014),amber,.005)
 skin('Undertail',[(-.814,.102,.842,.91),(-.754,.131,.827,.929),(-.656,.127,.78,.901),(-.478,.1,.754,.836)],ink,.64)
 face('TailLamp',[(x,-.789,z) for x,z in [(-.112,.854),(-.043,.892),(-.022,.934),(.022,.934),(.043,.892),(.112,.854),(0,.84)]],mat('Ruby','8a0e19',.27,.19),.035,.003)
 for s in sides:tube('TailLight',[(0,-.826,.854),(s*.071,-.826,.863),(s*.027,-.826,.89),(s*.013,-.826,.926)],.005,red)
 # Thread the signals through the plate hanger and mount the exhaust to the footrest.
 box((0,-.85,.712),(.071,.078,.041),ink,.01,'SignalMount')
 rod((.16,-.54,.641),(.177,-.622,.412),.018,metal)
 axle(.192,-.59,.433,.154,.015,alloy)
 # Belly pan and the stepped upper side panels
 skin('Keel',[(-.268,.051,.174,.203),(-.196,.147,.147,.235),(.015,.145,.14,.24),(.236,.149,.126,.317),(.33,.153,.132,.287),(.351,.035,.161,.242)],ink,.57)
 panel('KeelCover',[(.176,-.231,.174),(.199,-.162,.249),(.205,-.035,.232),(.219,.167,.354),(.212,.316,.327),(.177,.347,.132),(.163,.182,.126)],lime,.044,.006)
 panel('KeelSlash',[(.183,-.2,.18),(.202,-.156,.218),(.216,.161,.176),(.217,.254,.142),(.209,.093,.16)],ruby)
 panel('KeelAccent',[(.205,-.161,.222),(.207,-.114,.231),(.218,.175,.188),(.22,.208,.169)],ceramic)
 panel('LowerShark',[(.195,-.055,.339),(.202,.14,.503),(.232,.341,.621),(.231,.457,.602),(.216,.333,.425),(.216,.304,.312),(.215,.152,.348),(.205,.012,.296)],dark,.05,.006)
 panel('AirExit',[(.218,.09,.466),(.218,.183,.669),(.23,.12,.764),(.225,.254,.741),(.23,.374,.54)],coal,.06)
 panel('Fairing',[(.222,.112,.481),(.24,.197,.698),(.227,.338,.792),(.202,.516,.809),(.178,.693,.731),(.224,.511,.654),(.231,.39,.532),(.223,.293,.446)],ink,.065,.006)
 panel('FairingLime',[(.239,.138,.486),(.248,.204,.642),(.248,.273,.518),(.239,.407,.551),(.232,.304,.457)],lime,.008)
 panel('FairingRed',[(.251,.187,.61),(.252,.304,.492),(.251,.404,.556),(.251,.306,.519)],ruby)
 panel('SharkGill',[(.241,.404,.572),(.242,.436,.664),(.206,.637,.704),(.238,.488,.641)],metal,.009)
 panel('SideLED',[(.247,.443,.631),(.245,.454,.66),(.229,.543,.679),(.235,.486,.655)],ceramic)
 panel('Wing',[(.19,-.122,.71),(.203,.012,.759),(.196,.212,.861),(.178,.418,.836),(.225,.31,.793),(.225,.19,.681)],ink,.025)
 panel('RaceStripe',[(.199,-.081,.769),(.208,.013,.788),(.236,.214,.71),(.239,.205,.687)],lime)
 panel('RacePin',[(.201,-.085,.782),(.213,-.037,.8),(.24,.222,.728),(.241,.218,.719)],ruby)
 for s in sides:
  for j in range(3):
   tube('Tracer',[(s*.248,.217+.012*j,.645+.029*j),(s*.247,.282,.66+.028*j),(s*.242,.381,.639+.028*j)],.0016,leaf)
  for j in range(3):rod((s*.209,.115+.034*j,.762+.011*j),(s*.208,.149+.034*j,.781+.011*j),.009,metal,'Louvre')
  axle(s*.245,.17,.439,.049,.026,coal,'Slider')
  axle(s*.27,.17,.439,.005,.015,alloy)
 # Intakes and layered side blades.
 panel('SideDuct',[(.232,.14,.753),(.216,.356,.824),(.228,.269,.762),(.237,.196,.718)],coal,.046)
 for s in sides:
  for j in range(3):
   rod((s*.236,.155+.036*j,.746+.013*j),(s*.233,.19+.036*j,.77+.013*j),.005,sleeve)
  tube('TankSeam',[(s*.156,-.094,.793),(s*.207,.026,.842),(s*.214,.139,.864),(s*.19,.236,.866)],.0025,ink)
  for y,z,x in [(.185,.544,.246),(.46,.732,.221),(.252,.282,.216),(-.467,.788,.159)]:
   axle(s*x,y,z,.014,.006,metal)
 # Nose with asymmetric-depth eye sockets and centre intake
 skin('Cowl',[(.304,.076,.749,.817),(.407,.161,.75,.847),(.507,.177,.748,.888),(.613,.178,.718,.891),(.729,.152,.711,.852),(.811,.088,.719,.792),(.842,.022,.725,.74)],lime,.71)
 panel('Chin',[(.023,.849,.705),(.16,.768,.746),(.177,.694,.751),(.186,.589,.695),(.135,.732,.682),(.045,.832,.687)],lime,.049,.005)
 panel('Lip',[(.175,.684,.697),(.197,.601,.684),(.167,.728,.669),(.049,.825,.683),(.139,.731,.684)],ink,.021)
 panel('Crown',[(.182,.299,.805),(.197,.418,.875),(.198,.551,.895),(.189,.666,.866),(.18,.735,.781),(.209,.594,.812),(.21,.402,.825)],ink,.035)
 panel('Brow',[(.193,.436,.903),(.17,.476,1.011),(.194,.581,.928),(.178,.745,.818),(.208,.609,.856)],lime,.046)
 for s in sides:
  def eye(x,y,z):return (s*x,y,z)
  face('EyeSocket',[eye(.014,.833,.751),eye(.029,.829,.8),eye(.166,.742,.84),eye(.139,.769,.759),eye(.059,.827,.733)],coal,.069,.003)
  face('HeadLens',[eye(.023,.84,.756),eye(.034,.835,.788),eye(.15,.758,.823),eye(.128,.787,.771),eye(.058,.83,.746)],optic,.013)
  tube('LightBlade',[eye(.034,.841,.787),eye(.081,.816,.8),eye(.148,.763,.821)],.004,led)
  for x in [.056,.096]:
   egg(eye(x,.864-.62*x,.771+.17*(x-.05)),(.014,.011,.011),optic,'LED')
  for x in [.056,.096]:egg(eye(x,.872-.62*x,.771+.17*(x-.05)),(.009,.007,.007),led,'Projector')
  tube('BrowFlash',[eye(.101,.752,.857),eye(.167,.64,.901),eye(.166,.587,.96)],.009,ruby)
  tube('BrowWhite',[eye(.107,.737,.856),eye(.173,.653,.888)],.004,ceramic)
 face('RamAir',[(-.072,.741,.887),(0,.81,.815),(.072,.741,.887)],coal,.057,.004)
 for j in range(3):axle(0,.767+j*.012,.865-j*.012,.074-j*.02,.002,metal)
 rows=[]
 for j in range(17):
  t=j/16;w=.069+.088*t
  rows.append([(w*x,.703-.304*t-.061*x*x,.893+.217*t-.047*x*x+d) for d,indices in [(0,range(-12,13)),(-.005,range(12,-13,-1))] for x in [i/12 for i in indices]])
 loft('Windscreen',rows,screenGlass)
 for s in sides:
  tube('Stay',[(s*.143,.561,.913),(s*.154,.456,1.029),(s*.159,.352,1.065)],.013,lime)
  rod((s*.147,.525,.946),(s*.305,.469,1.027),.011,ink,'MirrorArm')
  panelPts=[(s*x,.491,z) for x,z in [(.245,1.032),(.276,1.061),(.37861,1.075),(.348,1.005),(.303,.998)]]
  face('Mirror',panelPts,ink,.052,.009)
  face('MirrorGlass',[(s*x,.44,z) for x,z in [(.257,1.032),(.278,1.055),(.365,1.066),(.344,1.012),(.303,1.006)]],silver,.005,.002)
 for s in sides:
  rod((s*.184,.532,.911),(s*.133,.503,.946),.014,ink,'Mount')
  rod((s*.149,.52,.941),(s*.17,.504,.947),.012,metal)
 # TFT panel, indicator lights, top clamp, clip-ons
 def dash(x,y,z,w,d,h,m,n):
  box((x,.439+cos(.558)*y-sin(.558)*z,.94+sin(.558)*y+cos(.558)*z),(w,h,d),m,min(d,w,h)*.2,n,(.558,0,0))
 dash(0,0,0,.217,.058,.146,coal,'Dash')
 dash(0,0,.03,.174,.01,.117,metal,'Bezel')
 dash(0,.006,.036,.146,.009,.086,ceramic,'TFT')
 dash(-.046,.03,.043,.005,.002,.014,leaf,'Gear')
 dash(-.035,.03,.043,.005,.002,.014,leaf,'Gear')
 for j in range(6):dash(-.046+j*.002,.036-j*.002,.043,.003,.002,.003,leaf,'Gear')
 dash(-.004,-.024,.043,.119,.002,.002,metal,'Divider')
 for j in range(8):dash(-.059+j*.005,-.029,.043,.004,.002,.005,ink,'Fuel')
 for j in range(19):dash(-.061+.0066*j,.006+.024*sin(j*pi/39),.042,.005,.002,.009,ink if j<15 else ruby,'Tach')
 for s in sides:
  dash(.036+s*.009,-.007,.043,.004,.003,.023,ink,'Digit')
  dash(.036,-.007+s*.012,.043,.02,.003,.004,ink,'Digit')
  for j in range(3):dash(s*.094,.03-j*.022,.03,.007,.006,.007,amber if j else lime,'Indicator')
 parent=steer
 box((0,.41,.889),(.265,.078,.034),metal,.014,'TripleClamp')
 rod((0,.39,.895),(0,.39,.931),.028,ink,'Ignition')
 for s in sides:
  rod((s*.089,.407,.906),(s*.089,.407,.929),.021,brass,'Adjuster')
  rod((s*.091,.404,.888),(s*.302,.268,.86),.012,metal,'ClipOn')
  rod((s*.173,.35,.878),(s*.316,.265,.857),.018,rubber,'Grip')
  put('HandTarget',(s*.249,.305,.869))
  box((s*.169,.353,.885),(.05,.064,.053),ink,.01,'Controls')
  box((s*.168,.333,.909),(.023,.021,.013),ruby,.004,'KillSwitch')
  tube('Lever',[(s*.159,.382,.891),(s*.213,.399,.887),(s*.321,.332,.866)],.005,metal)
  tube('Cable',[(s*.185,.385,.875),(s*.196,.44,.826),(s*.1,.449,.809)],.004,rubber)
 parent=root
 steer.rotation_mode='QUATERNION'
 for t,a in [(0,0),(2,0),(3,.31),(5,.31),(6,0)]:
  steer.rotation_quaternion=Quaternion((0,-tan(radians(24.2)),1),a)
  steer.keyframe_insert('rotation_quaternion',frame=1+24*t)
