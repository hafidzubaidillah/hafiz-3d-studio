#!/usr/bin/env python3
"""Structural preflight and ZIP packer for HAFIZ Studio 5.3.74; not a renderer."""
import argparse
import tempfile
from urllib.parse import urlsplit
import json
import math
import re
import shutil
import struct
import subprocess
import wave
import zipfile
from pathlib import Path, PurePosixPath

MIB = 1024 * 1024
CAST = set("HAFIZ_001 MAMA_002 PAPA_003 HANA_004 ATQO_005 RAKA_006 NAUFAL_007 BU_RATNA_008 PAK_BAYU_009 BU_SARI_010 NISA_011 BIMO_012".split())
MOTIONS = {"idle", "walk", "talk", "wave"}
ACTIONS = MOTIONS | {"dance", "run", "sitDown", "sit", "standUp", "reach", "pickUp"}
AUDIO = ("audio/narration.mp3", "audio/narration.wav", "audio/soundtrack.mp3", "audio/soundtrack.wav")
def require(ok, msg):
    if not ok:
        raise ValueError(msg)
def number(v):
    return type(v) in (int, float) and math.isfinite(v)
def vector(v, positive=False):
    return isinstance(v, list) and len(v)==3 and all(number(x) and abs(x)<=1000 and (not positive or x>0) for x in v)
def window(row, d):
    return number(row.get("start")) and number(row.get("end")) and 0<=row["start"]<row["end"]<=d+1e-7
def duration(v):
    require(number(v) and 0<v<=600, "Duration must be 0–600 seconds")
    return v
