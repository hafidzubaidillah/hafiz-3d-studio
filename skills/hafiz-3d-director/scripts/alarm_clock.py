"""Original twin-bell prop. Local +Z is front. One unit equals the dial radius approximately."""
import json
import math
import re


def alarm_clock(prefix="clock", origin=(0,0,0), scale=1):
    if not re.fullmatch("[a-z][a-z0-9_]{0,38}",prefix) or not 0<scale<=30:
        raise ValueError("Invalid clock prefix or scale")
    if len(origin)!=3 or any(not math.isfinite(x) or abs(x)>1000 for x in origin):
        raise ValueError("Invalid origin")
    pi=math.pi
    teal,ink,gold,ivory,red="#cd1c28","#152839","#c7c5bd","#f5f5f7","#e34028"
    nodes=[]
    def xyz(v):
        return [round(x*scale,7) for x in v]
    def add(t,p,c=teal,f="enamel",rot=0,**extra):
        o=dict(type=t,position=xyz(p),color=c,finish=f,**extra)
        if rot:o["rotation"]=[0,0,rot]
        nodes.append(o)
        return o
    def ring(r,w,z,c=gold):
        return add("torus",[0,1.27,z],c,"steel",majorRadius=r*scale,radius=w*scale)
    def bar(path,r,c=gold):
        return add("tube",[0,0,0],c,"steel",radius=r*scale,path=[xyz(v) for v in path])
    def dial(radius,h,z,c,f):
        o=add("cylinder",[0,1.27,z],c,f,size=xyz([2*radius,h,2*radius]))
        o["rotation"]=[pi/2,0,0]
    dial(1,.56,0,teal,"enamel")
    ring(.94,.067,.264,teal)
    ring(.87,.035,.316,teal)
    dial(.86,.04,.288,ivory,"ceramic")
    ring(.40,.004,.31,ink)
    for i in range(60):
        a=i*pi/30
        major=i%5==0
        r=.778 if major else .798
        add("box",[r*math.sin(a),1.27+r*math.cos(a),.314],ink,"plastic",-a,
            size=xyz([.029 if major else .012,.079 if major else .035,.008]))
        if major:
            nodes.append(dict(type="text",position=xyz([.624*math.sin(a),1.27+.624*math.cos(a),.32]),
                              color=ink,size=xyz([.24,.219,.01]),text=str(i//5 or 12)))
    nodes.append(dict(type="text",position=xyz([0,.98,.32]),color=teal,
                      size=xyz([.30,.059,.01]),text="QUARTZ"))
    for sign in [-1,1]:
        def pt(x,y,z=0):
            return [x*sign,y,z]
        bar([pt(.46,.46),pt(.68,.055)],.065)
        add("sphere",pt(.68,.055),ink,"rubber",size=xyz([.21,.11,.29]))
        bar([pt(.48,2.04),pt(.68,2.41)],.052)
        profile=[[0,.286],[.12,.278],[.21,.246],[.28,.2],[.327,.125],[.36,.023],[.36,0],[.39,0],[.39,.035],[.372,.05],[.353,.14],[.30,.22],[.22,.272],[.13,.304],[0,.312]]
        bell=add("lathe",pt(.677,2.38),teal,"enamel",-sign*.51,
                 profile=[xyz(row) for row in profile])
        bell["id"]=prefix+("_left" if sign<0 else "_right")
        add("torus",pt(.677,2.38),gold,"steel",majorRadius=.386*scale,radius=.024*scale,
            rotation=[pi/2,-sign*.51,0])
        add("sphere",pt(.839,2.67),gold,"steel",size=xyz([.125,.09,.125]))
    bar([[-.7,2.45,-.09],[-.53,2.79,-.09],[0,2.93,-.09],[.53,2.79,-.09],[.7,2.45,-.09]],.034)
    tracks=[]
    def joint(name,p,children,keys,easing="linear"):
        target=prefix+"_"+name
        nodes.append(dict(id=target,type="group",position=xyz(p),children=children))
        tracks.append(dict(target=target,property="rotation",easing=easing,
                           keys=[dict(time=t,value=[0,0,a]) for t,a in keys]))
    def piece(t,p,s,c,f):
        return dict(type=t,position=xyz(p),size=xyz(s),color=c,finish=f)
    for name,length,w,z,c,start,period in [
        ("hour",.386,.068,.345,ink,10+10/60,43200),
        ("minute",.538,.049,.38,ink,10,3600),
        ("second",.718,.015,.414,red,28,60)]:
        joint(name,[0,1.27,z],[piece("box",[0,(length-.115)/2,0],[w,length+.115,.018],c,"enamel")],
              [(t,-2*pi*(start/(12 if name=="hour" else 60)+t/period)) for t in (0,5)])
    dial(.062,.062,.437,gold,"steel")
    joint("hammer",[0,2.21,0],[piece("cylinder",[0,.224,0],[.049,.448,.049],ink,"steel"),
        piece("sphere",[0,.44,0],[.224,.132,.178],gold,"steel")],
        [(0,0),(1,0)]+[(round(1+i*.08,3),.50*(-1)**i) for i in range(1,46)]+[(4.76,0),(5,0)],"smooth")
    return dict(type="group",id=prefix,position=list(origin),children=nodes),tracks


if __name__=="__main__":
    clock,tracks=alarm_clock()
    scene=[clock,dict(type="box",id="desk",size=[15,.16,14],position=[0,-.08,0],color="#b56e4b"),
           dict(type="box",id="wall",size=[20,10,.1],position=[0,4,-3],color="#aac5bf")]
    for i in range(-8,9):
        scene.append(dict(type="box",size=[.034,8,.07],position=[i*.72,3,-2.93],color="#88aca9"))
    shot=dict(start=0,end=5,hideCharacter=True,environment="custom",position=[0,0,0],motion="idle",
              timeOfDay="morning",camera="wide",orbit={"actor":"hafiz","height":2.12,"aim":1.46,"radius":5.48,"from":32,"to":-20})
    print(json.dumps(dict(version=1,universe="hafiz-v1",motionRig="articulated",aspect="landscape",
          character="HAFIZ_001",title="Hafiz • Pukul sepuluh lewat sepuluh",duration=5,
          shots=[shot],objects=scene,tracks=tracks),ensure_ascii=False))
