import bpy, sys
from mathutils.bvhtree import BVHTree
s=bpy.context.scene
assert s.render.fps == 24 and s.frame_end == 282
frames = [0,30,76,90,110,159,179,195,216,236,250,262,282]
for k in (range(283) if '--all' in sys.argv else frames):
 s.frame_set(k)
 deps=bpy.context.evaluated_depsgraph_get()
 def tree(o):
  mesh=o.evaluated_get(deps)
  v=mesh.matrix_world
  return BVHTree.FromPolygons([v@pt.co for pt in mesh.data.vertices],[tuple(p.vertices) for p in mesh.data.polygons])
 fabric=[o for o in s.objects if ' cloth ' in o.name and not o.hide_render]
 assert len(fabric)==2,(k,len(fabric))
 cloth=[tree(o) for o in fabric]
 report={}
 for obj in s.objects:
  if obj.type=='MESH' and obj.name.startswith('Part_') and not obj.hide_render:
   bd=tree(obj)
   hits=sum(len(m.overlap(bd)) for m in cloth)
   if hits:report[obj.name]=hits
 print('BVH',k,report,flush=True)
 assert not report, (k,report)
