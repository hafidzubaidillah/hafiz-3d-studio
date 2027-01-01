"""Build a clean Blender editing scene from a generated HAFIZ R14 project."""
import json
import sys
from pathlib import Path

import bpy

folder, output = map(Path, sys.argv[sys.argv.index('--') + 1:])
project = json.loads((folder / 'project.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
scene.frame_start = 0
scene.frame_end = round(project['duration'] * 30)
for model in project['models']:
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.import_scene.gltf(filepath=str((folder / model['file']).resolve()))
    arm, = [o for o in bpy.context.selected_objects if o.type == 'ARMATURE']
    assert len(arm.data.bones) == 20
    for obj in bpy.context.selected_objects:
        if not obj.parent:
            obj.location.x += model['position'][0]
    arm.show_in_front = True
    animation = arm.animation_data
    assert len(animation.nla_tracks) == 6
    for track in animation.nla_tracks:
        track.mute = True
    animation.action = animation.nla_tracks[model['clip']].strips[0].action
scene.frame_set(0)
bpy.ops.wm.save_as_mainfile(filepath=str(output.resolve()), compress=True)
