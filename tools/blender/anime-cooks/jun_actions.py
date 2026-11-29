"""Bake the kitchen renderer's captured skin transforms onto Jun's editable studio rig."""
import json
import math
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Matrix

glb, capture, output = map(Path, sys.argv[sys.argv.index('--')+1:])
data = glb.read_bytes()
doc = json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
names = [doc['nodes'][i]['name'] for i in doc['skins'][0]['joints']]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(glb))
arm = next(obj for obj in bpy.context.scene.objects if obj.type=='ARMATURE')
arm.animation_data_create()
bones = arm.pose.bones
scene = bpy.context.scene
scene.render.fps = 60
convert = arm.matrix_world.inverted() @ Matrix.Rotation(math.pi/2,4,'X')
back = convert.inverted()
for clip in json.loads(capture.read_text()):
    action = bpy.data.actions.new('Jun | '+clip['label'])
    action.use_fake_user = True
    arm.animation_data.action = action
    previous = {}
    for frame in clip['frames']:
        transforms = {}
        placement = Matrix.Identity(4)
        placement[1][3] = frame['bob']/.72
        placement[2][1] = frame['lean']
        for i,name in enumerate(names):
            raw = frame['bones'][i*16:i*16+16]
            skin = Matrix([raw[j:j+4] for j in range(0,16,4)]).transposed()
            transforms[name] = convert @ placement @ skin @ back @ bones[name].bone.matrix_local
        for name in names:
            bone = bones[name]
            rest = bone.bone.matrix_local
            local = transforms[name]
            if bone.parent:
                parent = bone.parent
                local = parent.bone.matrix_local @ transforms[parent.name].inverted_safe() @ local
            translation,rotation,scale = (rest.inverted_safe() @ local).decompose()
            if name in previous:
                rotation.make_compatible(previous[name])
            previous[name] = rotation.copy()
            bone.rotation_mode = 'QUATERNION'
            bone.location, bone.rotation_quaternion, bone.scale = translation,rotation,scale
            for channel in ('location','rotation_quaternion','scale'):
                bone.keyframe_insert(data_path=channel,frame=frame['tick']+1,group=name)
    action.asset_mark()
arm.animation_data.action = bpy.data.actions['Jun | Chop']
scene.frame_start,scene.frame_end = 1,25
scene.frame_set(12)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(output),compress=True)
print(len(bpy.data.actions),'actions on',len(names),'joints')
