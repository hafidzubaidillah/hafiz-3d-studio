"""Avanza 1.5 G CVT, Indonesia. Body stations and cabin dimensions in metres."""
def avanza():
 global parent,paint
 paint=mat('Silver mica','a6afb9',.62,.245)
 tint=mat('Windows','283848',.13,.11,.38)
 piano=mat('Piano','10151d',.23,.18)
 fabric=mat('Cocoa','805950',0,.86)
 liner=mat('Lining','c6bdb1',0,.8)
 vinyl=mat('Charcoal','343237',0,.63)
 smoke=mat('Lens','3a121b',.28,.19)
 sides=(-1,1)
 front,rear=1.34,-1.41
 def face(n,pts,y,d,m,r=.002,slope=0):
  return loft(n,[[(x,v-slope*abs(x),z) for x,z in pts] for v in (y-d/2,y+d/2)],m,r)
 def band(n,pts,s,m,d=.023,r=.003):
  return loft(n,[[(s*(x-u),y,z) for y,z,x in pts] for u in (0,d)],m,r)
 def line(n,pts,r,m):
  for a,c in zip(pts,pts[1:]):rod(a,c,r,m,n)
 def belt(y):return 1.096-.025*y
 def arch(y):
  u=min(abs(y-front),abs(y-rear))
  return .32+sqrt(max(0,.38**2-u*u)) if u<=.38 else max(.215,.32-(u-.38)*2.5)
 def skin(s,a,c,n):
  rows=[]
  for y in sorted(set([a,c]+[ax+.38*cos(pi*i/24) for ax in [front,rear] for i in range(25) if a<ax+.38*cos(pi*i/24)<c]+[ax+j*.424 for ax in [front,rear] for j in sides if a<ax+j*.424<c])):
   h=arch(y);z=belt(y)-.175*max(0,y-1.26);t=max(0,abs(y)-1.86)**2*1.24
   rows.append([(s*(x-t),y,k) for x,k in [(.728,h),(.816,h),(.854,h+.045),(.849,h+.098),(.859,min(.854,z-.165)),(.865,z-.144),(.849,z-.126),(.856,z-.108),(.829,z-.04),(.797,z),(.751,z),(.754,h+.06)]])
  loft(n,rows,paint,.003)
 box((0,-.55,.302),(1.46,3.02,.18),black,.05,'Floor')
 box((0,-.536,.409),(1.454,2.96,.067),vinyl,.025,'Carpet')
 box((0,1.48,.62),(1.43,1.177,.661),dark,.11,'Firewall')
 # Bonnet and windscreen
 loft('Bonnet',[[(x*w,y-.074*x*x,z-.031*x*x+.015*(.7<abs(x)<.92)) for x in (-1,-.89,-.76,-.66,0,.66,.76,.89,1)]+[(w,y-.074,z-.134),(-w,y-.074,z-.134)] for y,w,z in [(1.025,.8,1.121),(1.36,.823,1.104),(1.86,.833,1.031),(2.091,.772,.984),(2.135,.696,.951)]],paint,.009)
 loft('Roof',[[(x*w,y,z-.045*x*x) for x in [-1,-.88,-.62,0,.62,.88,1]]+[(x*w,y,z-.096+.03*(1-x*x)) for x in [1,0,-1]] for y,w,z in [(-1.931,.664,1.616),(-1.67,.704,1.65),(-.95,.715,1.674),(-.28,.718,1.68),(.144,.708,1.655),(.392,.692,1.597)]],paint,.01)
 box((0,-.71,1.575),(1.34,2.02,.055),liner,.026,'Headliner')
 for i in sides:
  for y,x,n in [(front,.7525,'Front'),(rear,.75,'Rear')]:
   wheel(i*x,y,.3202,.0975,y==front,n+str(i))
   loft('InnerArch',[[(i*u,y+r*cos(t),.32+r*sin(t)) for u,r in [(.6,.356),(.831,.356),(.831,.378),(.6,.378)]] for t in [pi*k/32 for k in range(33)]],rubber)
  for ax in [front,rear]:
   loft('Lip',[[(i*x,ax+r*cos(t),.32+r*sin(t)) for x,r in [(.838,.38),(.858,.38),(.864,.397),(.848,.428),(.827,.427)]] for t in [pi*k/32 for k in range(33)]],paint,.002)
  skin(i,.936,2.026,'Fender')
  skin(i,-2.099,-1.182,'Quarter')
  box((i*.777,-.036,.25),(.132,1.942,.087),paint,.026,'Sill')
  box((i*.73,-1.602,.785),(.093,.906,.691),vinyl,.04,'BootTrim')
  box((i*.746,-.131,.887),(.07,.095,1.334),black,.03,'Bpillar',(-.05,-i*.071,0))
  band('Apillar',[(1.161,1.046,.811),(.376,1.568,.701),(.23,1.584,.7),(.939,1.065,.8)],i,paint,.076,.018)
  band('RoofRail',[(.39,1.569,.698),(.16,1.62,.718),(-1.89,1.584,.708),(-1.868,1.523,.736),(-.06,1.538,.742),(.345,1.521,.737)],i,paint,.062)
  band('Dpillar',[(-1.909,1.14,.795),(-1.372,1.548,.735),(-1.925,1.59,.708),(-2.136,1.108,.789)],i,paint,.1)
  d,m=.016,tint
  band('Quarterlight',[(-1.173-d,1.124+d,.814+d*.32),(-1.186-d,1.525-d,.751+d*.6),(-1.41,1.514-d,.753+d*.6),(-1.91+2*d,1.244,.804+d*.32),(-1.864+d,1.165+d,.81+d*.32)],i,m,.008)
  for j,(a,c,top) in enumerate([(-.098,.93,.286),(-1.176,-.104,-.116)]):
   parent=hinge('Door_'+str(i)+'_'+str(j),(i*.828,c,.97),2,i*1.03)
   skin(i,a,c,'DoorSkin')
   for y,u in [(a+.032,a+.032),(c-.028,top-.027)]:
    band('WindowPost',[(y-.032,belt(y)-.01,.807),(u-.032,1.555,.744),(u+.032,1.555,.744),(y+.032,belt(y)-.01,.807)],i,piano,.048)
   band('Weatherseal',[(a,1.492,.759),(a,1.558,.74),(top,1.558,.74),(top+.076*(1-j),1.492,.758)],i,piano,.043)
   band('SideGlass',[(a+.046,belt(a),.796),(a+.05,1.514,.738),(top-.018,1.514,.74),(c-.036,belt(c),.798)],i,tint,.01)
   line('Chrome',[(i*.812,y,belt(y)) for y in (a,c)],.009,silver)
   egg((i*.861,a+.195,belt(a)-.084),(.013,.108,.035),metal,'Recess')
   box((i*.882,a+.2,belt(a)-.078),(.04,.182,.032),paint,.014,'Pull')
   u=(a+c)/2
   box((i*.738,u,.834),(.065,.85,.418),vinyl,.03,'DoorCard')
   box((i*.697,u,.792),(.09,.674,.076),black,.032,'Armrest')
   box((i*.699,u+.161,.921),(.031,.133,.023),silver,.009,'Latch')
   box((i*.683,u+.13,.833),(.047,.128,.012),metal,.004,'Switches')
   if not j:
    rod((i*.792,.795,1.083),(i*.956,.758,1.152),.027,black,'Stem')
    egg((i*.939,.772,1.173),(.126,.077,.081),paint,'Mirror')
    egg((i*.939,.723,1.171),(.121,.04,.076),piano,'Bezel')
    egg((i*.939,.706,1.171),(.108,.027,.062),silver,'Reflector')
    box((i*.961,.835,1.17),(.14,.012,.013),led,.005,'Repeater')
   parent=root
 def pane(n,a,c,w,v,curve):
  loft(n,[[(x*k,y+curve*x*x+d,z) for y,z,k,d in [(*a,w,0),(*c,v,0),(*c,v,.012),(*a,w,.012)]] for x in [-1,-.8,-.5,0,.5,.8,1]],tint)
 pane('Windshield',(1.132,1.084),(.393,1.568),.795,.688,-.04)
 for i in sides:
  rod((i*.65,1.115,1.106),(i*.022,1.077,1.133),.009,black,'Wiper')
  rod((i*.601,-1.67,1.597),(i*.601,.268,1.583),.015,paint,'Driprail')
 strip('Aerial',[(-1.645,1.65),(-1.574,1.70),(-1.462,1.655)],0,.058,paint)
 # Fascia
 box((0,1.99,.543),(1.588,.345,.562),paint,.119,'Bumper')
 box((0,2.025,.304),(1.481,.29,.125),dark,.059,'Chin')
 box((0,2.028,.873),(1.423,.21,.122),paint,.05,'Nose')
 face('Grille',[(-.591,.394),(-.419,.809),(.419,.809),(.591,.394),(.485,.334),(-.485,.334)],2.165,.024,piano,.009)
 for j in range(6):
  w=.543-j*.026;z=.395+j*.071
  face('Slat',[(-w,z-.019),(-w+.013,z+.018),(w-.013,z+.018),(w,z-.019)],2.178,.013,dark,.005)
  box((0,2.186,z+.016),(2*w-.042,.005,.006),metal,.002,'Edge')
 box((0,2.19,.539),(.456,.015,.137),black,.005,'Plate')
 box((0,2.147,.896),(.931,.048,.078),piano,.018,'Brow')
 box((0,2.171,.919),(.931,.014,.013),silver,.006,'Brightwork')
 for s in sides:
  box((s*.709,1.962,.546),(.237,.35,.619),paint,.102,'Corner')
  box((s*.682,1.946,.865),(.254,.207,.167),paint,.064,'BrowCap')
  box((s*.643,2.051,.81),(.359,.153,.085),paint,.039,'Cheek')
  box((s*.667,2.013,.31),(.263,.261,.133),paint,.055,'Apron')
  line('Skirt',[(s*.543,2.164,.312),(s*.707,2.119,.298),(s*.803,2.034,.305)],.03,paint)
  def panel(n,pts,y,d,m,k=0):
   face(n,[(s*x,z) for x,z in pts],y,d,m,.003,k)
  panel('Optic',[(.432,.931),(.786,.986),(.779,.862),(.58,.831),(.427,.865)],2.289,.133,piano,.385)
  panel('Beam',[(.45,.917),(.765,.958),(.759,.879),(.585,.848),(.446,.875)],2.36,.009,metal,.385)
  panel('DRL',[(.452,.918),(.769,.966),(.768,.946),(.455,.901)],2.365,.012,led,.385)
  for x in [.528,.605,.679]:
   egg((s*x,2.371-.385*x,.89),(.027,.019,.026),led,'Diode',(0,0,-s*.49))
  panel('Intake',[(.526,.746),(.741,.753),(.752,.439),(.693,.412),(.669,.603)],2.338,.016,piano,.279)
  egg((s*.686,2.154,.675),(.064,.031,.062),metal,'FogTrim')
  egg((s*.686,2.171,.675),(.047,.021,.045),led,'Foglamp')
  line('GrilleTrim',[(s*.598,2.166,.398),(s*.42,2.166,.818),(0,2.166,.818)],.009,silver)
 # Hatch, rear valance and split lamps
 box((0,-2.026,.396),(1.61,.343,.326),paint,.082,'Valance')
 box((0,-2.142,.307),(1.483,.107,.105),dark,.046,'Diffuser')
 box((0,-1.846,.487),(1.38,.52,.117),vinyl,.026,'Boot')
 for s in sides:
  box((s*.71,-2.016,.803),(.18,.264,.595),paint,.071,'Corner')
  box((s*.584,-2.186,.368),(.326,.019,.069),piano,.009,'Insert')
  box((s*.643,-2.195,.366),(.168,.005,.028),red,.002,'Reflector')
  box((s*.711,-2.093,1.03),(.205,.135,.144),smoke,.04,'TailOuter')
  box((s*.706,-2.161,1.072),(.17,.015,.025),red,.006,'Lightbar')
  box((s*.766,-2.157,1.024),(.033,.015,.104),red,.007,'Return')
  box((s*.68,-2.162,.997),(.105,.013,.027),silver,.005,'Reverse')
  band('SideLamp',[(-2.118,.98,.807),(-2.065,1.101,.822),(-1.736,1.122,.857),(-1.896,1.038,.86)],s,smoke,.036)
  rod((s*.814,-2.101,1.075),(s*.86,-1.797,1.107),.014,red,'Wrap')
 parent=hinge('Tailgate',(0,-1.91,1.59),0,-1.51)
 box((0,-2.097,.853),(1.248,.137,.584),paint,.054,'Hatch')
 for s in sides:
  face('Stamp',[(s*.258,.933),(s*.289,.925),(s*.518,.709),(s*.477,.724)],-2.169,.014,paint,.004)
  box((s*.505,-2.17,.679),(.153,.016,.023),silver,.007,'Trim')
 box((0,-2.169,.839),(.434,.019,.142),black,.008,'RearPlate')
 box((0,-2.169,.93),(.604,.036,.028),silver,.011,'Garnish')
 for s in sides:
  panel('TailInner',[(.623,.96),(.622,1.1),(.242,1.086),(.349,1.024)],-2.167,.023,smoke)
  panel('TailLED',[(.615,1.067),(.616,1.089),(.281,1.075),(.356,1.05)],-2.181,.008,red)
  rod((s*.671,-1.916,1.558),(s*.754,-2.124,1.119),.049,black,'Frame')
 pane('RearWindow',(-2.14,1.129),(-1.934,1.584),.752,.673,.023)
 box((0,-2.011,1.586),(1.422,.246,.07),paint,.031,'Spoiler')
 box((0,-2.121,1.556),(.308,.022,.021),red,.009,'Stop')
 rod((0,-2.144,1.157),(.486,-2.123,1.214),.013,black,'RearWiper')
 parent=root
 # Seven independent seating locations
 for row,(y,h,xs,w) in enumerate([(.239,.659,[.382,-.382],.537),(-.559,.686,[-.454,0,.454],.447),(-1.332,.701,[-.3,.3],.577)]):
  for x in xs:
   put('SeatTarget',(x,y,h))
   box((x,y,h-.16),(w*.82,.36,.21),black,.039,'Pedestal')
   box((x,y,h-.076),(w,.477,.146),vinyl,.063,'Cushion')
   box((x,y+.034,h-.03),(w*.67,.402,.07),fabric,.033,'Insert')
   box((x,y-.22,h+.26),(w,.148,.56),vinyl,.069,'Back',(.19,0,0))
   box((x,y-.149,h+.25),(w*.675,.059,.431),fabric,.027,'Weave',(.19,0,0))
   for s in sides:
    box((x+s*w*.414,y-.164,h+.247),(.088,.123,.458),vinyl,.043,'Bolster',(.19,0,0))
    rod((x+s*.069,y-.271,h+.509),(x+s*.069,y-.271,h+.616),.008,silver,'Support')
    box((x+s*w*.314,y-.115,h+.239),(.003,.005,.399),liner,0,'Stitch',(.19,0,0))
   box((x,y-.276,h+.64),(.26,.147,.177),vinyl,.061,'Headrest')
   box((x+(-1 if x>0 else 1)*w*.452,y-.083,h+.012),(.04,.063,.061),black,.012,'Buckle')
   box((x+(-1 if x>0 else 1)*w*.452,y-.083,h+.044),(.028,.043,.008),red,.003,'Release')
 for s in sides:
  for y in [-.146,-1.144]:
   box((s*.706,y,.974),(.013,.047,.892),black,.005,'Seatbelt')
   box((s*.69,y,1.397),(.033,.081,.059),metal,.01,'Anchor')
  for y in [.19,-.554,-1.345]:
   box((s*.642,y,1.54),(.038,.222,.028),liner,.013,'Grab')
 box((0,-.275,1.513),(1.11,.199,.078),liner,.029,'Blower')
 for x in [-.389,-.169,.169,.389]:
  box((x,-.369,1.509),(.184,.023,.042),dark,.01,'RearAir')
  box((x,-.384,1.509),(.169,.004,.006),silver,.002,'Fin')

 # Right-hand drive fascia
 box((0,.897,.868),(1.486,.468,.357),vinyl,.084,'Dashboard')
 box((0,.671,.906),(1.416,.066,.116),piano,.024,'VentStrip')
 box((0,.635,.848),(1.389,.013,.015),silver,.006,'Satin')
 box((-.405,.686,.769),(.486,.05,.152),vinyl,.021,'Glovebox')
 box((-.403,.653,.794),(.139,.023,.022),metal,.008,'Handle')
 for x in [-.601,-.108,.108,.604]:
  box((x,.632,.91),(.153,.016,.068),black,.006,'Vent')
  for z in [.89,.91,.93]:
   box((x,.621,z),(.148,.009,.005),metal,.002,'Louvre')
 box((0,.62,.909),(.044,.023,.058),red,.006,'Hazard')
 box((0,.723,1.04),(.329,.048,.201),black,.018,'DisplayFrame',(-.086,0,0))
 box((0,.696,1.041),(.302,.011,.17),piano,.004,'Infotainment',(-.086,0,0))
 for j in range(4):
  box((-.101+j*.067,.683,1.045),(.049,.009,.047),[screen,metal,screen,dark][j],.005,'Tile')
  box((-.101+j*.067,.679,1.003),(.032,.008,.004),silver,.001,'Label')
 box((0,.573,.687),(.404,.212,.321),black,.039,'Console',(-.29,0,0))
 for s in sides:
  box((s*.194,.468,.695),(.023,.029,.339),silver,.011,'Trim',(-.29,0,0))
 box((0,.482,.779),(.329,.067,.093),metal,.014,'Climate')
 box((0,.445,.786),(.171,.015,.043),piano,.006,'ClimateLCD')
 for j in range(6):
  box((j*.017-.065,.436,.775+j*.002),(.011,.005,.008+j*.004),screen,.002,'Fan')
 for x in [-.129,.129,.161]:
  z=.781 if x!=.161 else .684
  rod((x,.426,z),(x,.469,z),.031,silver,'Dial')
  rod((x,.423,z),(x,.426,z),.026,piano,'Control')
 box((0,.237,.501),(.222,.708,.133),vinyl,.034,'Tunnel')
 box((0,.382,.578),(.227,.238,.062),silver,.029,'CVT')
 box((0,.374,.61),(.179,.205,.023),piano,.011,'Selector')
 rod((0,.381,.617),(0,.334,.739),.062,vinyl,'Gaiter',.018)
 egg((0,.334,.749),(.046,.052,.052),black,'Shifter')
 rod((.067,.012,.568),(.067,.209,.631),.019,black,'Handbrake')
 for x in [.328,.507]:
  box((x,.769,.521),(.081,.03,.087),black,.012,'Pedal',(-.436,0,0))
 egg((.376,.766,1.02),(.249,.154,.129),black,'Cluster')
 for x in [.288,.46]:
  rod((x,.609,1.003),(x,.711,1.003),.079,silver,'Gauge')
  rod((x,.605,1.003),(x,.61,1.003),.074,piano,'Scale')
  for j in range(13):
   t=(j-6)*.367
   box((x+.061*sin(t),.599,1.003+.061*cos(t)),(.004,.005,.012),led,0,'Tick',(0,t,0))
  rod((x,.595,1.003),(x-.05,.594,.991),.003,red,'Needle')
 rod((.373,.671,.846),(.373,.437,.914),.059,vinyl,'Column')
 parent=put('SteeringWheel',(.373,.431,.914))
 for t,a in [(0,0),(2,0),(3,-1.06),(5,-1.06),(6,0)]:key(parent,1,t,a)
 def rim(a):return (.373+.179*sin(a),.431+.051*cos(a),.914+.172*cos(a))
 line('Rim',[rim(i*pi/32) for i in range(65)],.019,black)
 box((.373,.431,.914),(.356,.043,.069),silver,.019,'Spoke')
 box((.373,.409,.914),(.314,.024,.057),piano,.011,'SwitchBank')
 for s in sides:
  rod((.373+s*.051,.418,.904),(.373+s*.029,.379,.749),.019,silver,'Spoke')
  for j in range(3):
   box((.373+s*(.09+j*.022),.392,.912),(.016,.009,.019),metal,.003,'Button')
 egg((.373,.403,.904),(.098,.048,.073),vinyl,'Airbag')
 parent=root
 rod((0,.492,1.501),(0,.366,1.419),.015,black,'Mount')
 box((0,.36,1.417),(.251,.033,.074),black,.016,'Mirror')
 box((0,.342,1.417),(.225,.006,.059),silver,.003,'GlassInset')
