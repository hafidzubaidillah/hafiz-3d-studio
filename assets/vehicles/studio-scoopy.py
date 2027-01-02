import bpy as b,sys
from mathutils import Vector as V
from pathlib import Path
s=b.context.scene
cam=s.camera
out=Path(__file__).resolve().parent
views=[
 ((1.23,1.23,.33),(0,-.04,.59),3.82),
 ((-1.1,-1.26,.33),(0,-.06,.59),3.84),
 ((1,0,.035),(0,-.061,.592),0),
 ((-1.05,1.18,.48),(0,-.05,.59),3.84),
 ((0,1,.11),(0,.43,.78),1.50),
 ((0,-1,.29),(0,-.7,.581),1.46),
 ((-1,0,.035),(0,-.062,.59),0),
 ((0,-.68,1.04),(0,.259,1.027),1.31)]
s.render.image_settings.quality=96
s.cycles.samples=int(sys.argv[-1]);s.render.resolution_x=900;s.render.resolution_y=600
s.world.color=(.32,.36,.39)
s.view_settings.exposure=-.34
for j in map(int,sys.argv[-2]):
 a,p,r=views[j]
 s.frame_set(97 if j==3 else 1)
 cam.data.type='PERSP' if r else 'ORTHO';cam.data.ortho_scale=2.13
 cam.location=V(p)+V(a).normalized()*(r or 5)
 cam.rotation_euler=(V(p)-cam.location).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=str(out/('scoopy%d.jpg'%j))
 b.ops.render.render(write_still=True)
