"""Original articulated desk fan for HAFIZ. Reference and joint guide in references/props.md."""
from math import pi, sin, cos, isfinite
import re


def desk_fan(prefix="fan", origin=(0, 0, 0), units_per_metre=1.8):
    """Return one group and a 5-second example track list. Dimensions authored in cm."""
    if not re.fullmatch("[a-z][a-z0-9_]{0,39}", prefix) or not 0 < units_per_metre <= 50:
        raise ValueError("Invalid prefix or scale")
    if len(origin)!=3 or not all(isfinite(v) and abs(v)<=1000 for v in origin):
        raise ValueError("Invalid origin")
    def cm(seq):
        return [round(n*units_per_metre/100,7) for n in seq]
    def group(name,pos=(0,0,0),angle=0):
        return dict(type="group",id=prefix+"_"+name,position=cm(pos),rotation=[0,0,angle],children=[])
    def add(parent,*items):
        parent["children"].extend(items)
    def part(kind,pos,size,color,rotation=(0,0,0)):
        return dict(type=kind,position=cm(pos),size=cm(size),color="#"+color,rotation=list(rotation))
    cyl,ball,box="cylinder","sphere","box"
    black,grey,rim,blade="448cc7","3275aa","bed1db","198dc6"
    body=group("base")
    body["position"]=list(origin)
    add(body,part(cyl,(0,.52,0),(22.8,1.04,22.8),black),
        part(cyl,(0,1,0),(22.85,.2,22.85),rim),
        part(ball,(0,1,0),(22.8,3.6,22.8),black),
        part(cyl,(0,2.69,4.6),(10,.55,5.1),grey),
        part(box,(0,8,-2.3),(5.1,12,4.5),black),
        part(cyl,(0,13.1,-2.3),(4.9,1.5,4.9),grey))
    for side in [-1,1]:
        add(body,part(box,(side*2.54,7.85,-2.3),(1.16,11.8,4.4),black,(0,0,side*.09)))
    tracks=[]
    def track(name,prop,rows,ease="smooth"):
        tracks.append(dict(target=prefix+"_"+name,property=prop,easing=ease,
                           keys=[dict(time=t,value=v) for t,v in rows]))
    for i in range(4):
        x=(i-1.5)*2.05
        key=group("key"+str(i),(x,3.12,4.6))
        add(body,part(cyl,(x,2.98,4.6),(1.86,.09,1.86),"0d121a"),key)
        add(key,part(cyl,(0,0,0),(1.57,.64,1.57),"f1f1ef"))
        label=part("text",(0,.33,0),(.8,.85,.01),"255486",(-pi/2,0,0))
        label["text"]=str(i)
        add(key,label)
        if i in (0,2):
            track("key"+str(i),"position",[(t,cm((x,3.12-(.26 if state==i else 0),4.6)))
                  for t,state in [(0,0),(.42,0),(.55,2),(4.08,2),(4.21,0),(5,0)]])
    yaw=group("swing",(0,13.8,-2.3))
    head=group("tilt",(0,16.2,0))
    add(body,yaw)
    add(yaw,part(cyl,(0,7.95,0),(3.6,16.3,3.6),black),
        part(cyl,(0,15.65,0),(4.5,5,4.5),grey,(0,0,pi/2)),head)
    zaxis=(pi/2,0,0)
    add(head,part(cyl,(0,0,-2.1),(9.6,10.9,9.6),black,zaxis),
        part(ball,(0,0,-7.2),(9.53,9.53,2.5),grey),
        part(cyl,(0,0,3.95),(2.1,2.1,2.1),rim,zaxis))
    for i in range(6):
        add(head,part(cyl,(0,0,-6.8+.48*i),(9.75,.16,9.75),grey,zaxis))
    pin=group("pin",(0,5.65,-4.2))
    add(pin,part(cyl,(0,0,0),(1.12,2.3,1.12),grey),part(cyl,(0,1,0),(1.6,.6,1.6),black))
    add(head,pin)
    track("pin","position",[(t,cm((0,y,-4.2))) for t,y in [(0,5.65),(.8,5.65),(1,4.97),(4,4.97),(4.2,5.65)]])
    cage=group("guard",(0,0,5.6))
    rotor=group("rotor",(0,0,5.6))
    add(head,cage,rotor)
    for i in range(3):
        wing=group("blade"+str(i+1),angle=2*pi*i/3)
        add(wing,part(ball,(1.25,8.35,0),(12.2,13.7,.74),blade,(0,.16,.13)))
        add(rotor,wing)
    add(rotor,part(cyl,(0,0,0),(5.85,2.68,5.85),grey,zaxis))
    # Fixed front and rear grilles, with the rotor centred between them.
    for face in [-1,1]:
        z=face*2.36
        for radius in [12.5,15.6,16.76]:
            add(cage,dict(type="torus",position=cm((0,0,z)),color="#bec5c9",finish="steel",
                          majorRadius=cm([radius])[0],radius=cm([.16 if radius>16 else .066])[0]))
        for j in range(88):
            a=j*pi/44
            add(cage,part(box,(10*cos(a),10*sin(a),z),(.093,13.54,.093),"c0c7ce",(0,0,a-pi/2)))
    for i in range(24):
        a=i*pi/12
        add(cage,part(box,(16.77*cos(a),16.77*sin(a),0),(.29,.35,4.7),black,(0,0,a)))
    add(cage,part(cyl,(0,0,2.54),(11.6,.52,11.6),rim,zaxis),
        part(cyl,(0,0,2.86),(11.3,.23,11.3),black,zaxis))
    add(cage,part(cyl,(0,0,-2.37),(7.0,.36,7.0),grey,zaxis))
    add(body,part(ball,(0,2.98,2.5),(1.4,.32,.8),"99cf3d"))
    track("swing","rotation",[(t,[0,y,0]) for t,y in [(0,0),(1,0),(1.95,-.61),(3.26,.63),(4.12,.05),(5,.05)]])
    track("tilt","rotation",[(0,[0,0,0]),(2.3,[0,0,0]),(3.15,[-.19,0,0]),(5,[-.19,0,0])])
    # Continuous angular velocity with a short quadratic run-up and coast-down.
    def phase(t):
        u=max(0,min(t-.55,4.35))
        return 8*(u*u/1.2 if u<.6 else u-.3 if u<3.55 else 3.65-(4.35-u)**2/1.6)
    track("rotor","rotation",[(i/20,[0,0,phase(i/20)]) for i in range(101)],"linear")
    return body,tracks
