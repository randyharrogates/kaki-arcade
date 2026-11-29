"""Render all characters cycling through six actions, using their own Blender libraries."""
import math
import sys
from pathlib import Path
import bpy
from mathutils import Vector

source, output = map(Path, sys.argv[sys.argv.index('--') + 1:])
output.mkdir(exist_ok=True, parents=True)
names = 'cap uncle auntie makcik bun specs turban songkok mei nur kavi jun sora rani yue mina'.split()
actions = ['Walk', 'Dash', 'Carry set', 'Handoff', 'Throw', 'Chop']
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps=60
ink=bpy.data.materials.new('Ink')
ink.use_nodes=True
ink.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.026,.018,.012,1)

def caption(text,x,z,size):
    shape=bpy.data.curves.new(text,'FONT')
    shape.body=text
    shape.size=size
    shape.align_x='CENTER'
    shape.materials.append(ink)
    obj=bpy.data.objects.new(text,shape)
    scene.collection.objects.link(obj)
    obj.rotation_euler.x=math.pi/2
    obj.location=(x,-1,z)
    return shape

arms = []
for index, name in enumerate(names):
    library=source/f'{name}-actions.blend'
    if library.exists():
        with bpy.data.libraries.load(str(library)) as (available, load):
            load.objects=available.objects
            load.actions=available.actions
        objects=load.objects
    else:
        # The same rigged actions are also available before the studio renders finish.
        before=set(scene.objects)
        bpy.ops.import_scene.gltf(filepath=str(source/(name+'.glb')))
        objects=set(scene.objects)-before
    root = bpy.data.objects.new(name.title() + ' placement', None)
    scene.collection.objects.link(root)
    for obj in objects:
        if obj.type == 'MESH' and not any(m.type == 'ARMATURE' for m in obj.modifiers):
            continue
        if not obj.users_collection:scene.collection.objects.link(obj)
        if obj.parent is None:
            obj.parent = root
    root.location = ((index % 4 - 1.5) * 1.9, 0, (1.5 - index // 4) * 2.05)
    caption(name.title(),root.location.x,root.location.z-.13,.125)
    root.rotation_euler.z = math.radians(10)
    arm=next(obj for obj in objects if obj.type=='ARMATURE')
    for track in list(arm.animation_data.nla_tracks):arm.animation_data.nla_tracks.remove(track)
    arms.append(arm)

scene.world = bpy.data.worlds.new('Studio')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.78, .75, .70, 1)
bpy.ops.object.camera_add(location=(0, -25, .88))
camera = bpy.context.object
camera.rotation_euler = Vector((0, 1, 0)).to_track_quat('-Z', 'Y').to_euler()
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 8.75
scene.camera = camera
bpy.ops.object.light_add(type='AREA', location=(-3, -7, 5))
light = bpy.context.object
light.data.energy = 550
light.data.size = 7
light.rotation_euler = (Vector((0, 0, 1)) - light.location).to_track_quat('-Z', 'Y').to_euler()
scene.render.engine = 'CYCLES'
scene.cycles.samples = 4
scene.view_settings.view_transform = 'Standard'
scene.render.resolution_x = scene.render.resolution_y = 960
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'JPEG'
scene.render.image_settings.quality = 90
title=caption('Walk', 0, 5.02, .16)
for index, label in enumerate(actions):
    title.body=label
    for name, arm in zip(names, arms):
        arm.animation_data.action = bpy.data.actions[name.title() + ' | ' + label]
    first, last = arms[0].animation_data.action.frame_range
    for i in range(12):
        scene.frame_set(round(first + (last-first)*i/11))
        scene.render.filepath = str(output / f'{index*12+i:03}.jpg')
        bpy.ops.render.render(write_still=True)
# Keep playback timing at the recording rate used for this joint comparison.
# Each gesture is shown for one second so quick interactions can be inspected.
import subprocess
subprocess.run([
    'ffmpeg', '-loglevel', 'error', '-y', '-framerate', '12', '-i', str(output / '%03d.jpg'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-movflags', '+faststart',
    str(output / 'roster-actions.mp4'),
], check=True)
