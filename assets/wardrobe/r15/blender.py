"""Build an editable Blender 4.3 scene from a generated HAFIZ R15 project."""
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

def activate(data, name):
    if not data or not data.animation_data:
        return
    animation = data.animation_data
    animation.action = None
    for track in animation.nla_tracks:
        track.mute = True
        if track.name == name:
            animation.action = track.strips[0].action

for model in project['models']:
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.import_scene.gltf(filepath=str((folder / model['file']).resolve()))
    objects = list(bpy.context.selected_objects)
    arm, = [o for o in objects if o.type == 'ARMATURE']
    assert len(arm.data.bones) == 20
    assert len(arm.animation_data.nla_tracks) == 12
    arm.show_in_front = True
    anchor = bpy.data.objects.new(Path(model['file']).stem, None)
    scene.collection.objects.link(anchor)
    anchor.location.x = model['position'][0]
    for obj in objects:
        if not obj.parent:
            obj.parent = anchor
        activate(obj, model['clip'])
        if obj.type == 'MESH':
            activate(obj.data.shape_keys, model['clip'])
scene.frame_set(0)
bpy.ops.wm.save_as_mainfile(filepath=str(output.resolve()), compress=True)