def objects(rows, ids, nested=False):
    for item in rows:
        typ=item.get("type")
        require(typ in {"group","box","leaf","sphere","cone","cylinder","text","lathe","tube","torus"}, "Unsupported object type")
        if "finish" in item:
            require(typ not in ("text","group") and item["finish"] in ("enamel","brass","steel","rubber","ceramic","plastic","clearPlastic"), "Invalid material finish")
        if "edgeRadius" in item:
            require(typ=="box" and vector(item.get("size"),True) and number(item["edgeRadius"]) and 0<=item["edgeRadius"]<=min(item["size"])/2,"Invalid edge radius")
        if "opacity" in item or item.get("finish")=="clearPlastic":
            require(item.get("finish")=="clearPlastic" and item.get("surface","plain")=="plain" and number(item.get("opacity",.34)) and 0<item.get("opacity",.34)<=1,"Invalid clear plastic")
        if "contactShadows" in item:
            patches=item["contactShadows"]
            require(typ=="group" and isinstance(patches,list) and len(patches)<=12,"Invalid contact shadows")
            for patch in patches:
                require(isinstance(patch,dict) and vector(patch.get("at")) and all(number(patch.get(k)) and 0<patch[k]<=1000 for k in ("width","depth")) and number(patch.get("opacity",.42)) and 0<=patch.get("opacity",.42)<=1,"Invalid contact shadow")
        ident=item.get("id")
        if ident is not None:
            require(isinstance(ident,str) and re.fullmatch(r"[a-zA-Z0-9_-]{1,80}",ident) and ident not in ids, "Duplicate/invalid object ID")
            ids.add(ident)
        for k in ("position","rotation"):
            if k in item: require(vector(item[k]), "Invalid object "+k)
        if item.get("collider")=="solid":
            rot=item.get("rotation",[0,0,0])
            require(not nested and typ=="box" and ident and rot[0]==rot[2]==0,"Solid requires named upright top-level box")
        if typ=="group": objects(item.get("children",[]),ids, True)
        elif typ=="text":
            size=item.get("size")
            require(vector(size,True) and .125<=size[0]/size[1]<=16, "Invalid label size")
            label=item.get("text")
            require(isinstance(label,str) and label.strip() and len(label.encode("utf-16-le"))//2<=160 and len(label.split("\n"))<=4, "Invalid label text")
            for k in ("color","background"):
                if k in item: require(isinstance(item[k],str) and re.fullmatch(r"#[0-9a-fA-F]{6}",item[k]), "Invalid label color")
        else:
            if typ in ("tube","lathe","torus"):
                require("size" not in item,"Use local curve dimensions instead of size")
                if typ!="lathe":
                    r=item.get("radius")
                    require(number(r) and 0<r<=1000,"Invalid tube radius")
                if typ=="torus":
                    major=item.get("majorRadius")
                    require(number(major) and r<major<=1000,"Invalid ring radius")
                else:
                    points=item.get("path" if typ=="tube" else "profile")
                    dim=3 if typ=="tube" else 2
                    require(isinstance(points,list) and 2<=len(points)<=32 and all(isinstance(v,list) and len(v)==dim and all(number(x) and abs(x)<=1000 for x in v) for v in points) and all(a!=b for a,b in zip(points,points[1:])),"Invalid curve points")
                    if typ=="lathe":
                        require(min(v[0] for v in points)>=0 and max(v[0] for v in points)>0 and len(set(v[1] for v in points))>1,"Invalid lathe profile")
            else:
                require(vector(item.get("size"),True), "Object size must be positive XYZ")
            require(re.fullmatch(r"#[0-9a-fA-F]{6}",item.get("color","")), "Invalid object color")
def no_overlap(rows, key):
    groups={}
    for r in rows: groups.setdefault(key(r),[]).append(r)
    for g in groups.values():
        g.sort(key=lambda r:r["start"])
        require(all(a["end"]<=b["start"]+1e-8 for a,b in zip(g,g[1:])), "Overlapping time windows")
def tracks(rows,d,targets,seen,upper=None):
    require(len(rows)<=800 and sum(t.get("mode")!="additive" for t in rows)<=200,"Too many tracks")
    windows={}
    for tr in rows:
        mode=tr.get("mode","absolute")
        require(mode in {"absolute","additive"},"Invalid track mode")
        additive=mode=="additive"
        target,prop=tr.get("target"),tr.get("property")
        require(target in targets and prop in {"position","rotation","scale"}, "Invalid track target/property: "+str(target))
        require((additive or (target,prop) not in seen) and tr.get("easing","linear") in {"linear","smooth"}, "Duplicate track or invalid easing")
        if not additive: seen.add((target,prop))
        last=-1
        require(tr.get("keys") and len(tr["keys"])<=1000, "Empty or excessive track keys")
        if "reachWindow" in tr:
            require(tr["reachWindow"] is True and not additive and upper and target in upper and target.endswith(("Arm","Elbow")) and prop=="rotation" and len(tr["keys"])==4,"Invalid reach window")
        for k in tr["keys"]:
            t=k.get("time")
            require(number(t) and last<t<=d and t>=0 and vector(k.get("value"),prop=="scale"), "Invalid track key")
            last=t
        if additive:
            keys=tr["keys"]
            require(upper and target in upper and prop=="rotation" and len(keys)>=3 and all(v==0 for v in keys[0]["value"]+keys[-1]["value"]) and all(abs(v)<=.75 for k in keys for v in k["value"]),"Invalid additive track")
            a,b=keys[0]["time"],keys[-1]["time"]
            group=windows.setdefault(target,[])
            require(not any(a<y and x<b for x,y in group),"Overlapping additive track")
            group.append((a,b))
def particle_count(e):
    if e["type"]=="water": return 96
    if e["type"]=="fire": return 12+e.get("count",24)
    return 1 if e["type"]=="puddle" else e.get("count",3 if e["type"]=="ripple" else 32)
def check_effects(rows):
    require(isinstance(rows,list) and len(rows)<=128,"Invalid effects list")
    for e in rows:
        require(isinstance(e,dict) and e.get("type") in {"water","fire","puddle","ripple","splash","rain","steam","dust","sparkle"} and vector(e.get("position")),"Invalid effect")
        require(type(e.get("count",1)) is int and 1<=e.get("count",1)<=256 and number(e.get("size",1)) and .05<=e.get("size",1)<=20,"Invalid effect size/count")
        if "reflection" in e: require(e["type"]=="water" and number(e["reflection"]) and 0<=e["reflection"]<=1,"Invalid water reflection")
        if e["type"]=="water": require(number(e.get("depth")) and 0<e["depth"]<=20,"Invalid water depth")
        if "color" in e: require(isinstance(e["color"],str) and re.fullmatch(r"#[0-9a-fA-F]{6}",e["color"]),"Invalid effect color")
    require(sum(map(particle_count,rows))<=4096,"Too many particles")
def check_custom_lights(p,d):
    visual=p.get("visual",{})
    require(isinstance(visual,dict),"Invalid visual settings")
    require(visual.get("shadowSize",2048) in (512,1024,2048),"Invalid shadow size")
    rows=visual.get("lights",[])
    require(isinstance(rows,list) and len(rows)<=8,"Maximum eight lights")
    shadows=0
    def level(data,key,low,high):
        if key in data:
            v=data[key]
            require(number(v) and low<=v<=high,"Invalid light "+key)
    def values(data):
        require(isinstance(data,dict),"Invalid light or key")
        level(data,"intensity",0,100)
        if "position" in data:
            require(vector(data["position"]),"Invalid light position")
        for field in ("color","ground"):
            if field in data:
                require(isinstance(data[field],str) and re.fullmatch(r"#[0-9a-fA-F]{6}",data[field]),"Invalid light color")
    level(visual,"exposure",.1,4)
    for row in rows:
        values(row)
        kind=row.get("type")
        require(kind in ("directional","hemisphere","point","spot"),"Unknown light type")
        require(type(row.get("shadow",False)) is bool,"Invalid shadow flag")
        if row.get("shadow"):
            require(kind!="hemisphere","Hemisphere cannot cast a shadow")
            shadows+=1
        if kind in ("directional","spot") and "target" in row:
            require(vector(row["target"]),"Invalid light target")
        if kind in ("point","spot"):
            level(row,"distance",0,1000)
        if kind=="spot":
            level(row,"angle",.05,1.5)
            level(row,"penumbra",0,1)
        if kind=="directional" and row.get("shadow"):
            level(row,"shadowBounds",1,50)
        if "keys" in row:
            keys=row["keys"]
            require(isinstance(keys,list) and 1<=len(keys)<=300,"Invalid light keys")
            last=-1
            for k in keys:
                values(k)
                t=k.get("time")
                require(number(t) and 0<=t<=d and last<t,"Light keys must increase within duration")
                last=t
    require(shadows<=2,"Maximum two shadow lights")

def check_sources(s):
    if "sources" not in s:
        return
    cfg=s["sources"]
    require(isinstance(cfg,dict),"Invalid light sources")
    power=cfg.get("skyPower",1)
    require(number(power) and 0<=power<=4,"Invalid skyPower")
    if "shadowCenter" in cfg:
        require(vector(cfg["shadowCenter"]),"Invalid shadow center")
    if "direction" in cfg:
        require(vector(cfg["direction"]) and cfg["direction"][1]>0,"Invalid light direction")
    lamps=cfg.get("lamps",[])
    require(isinstance(lamps,list) and len(lamps)<=4,"Invalid lamps")
    require(sum(isinstance(l,dict) and l.get("shadow") is True for l in lamps)<=1,"Select one lamp shadow")
    for lamp in lamps:
        require(isinstance(lamp,dict) and vector(lamp.get("position")),"Invalid lamp position")
        require(type(lamp.get("shadow",False)) is bool,"Invalid lamp shadow")
        require(number(lamp.get("power")) and 0<=lamp["power"]<=300,"Invalid lamp power")
        require(number(lamp.get("range")) and 0<lamp["range"]<=100,"Invalid lamp range")
        color=lamp.get("color","#ffd196")
        require(isinstance(color,str) and re.fullmatch(r"#[a-fA-F0-9]{6}",color),"Invalid lamp color")
        if "keys" in lamp:
            keys=lamp["keys"]
            require(isinstance(keys,list) and 1<=len(keys)<=60,"Invalid lamp keys")
            last=-1
            for key in keys:
                require(isinstance(key,list) and len(key)==2 and all(number(x) for x in key)
                        and 0<=key[0]<=s["end"]-s["start"]+1e-6 and last<key[0]
                        and 0<=key[1]<=1,"Invalid lamp key")
                last=key[0]

def check_carry(rows,tracks,objects,d):
    top={o.get("id") for o in objects}
    for a in rows:
        if "carry" not in a: continue
        c=a["carry"]
        require(a["object"] in top and a.get("joint") in ("leftHand","rightHand") and "to" not in a and "offset" not in a,"Use a top-level carry object and one hand")
        require(isinstance(c,dict) and vector(c.get("grip")) and number(c.get("pick")) and c["pick"]>=0 and number(c.get("clearance",0)) and 0<=c.get("clearance",0)<=.35,"Invalid carry grip, clearance or pickup")
        keys=c.get("keys")
        require(isinstance(keys,list) and 2<=len(keys)<=64,"Use 2–64 carry keys")
        moving=c.get("space")=="torso"
        span=a["end"]-a["start"]
        require("space" not in c or moving,"Invalid carry space")
        require(moving or (c["pick"]>0 and not {"wrist","secondGrip","secondWrist"}.intersection(c)),"Use torso space for moving grips")
        require("secondWrist" not in c or "secondGrip" in c,"Missing second grip")
        for field in ("wrist","secondGrip","secondWrist"):
            if field in c: require(vector(c[field]),"Invalid grip vector")
        prev=c["pick"]
        for i,k in enumerate(keys):
            require(isinstance(k,dict) and number(k.get("time")) and vector(k.get("position")),"Invalid carry key")
            require((k["time"]==0 if i==0 and prev==0 else prev<k["time"]) and (k["time"]<=span+1e-7 if moving else k["time"]<span),"Invalid carry time")
            if "rotation" in k: require(moving and vector(k["rotation"]),"Invalid prop rotation")
            if "space" in k: require(moving and k["space"]=="world","Invalid key space")
            prev=k["time"]
        require(not moving or keys[-1].get("space")=="world" or (abs(prev-span)<=1e-7 and a["end"]==d),"Missing world release")
        require(not any(t.get("target")==a["object"] and (t.get("property")=="position" or moving and t.get("property")=="rotation") for t in tracks),"Carry conflicts with prop track")
        for b in rows:
            if a is b: continue
            require(b["object"]!=a["object"] or "carry" in b,"Mixed attachment and carry")
            if a["start"]<b["end"] and b["start"]<a["end"]:
                for anchor in (b,b.get("to")):
                    if isinstance(anchor,dict): require(anchor.get("actor")!=a["actor"] or (anchor.get("joint")!=a["joint"] and "secondGrip" not in c),"Overlapping hand use")

BODY_LIMITS={"hipOffset":(.24,.52,.32),"pelvis":(.36,.55,.3),"neck":(.4,.45,.32),"spine":(.98,.75,.48)}
for side in ("left","right"):
    for name,limits in {"Shoulder":(.08,.12,.12),"Leg":(2.1,.75,.85),"Knee":(2.6,0,0),"Foot":(1,.75,.5)}.items():
        BODY_LIMITS[side+name]=limits

def timeline(p,d,actors,ids,seen,location=None):
    check_effects(p.get("effects",[]))
    for e in p.get("effects",[]): require(window(e,d),"Invalid effect interval")
    last=0
    for index,s in enumerate(p.get("shots",[])):
        check_sources(s)
        if "sources" in s and ("lighting" in s.get("cinematic",{}) or s.get("look",p.get("look","original"))!="original"):
            print("WARNING: shot sources override look and cinematic.lighting at",s.get("start"))
        if "dressing" in s: require(s["dressing"] in ("classic","quiet","balanced"),"Invalid scenery dressing")
        if "slowMotion" in s:
            m=s["slowMotion"]
            require(isinstance(m,dict) and all(number(m.get(k)) for k in ("at","duration","rate","ramp")) and number(s.get("start")) and number(s.get("end")),"Invalid slow motion fields")
            span=s["end"]-s["start"]
            require(m["at"]>0 and m["at"]+m["duration"]<span and 0<=m["rate"]<1 and 0<2*m["ramp"]<m["duration"] and (1-m["rate"])*(m["duration"]-m["ramp"])<=1.5*(span-m["duration"]),"Invalid slow motion timing")
        if "cameraBlend" in s:
            require(index>0,"No previous camera")
            prev=p["shots"][index-1]
            a,b=[row.get("rig") or row.get("pov") for row in (prev,s)]
            span=s["cameraBlend"]
            require(number(span) and 0<span<=min(prev["end"]-prev["start"],s["end"]-s["start"])+1e-7 and prev.get("environment")==s.get("environment") and a and b and a["actor"]==b["actor"],"Invalid camera blend")
            for c in (a,b):
                if "subject" in c:
                    who=c["subject"]
                    require(all((not row.get("hideCharacter")) if who=="hafiz" else who in row.get("cast",{}) and row["cast"][who].get("visible",True) for row in (prev,s)),"Missing blend subject")
        require(window(s,d) and abs(s["start"]-last)<=1e-6, "Shot gap/overlap")
        require(s.get("motion") in MOTIONS and s.get("camera") in {"wide","close","orbit"}, "Invalid shot motion/camera")
        if "opening" in s:
            lines=s["opening"]
            require(isinstance(lines,list) and len(lines)==2 and all(isinstance(x,str) and x.strip() and len(x.encode("utf-16-le"))<=64 for x in lines),"Invalid opening")
        if "contactFloor" in s:
            require(number(s["contactFloor"]) and abs(s["contactFloor"])<=1000,"Invalid contact floor")
        if "windowLight" in s:
            w=s["windowLight"]
            require(isinstance(w,dict) and vector(w.get("position")) and all(number(w.get(k)) and .1<=w[k]<=30 for k in ("width","height")) and number(w.get("yaw",0)) and abs(w.get("yaw",0))<=360,"Invalid window light")
        def on_screen(a):
            return a in actors and (not s.get("hideCharacter") if a=="hafiz" else a in s.get("cast",{}) and s["cast"][a].get("visible",True))
        def valid_span(delay,span):
            return number(delay) and number(span) and delay>=0 and span>0 and delay+span<=s["end"]-s["start"]+1e-6
        if "rig" in s:
            r=s["rig"]
            require(isinstance(r,dict) and "orbit" not in s and "pov" not in s and "camera" not in s.get("cinematic",{}) and on_screen(r.get("actor")) and r.get("mode") in ("pan","track","shoulder","follow") and vector(r.get("eye")),"Invalid camera rig")
            require(number(r.get("fov",45)) and 25<=r.get("fov",45)<=90 and number(r.get("aim",1.5)) and number(r.get("frameX",0)) and abs(r.get("frameX",0))<=.32,"Invalid rig composition")
            if r["mode"]=="follow": require(r["eye"][2]>=.8,"Invalid follow distance")
            if "trailRise" in r: require(r["mode"]=="follow" and number(r["trailRise"]) and 0<=r["trailRise"]<=4,"Invalid rear camera rise")
            if "arrive" in r:
                arc=r["arrive"]
                require(r["mode"]=="follow" and isinstance(arc,dict) and valid_span(arc.get("at"),arc.get("duration")) and number(arc.get("angle")) and abs(arc["angle"])<=180,"Invalid arrival arc")
            if r["mode"]=="shoulder":
                require(on_screen(r.get("subject")) and r["actor"]!=r["subject"] and abs(r["eye"][0])>=.55 and r["eye"][2]>=.8,"Invalid shoulder")
            else: require("subject" not in r,"Unexpected rig subject")
            if "waitAt" in r: require(vector(r["waitAt"]) and valid_span(r.get("wait"),r.get("blend")),"Invalid camera wait")
        ctrl=s.get("rig",s.get("pov",{}))
        if isinstance(ctrl,dict) and "blocks" in ctrl:
            blocks=ctrl["blocks"]
            require(isinstance(blocks,list) and len(blocks)<=64 and all(isinstance(n,str) and (location or s.get("environment")=="custom") and any(o.get("id")==n for o in (location or p).get("objects",[])) for n in blocks),"Invalid camera blockers")
        if "pov" in s:
            v=s["pov"]
            require(isinstance(v,dict) and v.get("actor") in actors and "orbit" not in s and "camera" not in s.get("cinematic",{}) and number(v.get("fov",55)) and 25<=v.get("fov",55)<=90,"Invalid POV camera")
            def visible(actor):
                return not s.get("hideCharacter") if actor=="hafiz" else actor in s.get("cast",{}) and s["cast"][actor].get("visible",True)
            if "glance" in v:
                g=v["glance"]
                require(isinstance(g,dict) and vector(g.get("from")) and valid_span(g.get("delay"),g.get("duration")),"Invalid POV glance")
            require(visible(v["actor"]),"Hidden POV actor")
            if "object" in v:
                require((location or s.get("environment")=="custom") and any(o.get("id")==v["object"] for o in (location or p).get("objects",[])),"POV needs a local top-level object")
            if "subject" in v: require(visible(v["subject"]),"Hidden POV subject")
            require(("object" in v)!=("subject" in v) and (v.get("object") in ids if "object" in v else v.get("subject") in actors and v["subject"]!=v["actor"]),"Invalid POV target")
        if "orbit" in s:
            o=s["orbit"]
            require(isinstance(o,dict) and number(o.get("baseY",0)) and abs(o.get("baseY",0))<=100,"Invalid orbit base")
            require(isinstance(o,dict) and o.get("actor") in actors and all(number(o.get(k)) for k in ("from","to","height","aim","radius")) and .5<=o["radius"]<=100 and max(abs(o["from"]),abs(o["to"]))<=3600 and max(abs(o["height"]),abs(o["aim"]))<=100 and "camera" not in s.get("cinematic",{}),"Invalid orbit")
        last=s["end"]
        for a,c in s.get("cast",{}).items():
            require(a in actors-{"hafiz"} and isinstance(c,dict) and vector(c.get("position")) and c.get("motion","idle") in ("idle","walk","talk","wave") and c.get("expression","neutral") in ("neutral","surprised") and number(c.get("yaw",0)) and isinstance(c.get("visible",True),bool), "Invalid shot cast. Use performance for other expressions.")
        local=s["end"]-s["start"]; cin=s.get("cinematic",{}); prev=-1
        for k in cin.get("camera",[]):
            t=k.get("time")
            require(number(t) and prev<t<=local+1e-7 and t>=0 and vector(k.get("eye")) and vector(k.get("target")) and math.dist(k["eye"],k["target"])>.01 and number(k.get("fov")) and 15<=k["fov"]<=100,"Invalid cinematic camera key")
            prev=t
        require(all(number(cin.get(x,0)) and cin.get(x,0)>=0 for x in ("fadeIn","fadeOut")) and cin.get("fadeIn",0)+cin.get("fadeOut",0)<=local+1e-8,"Invalid fade")
    require(abs(last-d)<=1e-6,"Shots must cover duration")
    clips=list(p.get("performance",[]))
    for route in p.get("blocking",[]):
        marks=route["marks"]
        require(isinstance(marks,list) and 2<=len(marks)<=64 and all(vector(m) for m in marks),"Invalid blocking marks")
        for (t,x,z),(u,b,c) in zip(marks,marks[1:]):
            require(u-t>=.25 and .1<=math.hypot(x-b,z-c)<=6*(u-t),"Invalid blocking leg")
            clips.append(dict(actor=route["actor"],action="walk",start=t,end=u,position=[x,0,z],to=[b,0,c],locomotion="grounded",gait="natural"))
    for a in clips:
        require(window(a,d) and a.get("actor") in actors and a.get("action") in ACTIONS and vector(a.get("position")),"Invalid performance")
        require(number(a.get("intensity",0)) and 0<=a.get("intensity",0)<=1,"Invalid intensity")
        require(number(a.get("faceIntensity",0)) and 0<=a.get("faceIntensity",0)<=1,"Invalid face intensity")
        require(a.get("actingGesture","auto") in {"auto","explain","shrug","recoil","laugh","insist","think","celebrate","listen"},"Invalid acting gesture")
        if "poseSparse" in a: require(type(a["poseSparse"]) is bool and "poseKeys" in a,"Invalid sparse pose")
        if "poseEase" in a: require(a["poseEase"]=="flow" and "poseKeys" in a,"Invalid pose easing")
        poses=[a["pose"]] if "pose" in a else []
        if "poseKeys" in a:
            keys=a["poseKeys"]
            require(not poses and isinstance(keys,list) and 2<=len(keys)<=64,"Invalid pose sequence")
            prev=-1
            for key in keys:
                require(isinstance(key,dict) and number(key.get("time")) and 0<=key["time"]<=a["end"]-a["start"]+1e-7 and key["time"]>prev,"Invalid pose time")
                prev=key["time"]
                pose=key.get("pose")
                require(isinstance(pose,dict) and (a.get("poseSparse") or not poses or pose.keys()==poses[0].keys()),"Invalid pose key")
                poses.append(pose)
            for item in p.get("attachments",[]):
                if item.get("to") and item["start"]<a["end"] and item["end"]>a["start"]:
                    require(a["actor"] not in (item["actor"],item["to"]["actor"]),"Pose sequence overlaps handoff")
        mode=a.get("bodyMode")
        if "jump" in a:
            j=a["jump"]
            require(isinstance(j,dict) and mode=="manual" and "supportFoot" not in a and a["action"]=="idle" and "poseKeys" in a and all(number(j.get(k)) for k in ("takeoff","land","height")) and 0<=j["takeoff"]<j["land"]<=a["end"]-a["start"]+1e-7 and 0<j["height"]<=5,"Invalid jump")
        if "bodyMode" in a:
            require(mode in ("manual","planted","upper") and poses and not (mode=="planted" and ("yawEnd" in a or a["action"]=="sit")),"Invalid body pose mode")
        if "supportFoot" in a:
            require(mode=="manual" and a["supportFoot"] in ("left","right") and a["action"]!="sit" and "yawEnd" not in a,"Invalid support foot")
        for pose in poses:
            require(isinstance(pose,dict) and pose and ((a["action"] in {"idle","talk","sit"} and not a.get("locomotion") and not a.get("to")) or (mode=="upper" and a["action"] in ("walk","run") and a.get("locomotion")=="grounded" and a.get("to"))),"Invalid pose action")
            for joint,v in pose.items():
                if mode and joint in BODY_LIMITS:
                    require(mode!="upper" or joint not in ("hipOffset","pelvis"),"Upper pose cannot move hips")
                    require((mode=="manual" and not joint.startswith(a.get("supportFoot","-"))) or not joint.endswith(("Leg","Knee","Foot")),"Planted legs are solved automatically")
                    require(vector(v) and all(abs(x)<=limit for x,limit in zip(v,BODY_LIMITS[joint])) and not (joint.endswith("Knee") and v[0]<0 or joint=="hipOffset" and v[1]>.12),"Invalid body pose joint")
                    continue
                limit={"head":.85,"spine":.42}.get(joint,2.4)
                require(joint in "head spine leftArm rightArm leftElbow rightElbow leftHand rightHand".split() and vector(v) and max(map(abs,v))<=limit,"Invalid pose joint")
        if "sidestep" in a:
            require(a["sidestep"] in ("left","right") and a["action"]=="walk" and a.get("locomotion")=="grounded" and not a.get("backward") and not {"gesture","curve"}.intersection(a) and a.get("contact")!="avoid","Use straight grounded sidesteps")
        if "backward" in a: require(type(a["backward"]) is bool and a["action"]=="walk" and a.get("locomotion")=="grounded","Invalid backward walk")
        if "gait" in a: require(a["gait"]=="natural" and a.get("locomotion")=="grounded","Invalid gait")
        if "contact" in a:
            require(a["contact"] in ("check","avoid") and (a.get("locomotion")=="grounded" or (a["contact"]=="check" and "to" not in a)),"Invalid contact mode")
        if a["action"]=="dance":
            bpm=a.get("bpm",120);offset=a.get("offset",0)
            require(number(bpm) and 60<=bpm<=200 and number(offset) and abs(offset)<=10,"Invalid BPM or offset")
            require(a.get("style","mix") in ["mix","step","groove","kick","point"] and type(a.get("mirror",False)) is bool,"Invalid dance style or mirror")
            require(not set(a).intersection({"to","yawEnd","lookAt","reachTarget"}),"Use a stationary dance clip")
        if "to" in a: require(vector(a["to"]),"Invalid movement target")
        if a.get("locomotion")=="pivot":
            require(a["action"]=="idle" and number(a.get("yaw")) and number(a.get("yawEnd")),"Pivot needs idle with yaw and yawEnd")
            delta=abs(a["yawEnd"]-a["yaw"])
            require(.01<=delta<=math.pi+1e-6 and not set(a).intersection({"curve","to","gesture","lookAt"}),"Invalid pivot")
            require(a["end"]-a["start"] >= .2*(1+math.ceil(delta/(math.pi/4)-1e-9)),"Pivot too short")
        elif "locomotion" in a or "gesture" in a:
            require(a.get("locomotion")=="grounded" and a["action"] in ("walk","run") and "to" in a and a.get("gesture","wave")=="wave","Invalid locomotion or gesture")
            start,end=a["position"],a["to"]
            dt=a["end"]-a["start"]
            if "sidestep" in a: require(dt+1e-6>=.45*math.ceil(math.dist(start,end)/.42),"Sidestep too fast")
            require(dt>=.25 and start[1]==end[1] and 0<math.dist(start,end)<=6*dt and "yaw" not in a and "yawEnd" not in a,"Use a level path with automatic yaw and reasonable speed")
        if "lookAt" in a: require(a["lookAt"] in actors and a["lookAt"]!=a["actor"],"Invalid gaze target")
    no_overlap(clips,lambda r:r["actor"])
    previous={}
    for a in sorted(clips,key=lambda row:row["start"]):
        b=previous.get(a["actor"])
        previous[a["actor"]]=a
        if not b or b["end"]!=a["start"] or b.get("to")!=a["position"]: continue
        if not (a.get("backward") or b.get("backward") or a.get("sidestep") or b.get("sidestep")) or any(c.get("locomotion")!="grounded" for c in (a,b)): continue
        def heading(c,exit):
            start,end=c["position"],c["to"]
            if "curve" in c:
                require(vector(c["curve"]),"Invalid curve")
                if exit: start=c["curve"]
                else: end=c["curve"]
            return math.atan2(end[0]-start[0],end[2]-start[2])+(math.pi if c.get("backward") else {"right":-math.pi/2,"left":math.pi/2}.get(c.get("sidestep"),0))
        require(math.cos(heading(a,False)-heading(b,True))>(1-1e-10 if a.get("sidestep") or b.get("sidestep") else 1-1e-12),"Match body heading for backward or lateral transitions")
    for a in p.get("dialogue",[]):
        require(window(a,d) and a.get("actor") in actors and isinstance(a.get("text"),str) and 0<len(a["text"])<=120,"Invalid dialogue")
    no_overlap(p.get("dialogue",[]),lambda r:0)
    for a in p.get("attachments",[]):
        require(window(a,d) and a.get("actor") in actors and a.get("object") in ids and a.get("joint") in {"leftHand","rightHand"},"Invalid attachment")
    no_overlap(p.get("attachments",[]),lambda r:r["object"])
    check_carry(p.get("attachments",[]),p.get("tracks",[]),(location or p).get("objects",[]),d)
    joints="root spine pelvis head leftFoot rightFoot leftArm rightArm leftLeg rightLeg mouth leftElbow rightElbow leftKnee rightKnee leftHand rightHand".split()
    tracks(p.get("tracks",[]),d,ids|{a+"."+j for a in actors for j in joints},seen,{a+"."+j for a in actors for j in "head leftArm rightArm leftElbow rightElbow leftHand rightHand".split()})
def glb_check(path):
    with path.open("rb") as f:
        h=f.read(20)
        require(len(h)==20,"Truncated GLB")
        magic,ver,total,n,kind=struct.unpack("<4sIIII",h)
        require(magic==b"glTF" and ver==2 and total==path.stat().st_size and kind==0x4e4f534a and n<=8*MIB,"Invalid GLB 2.0")
        meta=json.loads(f.read(n))
    require(not any("uri" in a for a in meta.get("buffers",[])+meta.get("images",[])),"External GLB URI")
    require(not meta.get("extensionsRequired"),"Use GLB without required extensions/decoders")
    require(len(meta.get("nodes",[]))<=5000 and len(meta.get("images",[]))<=64 and sum(a.get("count",0) for a in meta.get("accessors",[]))<=12000000,"Model complexity limit")
    return {a.get("name") for a in meta.get("animations",[])}
def safe_asset(root,name):
    p=PurePosixPath(name)
    require(not p.is_absolute() and ".." not in p.parts and "\\" not in name,"Unsafe asset path")
    path=root.joinpath(*p.parts)
    require(path.is_file() and path.resolve().is_relative_to(root.resolve()) and not path.is_symlink(),"Missing/unsafe asset: "+name)
    return path
def clothing(c):
    require(c.get("outfit","default") in {"default","school","sleep","sport"},"Invalid outfit")
    if "wardrobe" not in c: return
    w=c["wardrobe"]
    require("outfit" not in c and isinstance(w,dict) and set(w)<={"style","top","pants","trim","shoes"} and w.get("style") in {"shirt","blazer","apron","hoodie"},"Invalid wardrobe")
    require(all(isinstance(v,str) and re.fullmatch(r"#[0-9a-fA-F]{6}",v) for k,v in w.items() if k!="style"),"Invalid wardrobe color")
def check_wearables(project):
    aliases={"hafiz":project,**{c["id"]:c for c in project.get("cast",[])}}
    story=project.get("format")=="hafiz-story-v1"
    require(not story or not {"wearables","clothPanels"}.intersection(project),"Put wearables in scenes")
    panel_count=0
    cloth_time=0
    count=0
    for scene in project["scenes"] if story else [project]:
        panels=scene.get("clothPanels",[])
        require(isinstance(panels,list),"Invalid cloth panels")
        panel_count+=len(panels)
        require(panel_count<=15,"Too many panels")
        for e in panels:
            require(isinstance(e,dict) and window(e,scene["duration"]),"Invalid panel times")
            span=e["end"]-e["start"]
            cloth_time+=span
            require(cloth_time<=36+1e-7 and 2.4<=span<=12 and e.get("pin") in ("rail","corners","corner","fourCorners"),"Invalid cloth panel")
            require(vector(e.get("position")) and all(abs(x)<=20 for x in e["position"]) and all(number(e.get(k)) and .2<=e[k]<=4 for k in ("width","height")),"Invalid panel dimensions")
            require(isinstance(e.get("color"),str) and re.fullmatch(r"#[0-9a-fA-F]{6}",e["color"]) and number(e.get("wind",0)) and abs(e.get("wind",0))<=2,"Invalid panel color or wind")
            require(e.get("fabric","cotton") in ("cotton","denim","jacket","scarf","stretch") and not any(k in e for k in ("to","rotation","rotationEnd")),"Invalid panel material")
            require("release" not in e or number(e["release"]) and 1.1<=e["release"]<=span-.75,"Invalid panel release")
            boxes=e.get("barriers",[])
            require(isinstance(boxes,list) and len(boxes)<=8 and all(isinstance(b,list) and len(b)==6 and all(number(x) and abs(x)<=20 for x in b) and all(b[i]<b[i+3] for i in range(3)) for b in boxes),"Invalid panel barriers")
        rows=scene.get("wearables",[])
        require(isinstance(rows,list),"Invalid wearables")
        count+=len(rows)
        require(count<=300,"Too many wearables")
        expanded=[]
        for row in rows:
            require(isinstance(row,dict) and window(row,scene["duration"]),"Invalid wearable interval")
            actor=row.get("actor")
            require(isinstance(actor,str) and actor in aliases,"Invalid wearable actor")
            c=aliases[actor]
            ident=c.get("identity")
            npc=c.get("npc",{})
            slots={"top","bottom","leftShoe","rightShoe","leftSock","rightSock"}
            if actor=="hafiz": slots.add("watch")
            if npc.get("cut")=="hijab" or ident in ("MAMA_002","BU_RATNA_008"): slots.update(("hijab","brooch"))
            if npc.get("glasses") or ident in ("PAPA_003","RAKA_006"): slots.add("glasses")
            if ident=="NAUFAL_007": slots.add("headphones")
            if ident=="PAK_BAYU_009": slots.add("cap")
            if ident=="HANA_004": slots.update(("leftBow","rightBow"))
            if ident=="BIMO_012" or npc.get("cut")=="spike": slots.add("headband")
            if ident=="NISA_011" or npc.get("cut")=="bob": slots.add("hairpin")
            if ident=="BU_SARI_010" or npc.get("cut")=="bun": slots.add("hairTie")
            style=c.get("wardrobe",{}).get("style")
            default=not style and c.get("outfit","default")=="default"
            if style=="apron" or default and ident=="BU_SARI_010": slots.add("apron")
            if style=="blazer" or c.get("outfit")=="school": slots.add("tie")
            if default and ident in ("NISA_011","HANA_004"): slots.add("bowTie")
            if row.get("slot")=="all":
                require(row.get("at")=="stored","Use stored for all wearable slots")
                expanded.extend(dict(row,slot=key) for key in slots)
            else:
                require(isinstance(row.get("slot"),str) and row["slot"] in slots,"Unavailable wearable slot")
                expanded.append(row)
            fields=("position","rotation","to","rotationEnd")
            at=row.get("at")
            if at=="cloth":
                span=row["end"]-row["start"]
                cloth_time+=span
                require(cloth_time<=36+1e-7 and 2.4<=span<=12 and row["slot"] in ("top","bottom","apron","hijab","tie","bowTie","leftSock","rightSock"),"Invalid cloth slot or time")
                require(row.get("fabric","cotton") in ("cotton","denim","jacket","scarf","stretch") and not any(k in row for k in fields),"Invalid fabric settings")
                require("release" not in row or number(row["release"]) and 1.1<=row["release"]<=span-.75,"Invalid cloth release")
                boxes=row.get("barriers",[])
                require(isinstance(boxes,list) and len(boxes)<=8 and all(isinstance(b,list) and len(b)==6 and all(number(x) and abs(x)<=20 for x in b) and all(b[i]<b[i+3] for i in range(3)) for b in boxes),"Invalid cloth barriers")
                continue
            require(not any(k in row for k in ("fabric","release","barriers")),"Fabric settings need cloth")
            require(at in ("stored","world","leftHand","rightHand") and
                    (at!="world" or "position" in row) and
                    all(k not in row or at!="stored" and vector(row[k]) for k in fields),"Invalid wearable placement")
        for event in expanded:
            if event.get("at")!="cloth": continue
            for other in expanded+scene.get("attachments",[]):
                if other is event or other.get("actor")!=event["actor"] or other["end"]<=event["start"] or other["start"]>=event["end"]: continue
                require(other.get("at") in ("world","stored") and not (event["slot"]=="hijab" and other.get("slot")=="brooch"),"Conflicting cloth or hand intervals")
        no_overlap(expanded,lambda r:(r["actor"],r["slot"]))

def validate(p,root):
    require("bake" not in p,"Compile with node tools/bake.mjs first")
    require(not ("blocking" in p and p.get("format")=="hafiz-story-v1"),"Put blocking in scenes")
    ids=set(); seen=set(); models=[]
    require(p.get("acting","legacy") in {"legacy","expressive"},"Invalid acting mode")
    require(p.get("aspect","landscape") in {"landscape","portrait"},"Invalid aspect")
    if p.get("environment")=="classroom":
        d=duration(p.get("duration",9))
        require(d>=1 and p.get("teacher","BU_RATNA_008")=="BU_RATNA_008","Classroom requires Bu Ratna and at least one second")
        c=p.get("crowd")
        require(isinstance(c,dict),"Missing crowd")
        n=c.get("count");seed=c.get("seed",12345)
        require(type(n) is int and 1<=n<=100 and type(seed) is int and 0<=seed<=4294967295,"Invalid class size or seed")
        for key,value in dict(type="students",style="anime-chibi-c",uniform="school",layout="classroom_seating",variation="automatic",animation="automatic").items():
            require(c.get(key,value)==value,"Unsupported crowd "+key)
        allowed=["HAFIZ_001","RAKA_006","NAUFAL_007","NISA_011","BIMO_012","ATQO_005","HANA_004"]
        a=c.get("students",allowed[:min(n,4)])
        require(isinstance(a,list) and "HAFIZ_001" in a and len(a)<=n and all(i in allowed for i in a) and len(set(a))==len(a),"Invalid student list")
        v=p.get("views",["wide","students","teacher"])
        require(isinstance(v,list) and 1<=len(v)<=30 and all(x in ["wide","students","teacher","hafiz"] for x in v),"Invalid views")
        require("wearables" not in p and "clothPanels" not in p,"Wearables require a built-in cast")
        return d,models
    if p.get("format")=="hafiz-custom-v1":
        d=duration(p.get("duration"));require(isinstance(p.get("title"),str) and p.get("aspect") in {"landscape","portrait"},"Custom title/aspect required")
        check_custom_lights(p,d)
        objects(p.get("objects",[]),ids)
        require(p.get("models") or p.get("objects"),"Empty scene")
        require(len(p.get("models",[]))<=24,"Too many GLB models")
        for m in p.get("models",[]):
            i=m.get("id");require(isinstance(i,str) and re.fullmatch(r"[a-zA-Z0-9_-]{1,80}",i) and i not in ids and i not in {"camera","target"},"Duplicate/reserved model ID");ids.add(i)
            name=m.get("file","");require(name.endswith(".glb"),"Expected .glb")
            path=safe_asset(root,name);models.append(name);clips=glb_check(path)
            if "clip" in m: require(m["clip"] in clips,"GLB clip not found")
        require(sum(safe_asset(root,n).stat().st_size for n in models)<=100*MIB,"Model memory budget exceeded")
        tracks(p.get("tracks",[]),d,ids|{"camera","target"},seen)
    else:
        require(p.get("universe")=="hafiz-v1" and p.get("motionRig")=="articulated","Use registered Hafiz universe")
        actors={"hafiz"}; identities={"HAFIZ_001"}
        clothing(p)
        require(len(p.get("cast",[]))<=30,"Too many supporting actors")
        for c in p.get("cast",[]):
            a,i=c.get("id"),c.get("identity")
            require(isinstance(a,str) and re.fullmatch(r"[a-z][a-z0-9_]{0,31}",a) and a not in actors,"Invalid/duplicate cast")
            clothing(c)
            if "npc" in c:
                n=c["npc"]
                require(set(c)<={"id","npc","wardrobe","outfit"} and isinstance(n,dict) and set(n)<={"cut","skin","scarf","height","glasses"} and n.get("cut") in {"crop","part","curl","spike","bob","bun","hijab"},"Invalid NPC")
                require(number(n.get("height",1)) and .8<=n.get("height",1)<=1.15 and type(n.get("glasses",False)) is bool and ("scarf" not in n or n["cut"]=="hijab"),"Invalid NPC profile")
                for k in ("skin","scarf"):
                    if k in n: require(isinstance(n[k],str) and re.fullmatch(r"#[0-9a-fA-F]{6}",n[k]),"Invalid NPC color")
            else:
                require(i in CAST-identities and set(c)<={"id","identity","outfit","wardrobe"},"Invalid/duplicate identity")
                identities.add(i)
            actors.add(a)
        if p.get("format")=="hafiz-story-v1":
            locations={}
            require(1<=len(p.get("locations",[]))<=20 and 1<=len(p.get("scenes",[]))<=100,"Story size limit")
            for l in p.get("locations",[]):
                require(isinstance(l.get("id"),str) and re.fullmatch(r"[a-z][a-z0-9_-]{0,63}",l["id"]),"Invalid location ID: "+str(l.get("id")))
                require(l["id"] not in locations,"Duplicate location");locations[l["id"]]=l
                require(all(o.get("id") for o in l["objects"]),"Location objects require ID");objects(l["objects"],ids)
            d=0; scenes=set()
            require("effects" not in p,"Put effects in individual scenes")
            check_effects([e for sc in p.get("scenes",[]) for e in sc.get("effects",[])])
            all_tracks=[t for sc in p.get("scenes",[]) for t in sc.get("tracks",[])]
            require(len(all_tracks)<=800 and sum(t.get("mode")!="additive" for t in all_tracks)<=200,"Too many story tracks")
            for s in p.get("scenes",[]):
                require(isinstance(s.get("id"),str) and re.fullmatch(r"[a-z][a-z0-9_-]{0,63}",s["id"]),"Invalid scene ID: "+str(s.get("id")))
                require(s["id"] not in scenes and s["location"] in locations,"Invalid scene");scenes.add(s["id"])
                span=duration(s["duration"]);timeline(s,span,actors,ids,seen,locations[s["location"]]);d+=span
            duration(d)
            all_attachments=[a for sc in p["scenes"] for a in sc.get("attachments",[])]
            held={a["object"] for a in all_attachments if "carry" in a}
            require(not any(a["object"] in held and "carry" not in a for a in all_attachments),"Mixed attachment and carry")
            require(not any(t.get("target") in held and t.get("property")=="position" for t in all_tracks),"Carry conflicts with story position track")
        else:
            require(p.get("version")==1 and p.get("character")=="HAFIZ_001","Invalid built-in project")
            d=duration(p.get("duration"));objects(p.get("objects",[]),ids);timeline(p,d,actors,ids,seen)
    if "wearables" in p or "clothPanels" in p or p.get("format")=="hafiz-story-v1":
        require(p.get("format")!="hafiz-custom-v1","Wearables require a built-in cast")
        check_wearables(p)
    return d,models
def research_roots(project):
    groups=project["locations"] if project.get("format")=="hafiz-story-v1" else [project]
    return [o for group in groups for o in group.get("objects",[]) if o.get("type")!="text"] + (
        project.get("models",[]) if project.get("format")=="hafiz-custom-v1" else [])

def check_references(project, rows, strict=True):
    def collect(items):
        for item in items:
            if item.get("id"):
                yield item["id"]
            if item.get("type")=="group":
                yield from collect(item["children"])
    roots=research_roots(project)
    ids={o["id"] for o in roots if o.get("id")}
    require(isinstance(rows,list) and rows,"Missing web research records")
    seen=set()
    for row in rows:
        require(isinstance(row,dict),"Invalid research record")
        for field in ("object","observed","estimates"):
            require(isinstance(row.get(field),str) and row[field].strip(),"Missing "+field)
        require(isinstance(row.get("ids"),list) and row["ids"],"Missing object IDs")
        for name in row["ids"]:
            require(isinstance(name,str) and name in ids and name not in seen,"Unknown or duplicate research ID")
            seen.add(name)
        require(isinstance(row.get("photos"),list) and row["photos"],"Missing photo sources")
        for url in row["photos"]:
            require(isinstance(url,str) and not re.search(r"\s",url),"Invalid photo URL")
            link=urlsplit(url)
            require(link.scheme in ("http","https") and link.hostname and "." in link.hostname and link.username is None and not link.hostname.endswith((".test",".invalid",".local",".localhost",".example")) and link.hostname not in {"example.com","example.net","example.org"},"Invalid photo URL")
    if strict:
        scenes=project.get("scenes",[]) if project.get("format")=="hafiz-story-v1" else [project]
        animated={t["target"] for scene in scenes for t in scene.get("tracks",[])}
        require(all(o.get("id") for o in roots),"Name every top-level prop for reference review")
        missing=sorted(o["id"] for o in roots if o["id"] not in seen)
        require(not missing,"No reference for: "+", ".join(missing))
        for row in rows:
            for root in row["ids"]:
                parent=next((o for o in roots if o.get("id")==root),None)
                require(parent is not None,"Use the top-level object ID for "+root)
                members=set(collect(parent.get("children",[])))
                parts=row.get("moving",[])
                require(isinstance(parts,list) and all(isinstance(k,str) and k in members for k in parts),"Moving part must belong to "+root)
                missing=sorted((members & animated)-set(parts))
                require(not missing,"Undeclared moving parts: "+", ".join(missing))
    print(f"Research records: {len(rows)} for {len(seen)} IDs. Links and likeness not verified.")

def pack(root,out,references=None,strict=False,bake=False,check_only=False):

    root=root.resolve()
    source=safe_asset(root,"project.json")
    payload=source.read_bytes()
    generated=[]
    recipe=root/"assets.json"
    require(recipe.resolve()!=out.resolve(),"Output overlaps assets.json")
    if recipe.exists():
        from assemble import assemble
        recipe=safe_asset(root,"assets.json")
        project=json.loads(payload.decode("utf-8"))
        generated=assemble(project,json.loads(recipe.read_text(encoding="utf-8")))
        payload=json.dumps(project,ensure_ascii=False,allow_nan=False,separators=(",",":")).encode()
    if bake:
        tool=Path(__file__).resolve().parents[3]/"tools"/"bake.mjs"
        require(tool.is_file(),"Run --bake from the full Studio repository after npm ci")
        with tempfile.TemporaryDirectory() as tmp:
            target=Path(tmp)/"output.json"
            staged=Path(tmp)/"input.json"
            staged.write_bytes(payload)
            subprocess.run(["node",str(tool),str(staged),str(target)],check=True,timeout=90)
            payload=target.read_bytes()
    p=json.loads(payload.decode("utf-8"))
    d,models=validate(p,root)
    if references is None and (root/"research.json").is_file():
        references=safe_asset(root,"research.json")
    require(generated or references is not None or not (strict or research_roots(p)),
            "Missing web sources: add research.json or pass --references for all props and GLB models")
    if references is not None:
        require(references.resolve()!=out.resolve(),"Output overlaps research")
        extra=json.loads(references.read_text(encoding="utf-8"))
        require(isinstance(extra,list),"Expected research.json array")
        generated.extend(extra)
    if references is not None or generated:
        check_references(p,generated,True)
    files=["project.json",*dict.fromkeys(models)]
    if (root/"Publikasi.txt").is_file():
        publication=safe_asset(root,"Publikasi.txt")
        require(publication.stat().st_size<=65536,"Publishing sidecar exceeds 64 KiB")
        require(bool(publication.read_text(encoding="utf-8").strip()),"Empty publishing sidecar")
        files.append("Publikasi.txt")
    audio=[n for n in AUDIO if (root/n).is_file()]
    require(len(audio)<=1,"Include only one audio file")
    if audio:
        name=audio[0];path=safe_asset(root,name); seconds=None
        if name.endswith(".wav"):
            try:
                with wave.open(str(path)) as w: seconds=w.getnframes()/w.getframerate()
            except (wave.Error,EOFError): pass
        if seconds is None and shutil.which("ffprobe"):
            seconds=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(path)],text=True).strip())
        if seconds is not None: require(abs(seconds-d)<=.15,"Audio duration does not match timeline")
        else: print("WARNING: audio duration not verified; check in browser before export.")
        files.append(name)
    require(len(payload)+sum(safe_asset(root,n).stat().st_size for n in files[1:])<=150*MIB,"Expanded ZIP size exceeded")
    if check_only:
        print(f"Project OK: {d:g}s, {len(files)} files. No ZIP written.")
        return
    require(out.resolve() not in [safe_asset(root,n).resolve() for n in files]+[(root/"research.json").resolve()],"Output overlaps source")
    out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        staged=Path(tmp)/"checked.zip"
        with zipfile.ZipFile(staged,"w",zipfile.ZIP_DEFLATED) as z:
            z.writestr("project.json",payload)
            for n in files[1:]:
                z.write(safe_asset(root,n),n)
        require(staged.stat().st_size<=100*MIB,"Compressed ZIP size exceeded")
        with zipfile.ZipFile(staged) as z:
            require(z.testzip() is None and "project.json" in z.namelist(),"ZIP verification failed")
        staged.replace(out)
    print(f"Preflight OK: {out} ({d:g}s); renderer preview/export not tested")
if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument("project",type=Path);parser.add_argument("output",type=Path)
    parser.add_argument("--references",type=Path,help="Check separate web research JSON against project IDs")
    parser.add_argument("--require-references",action="store_true",help="Require coverage of named top-level props and validate declared moving parts")
    parser.add_argument("--bake",action="store_true",help="Compile project.bake using the Studio repository tools")
    parser.add_argument("--check",action="store_true",help="Validate expanded project without writing or replacing the output")
    a=parser.parse_args()
    try: pack(a.project,a.output,a.references,a.require_references,a.bake,a.check)
    except (ValueError,KeyError,TypeError,AttributeError,OverflowError,OSError,subprocess.SubprocessError) as e: parser.exit(1,f"Preflight failed: {e}\n")
