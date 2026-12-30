"""Photo-based prop geometry. Front is +Z except the phone (screen at -Z)."""
from math import pi, sin, cos
from alarm_clock import alarm_clock
from desk_fan import desk_fan


def box(at, size, color, radius=0, **extra):
    return dict(type="box", position=at, size=size, color="#"+color,
                edgeRadius=radius, **extra)


def group(name, parts, at=(0, 0, 0)):
    return dict(type="group", id=name, children=parts, position=at)


def phone():
    def disc(x, y, z, d, c):
        return dict(type="cylinder", rotation=[pi/2, 0, 0], position=[x,y,z],
                    size=[d,.001,d], color="#"+c)
    parts = [
        box([0,0,0],[.187,.39,.022],"292a2c",.0105,finish="plastic"),
        box([0,0,-.010],[.182,.385,.005],"101117",.0024),
        box([0,0,-.0127],[.169,.362,.001],"202634",.0004,id="hp_screen"),
        box([0,.186,-.0126],[.048,.002,.001],"48494b"),
        disc(.071,.167,-.0136,.013,"080910"),disc(.071,.167,-.0142,.006,"303551"),
        box([-.052,.153,.012],[.052,.052,.007],"111216",.0034),
        disc(-.041,.142,.016,.020,"363a42"),disc(-.041,.142,.0166,.016,"090d1a"),
        disc(-.044,.145,.0172,.005,"758daf"),disc(-.063,.164,.016,.011,"e7e3cd"),
        disc(0,.084,.011,.028,"16181b"),disc(0,.084,.0116,.025,"28292b"),
        box([-.093,.085,0],[.004,.026,.006],"aed6c6",.0015,id="hp_power"),
        box([-.093,.015,0],[.004,.054,.006],"3c4042",.0015,id="hp_volume"),
        box([0,-.195,0],[.025,.001,.007],"0d0d11",.0004)]
    for side in [-1,1]:
        for i in range(5):
            parts.append(box([side*(.032+i*.005),-.195,0],[.003,.001,.004],"080a0c"))
    return group("hp",parts), []


def books():
    stack=[]
    for i,c in enumerate(["203454","862d3b","284e40"]):
        name="book"+str(i+1)
        # Hinge on the back edge of each board, page block inset on three sides.
        parts=[box([0,.013,0],[2,.026,1.37],c,.009),
               box([0,.138,-.657],[2,.275,.057],c,.027),
               box([0,.1375,.006],[1.94,.223,1.28],"efe8d8",.006),
               group(name+"_cover",[box([0,0,.685],[2,.026,1.37],c,.009)],(0,.262,-.685))]
        for j in range(1,10):
            parts.append(box([0,.026+j*.022,.646],[1.93,.002,.0015],"d0c8b8"))
        book=group(name,parts,((i-1)*.028,i*.275,0))
        book["rotation"]=[0,[.01,-.035,.045][i],0]
        stack.append(book)
    return group("books",stack), []


def plant():
    parts=[dict(type="lathe",profile=[[0,0],[.43,0],[.49,.03],[.5,.08],[.5,.98],
           [.497,1],[.463,1],[.46,.97],[.46,.9],[0,.9]],color="#f4f3ee",finish="ceramic"),
           dict(type="cylinder",position=[0,.929,0],size=[.917,.056,.917],color="#46382a")]
    for i in range(17):
        a=i*2.4
        r=.373*(i/17)**.5
        h=2.91-.98*i/17+.18*sin(i*7)
        w=.219+.039*cos(i*4)
        depth=.055+.13*r
        leaf=dict(type="leaf",size=[w,h,depth],color=["#738549","#536e3b","#8a9d59"][i%3])
        blades=[leaf]
        # Sample the same taper and curvature as engine/foliage.js.
        for side in [-1,1]:
            path=[]
            for j in range(3,23):
                t=j/22
                u=(t-.12)/.88
                b=sin(pi*u)**.84
                x=side*(.017*(1-t)+.5*b*(1.18-.42*u)+.001)+.035*b*sin(5*t)
                z=t*t+b*(.23+.044*sin(t*19+side)+.085*side*(t-.4))
                path.append([w*x,h*(t-.15*t**5),depth*z])
            blades.append(dict(type="tube",path=path,radius=.006,color="#d2cc65"))
        parts.append(dict(type="group",position=[r*sin(a),.517,r*cos(a)],
                          rotation=[0,a,0],children=blades))
    return group("plant",parts), []


BUILDERS={"fan":lambda:desk_fan(units_per_metre=6),"clock":alarm_clock,
          "phone":phone,"plant":plant,"books":books}
