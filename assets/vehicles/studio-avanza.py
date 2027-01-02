import bpy as b,sys
from mathutils import Vector as V
from pathlib import Path
s=b.context.scene
cam=s.camera
out=Path(__file__).resolve().parent
views=[
 ((4.7,5.83,2.34),(0,.08,.8),53),
 ((-4.7,-5.9,2.32),(0,-.07,.82),53),
 ((21,0,1.62),(0,0,.85),147),
 ((4.62,-6,3.98),(0,-.23,.95),44),
 ((0,5.93,1.17),(0,1.26,.919),48),
 ((0,-5.93,1.17),(0,-1.26,.919),48),
 ((-3.94,4.21,3.78),(0,0,.85),42),
 ((0,-4.1,1.19),(0,-1.41,.988),35),
 ((0,-.058,1.269),(0,.78,.915),16),
 ((.36,.092,1.242),(.246,.695,.928),17),
 ((0,-.126,1.294),(0,-.932,.963),12),
 ((1.193,-.932,1.37),(0,-.48,.96),21)]
s.render.image_settings.quality=96
s.cycles.samples=int(sys.argv[-1]);s.render.resolution_x=900;s.render.resolution_y=600
s.world.color=(.32,.36,.39)
s.view_settings.exposure=-.34
cam.data.clip_start=.016
for y in [.32,-.697,-1.495]:
 l=b.data.lights.new('Fill','POINT');l.energy=19;l.shadow_soft_size=.25
 o=b.data.objects.new('Fill',l);s.collection.objects.link(o);o.location=(0,y,1.446)
for j in map(int,sys.argv[-2].split(',')):
 a,p,f=views[j]
 s.view_settings.exposure=.99 if j>=8 else .45 if j==7 else -.21
 s.cycles.samples=int(sys.argv[-1])+(4 if j in [9,10] else 0)
 s.frame_set(97 if j in [3,7,11] else 1)
 cam.data.type='PERSP' if f else 'ORTHO';cam.data.ortho_scale=4.92
 cam.data.lens=f or 53
 cam.location=V(a)
 cam.rotation_euler=(V(p)-cam.location).to_track_quat('-Z','Y').to_euler()
 s.cycles.max_bounces=5
 s.cycles.diffuse_bounces=2
 s.cycles.glossy_bounces=2
 s.render.filepath=str(out/('avanza%d.jpg'%j))
 b.ops.render.render(write_still=True)
