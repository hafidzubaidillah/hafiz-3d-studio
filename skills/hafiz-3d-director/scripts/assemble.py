"""Expand an optional assets.json into ordinary Studio objects before validation."""
import math
from asset_builder import build, descendants, MANIFEST


def check(ok, reason):
    if not ok:
        raise ValueError(reason)


def finite(x):
    return type(x) in (int, float) and math.isfinite(x)


def scaled(values, factor):
    return [x * factor for x in values]


def resize(root, tracks, factor):
    # The engine does not accept a group scale at rest. Bake local lengths,
    # including animated positions, without scaling the world-space anchor.
    for node in descendants(root):
        if node is not root and "position" in node:
            node["position"] = scaled(node["position"], factor)
        if "size" in node:
            node["size"] = scaled(node["size"], factor)
        for key in ("radius", "majorRadius", "edgeRadius"):
            if key in node:
                node[key] *= factor
        for key in ("profile", "path"):
            if key in node:
                node[key] = [scaled(p, factor) for p in node[key]]
        for shadow in node.get("contactShadows", []):
            shadow["at"] = scaled(shadow["at"], factor)
            for key in ("width", "depth"):
                shadow[key] *= factor
    for track in tracks:
        if track["property"] == "position":
            for key in track["keys"]:
                key["value"] = scaled(key["value"], factor)


def action(name, prefix, tracks):
    if name == "books":
        return [dict(target=prefix+"_book3_cover", property="rotation", easing="smooth",
                     keys=[dict(time=t, value=[x,0,0]) for t,x in [(0,0),(.8,-1.95),(1.4,-1.95),(2.2,0)]])]
    if name == "phone":
        return [dict(target=prefix+"_hp_power", property="position", easing="smooth",
                     keys=[dict(time=t, value=[x,.085,0]) for t,x in
                           [(0,-.093),(.09,-.0918),(.18,-.0918),(.30,-.093)]])]
    return tracks


def prepare(spec, scene):
    check(isinstance(spec, dict), "expected an object")
    unknown = set(spec)-{"asset","prefix","position","scale","yaw","scene","play","grounded"}
    check(not unknown, "unknown fields: "+", ".join(sorted(unknown)))
    name, prefix = spec.get("asset"), spec.get("prefix")
    check(isinstance(name,str) and name in MANIFEST["assets"], "unknown asset, choose "+", ".join(MANIFEST["assets"]))
    check(isinstance(prefix,str), "prefix required")
    pos = spec.get("position",[0,0,0])
    check(isinstance(pos,list) and len(pos)==3 and all(map(finite,pos)), "position must be [x,y,z]")
    factor, yaw = spec.get("scale",1), spec.get("yaw",0)
    check(finite(factor) and 0 < factor <= 100, "scale must be in (0,100]")
    check(finite(yaw) and abs(yaw)<=360, "yaw must be in degrees from -360 to 360")
    part = build(name, prefix, pos)
    root = part["objects"][0]
    root["rotation"] = [0,math.radians(yaw),0]
    nodes = {n["id"]:n for n in descendants(root) if "id" in n}
    tracks = action(name, prefix, part["tracks"])
    grounded = spec.get("grounded",False)
    check(type(grounded) is bool, "grounded must be true or false")
    if not grounded:
        root.pop("contactShadows",None)
    elif name in ("fan","plant","books","clock"):
        w,d = {"fan":(1.95,1.95),"plant":(1.58,1.58),"books":(3.2,2.1),"clock":(2.4,.92)}[name]
        patches = [dict(at=[0,0,0],width=w,depth=d,opacity=.42)]
        if name=="clock":
            patches.extend(dict(at=[x,0,0],width=.52,depth=.58,opacity=.6) for x in [-.68,.68])
        root["contactShadows"] = patches
    elif name not in ("jar","jug"):
        raise ValueError("grounded needs an asset with a base")
    resize(root,tracks,factor)
    for track in tracks:
        nodes[track["target"]][track["property"]] = track["keys"][0]["value"]
    if "play" not in spec:
        tracks = []
    else:
        window = spec["play"]
        check(tracks, name+" has no built-in animation")
        check(isinstance(window,list) and len(window)==2 and all(map(finite,window))
              and 0<=window[0]<window[1]<=scene["duration"], "play must be [start,end] inside scene duration")
        start,end = window
        first = min(t["keys"][0]["time"] for t in tracks)
        last = max(t["keys"][-1]["time"] for t in tracks)
        for track in tracks:
            for key in track["keys"]:
                t = key["time"]
                key["time"] = end if t==last else start+(end-start)*((t-first)/(last-first))
    row = part["research"][0]
    row["moving"] = sorted({t["target"] for t in tracks})
    return root,tracks,row


def assemble(project, specs):
    check(isinstance(specs,list) and 1<=len(specs)<=128,"assets.json requires 1–128 entries")
    check(project.get("environment")!="classroom","classroom generator does not accept catalog objects")
    story = project.get("format")=="hafiz-story-v1"
    locations = {loc["id"]:loc for loc in project["locations"]} if story else {None:project}
    scenes = {s["id"]:s for s in project["scenes"]} if story else {None:project}
    ids = {m["id"] for m in project.get("models",[])}
    prefixes, rows = set(), []
    total = labels = 0

    def account(root):
        nonlocal total,labels
        for n in descendants(root):
            total += 1
            labels += n.get("type")=="text"
            check(total<=2000 and labels<=64,"Studio limit exceeded (2000 nodes / 64 labels)")
            if "id" in n:
                check(n["id"] not in ids,"duplicate ID "+str(n["id"]))
                ids.add(n["id"])

    for loc in locations.values():
        for obj in loc.get("objects",[]):
            account(obj)
    manual = {t["target"] for scene in scenes.values() for t in scene.get("tracks",[])}
    for index,spec in enumerate(specs):
        try:
            check(isinstance(spec,dict),"expected an object")
            sid = spec.get("scene")
            check((story and isinstance(sid,str) and sid in scenes) or
                  (not story and "scene" not in spec),"supply a valid scene ID only for stories")
            scene = scenes[sid]
            loc = locations[scene["location"]] if story else project
            if not story and project.get("format")!="hafiz-custom-v1":
                check(any(s.get("environment")=="custom" for s in scene.get("shots",[])),
                      "use a custom environment shot so catalog objects are visible")
            root,tracks,row = prepare(spec,scene)
            check(spec["prefix"] not in prefixes,"duplicate prefix "+spec["prefix"])
            prefixes.add(spec["prefix"])
            account(root)
            targets = {n["id"] for n in descendants(root) if "id" in n and n is not root}
            row["moving"] = sorted(set(row["moving"]) | (targets & manual))
            loc.setdefault("objects",[]).append(root)
            scene.setdefault("tracks",[]).extend(tracks)
            rows.append(row)
            print(root["id"],len(tracks),"tracks",row["photos"][0])
        except (KeyError,ValueError,TypeError) as err:
            raise ValueError(f"assets.json[{index}]: {err}") from err
    return rows
