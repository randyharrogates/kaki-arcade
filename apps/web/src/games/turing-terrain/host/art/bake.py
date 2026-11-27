"""Bake the approved table and eight individual, depth-masked Wok Kaki guests.

Run Blender in background mode with -P pointing at this file. The generated
layers share one orthographic camera; the host adds only occupied seats.
"""
import json
import math
from pathlib import Path
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

OUTPUT = Path(__file__).resolve().parent
ROOT = next(parent for parent in OUTPUT.parents if (parent / 'tools/blender/kalib.py').is_file())
sys.path.insert(0, str(ROOT / 'tools/blender'))
import kalib as K

WIDTH, HEIGHT = 1440, 810
# Clockwise from the back left. Angle faces the table; number and colour are
# supplied independently by the room. Chair and player are baked together.
GUESTS = [
    (-3.32, 1.51, 'bun', 28, '#D9483B'),
    (-1.31, 2.60, 'songkok', 15, '#8E5BD0'),
    (1.31, 2.60, 'makcik', -15, '#D95C9A'),
    (3.32, 1.51, 'specs', -28, '#3981C7'),
    (3.93, -1.04, 'auntie', -58, '#F2B21B'),
    (1.61, -2.52, 'uncle', -45, '#22A6A6'),
    (-1.61, -2.52, 'turban', 45, '#F07C2A'),
    (-3.93, -1.04, 'cap', 58, '#3BA87B'),
]


def disk(name, x, y, z, rx, ry, height, colour, bevel):
    bpy.ops.mesh.primitive_cylinder_add(vertices=144, radius=1, depth=height, location=(x,y,z))
    obj = bpy.context.object
    obj.name = name
    obj.scale = (rx, ry, 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(K.mat(colour))
    rounded = obj.modifiers.new('Rounded rim', 'BEVEL')
    rounded.width = bevel
    rounded.segments = 4
    obj.modifiers.new('Normals', 'WEIGHTED_NORMAL')
    return obj


def ring(rx, ry, z, width, colour):
    bpy.ops.mesh.primitive_torus_add(major_segments=160, minor_segments=12, major_radius=1, minor_radius=width/rx, location=(0,0,z))
    obj = bpy.context.object
    obj.scale = (rx, ry, rx)
    obj.data.materials.append(K.mat(colour))


bpy.ops.wm.read_factory_settings(use_empty=True)
K.STYLE = 'matte'
K.PROPS['toy']['height'] = 1.8
disk('Studio floor',0,0,-.25,200,200,.4,'#182327',.02)
disk('Stage riser',0,0,.04,5.55,3.55,.25,'#253338',.09)
ring(5.48,3.48,.13,.018,'#A78047')
disk('Table pedestal',0,0,.43,2.7,1.52,.78,'#503828',.1)
disk('Walnut rail',0,0,.94,3.81,2.35,.38,'#6D4730',.13)
ring(3.69,2.24,1.1,.032,'#C89A54')
disk('Padded edge',0,0,1.12,3.61,2.17,.14,'#22483E',.06)
disk('Baize',0,0,1.2,3.48,2.04,.055,'#28624E',.025)
ring(3.34,1.90,1.232,.012,'#95A773')
table = list(bpy.context.scene.objects)
K.lights()
scene = bpy.context.scene
scene.world.node_tree.nodes['Background'].inputs[1].default_value = .22
target = Vector((0,0,1.18))
camera_position = target + Vector((0,-14,10))
bpy.ops.object.camera_add(location=camera_position)
camera = bpy.context.object
camera.rotation_euler = (target-camera_position).to_track_quat('-Z','Y').to_euler()
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 11.55
scene.camera = camera
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.render.resolution_x = WIDTH
scene.render.resolution_y = HEIGHT
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 92
scene.render.filepath = str(OUTPUT / 'table.webp')
bpy.ops.render.render(write_still=True)

# Holdouts keep the far guests behind the tabletop in the transparent passes.
for part in table:
    part.is_holdout = True
scene.render.film_transparent = True
scene.render.image_settings.color_mode = 'RGBA'
scene.render.use_border = True
scene.render.use_crop_to_border = True
slots = []
for index, (x,y,look,yaw,colour) in enumerate(GUESTS):
    before = set(scene.objects)
    disk('Chair stem',x,y,.4,.27,.27,.55,'#755B42',.03)
    disk('Chair cushion',x,y,.68,.53,.49,.17,'#875037',.07)
    # Neutral cloth retains its baked shading when multiplied by the room colour.
    before_materials = set(bpy.data.materials)
    K.cook('matte',look,rot=yaw,loc=(x,y,.56),apron='#F9F9F9',same_body=True)
    cloth = next(mat for mat in set(bpy.data.materials)-before_materials
                 if abs(mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[0] - K.hexc('#F9F9F9')[0]) < .0001)
    bpy.context.view_layer.update()
    objects = set(scene.objects)-before
    corners = [world_to_camera_view(scene, camera, obj.matrix_world @ Vector(pt))
               for obj in objects if obj.type == 'MESH' for pt in obj.bound_box]
    left = max(0, math.floor(min(pt.x for pt in corners)*WIDTH)-4)
    right = min(WIDTH, math.ceil(max(pt.x for pt in corners)*WIDTH)+4)
    bottom = max(0, math.floor(min(pt.y for pt in corners)*HEIGHT)-4)
    top = min(HEIGHT, math.ceil(max(pt.y for pt in corners)*HEIGHT)+4)
    scene.render.border_min_x = left/WIDTH
    scene.render.border_max_x = right/WIDTH
    scene.render.border_min_y = bottom/HEIGHT
    scene.render.border_max_y = top/HEIGHT
    scene.render.filepath = str(OUTPUT / ('chair-%d.webp' % index))
    bpy.ops.render.render(write_still=True)
    # An alpha mask isolates only the apron and coordinated headwear.
    mask = bpy.data.materials.new('Ink mask')
    mask.use_nodes = True
    nodes = mask.node_tree.nodes
    emission = nodes.new('ShaderNodeEmission')
    mask.node_tree.links.new(emission.outputs[0], nodes['Material Output'].inputs['Surface'])
    for obj in objects:
        if obj.type == 'MESH':
            if obj.active_material == cloth:
                obj.active_material = mask
            else:
                obj.is_holdout = True
    scene.render.filepath = str(OUTPUT / ('cloth-%d.webp' % index))
    scene.cycles.samples = 3
    scene.cycles.use_denoising = False
    bpy.ops.render.render(write_still=True)
    scene.cycles.samples = 12
    scene.cycles.use_denoising = True
    anchor = world_to_camera_view(scene,camera,Vector((x,y,.49)))
    slots.append(dict(left=left,top=HEIGHT-top,width=right-left,height=top-bottom,
                      x=round(anchor.x*WIDTH),y=round((1-anchor.y)*HEIGHT)))
    for obj in objects:
        obj.hide_render = True

(OUTPUT/'places.ts').write_text('// Generated by bake.py. Coordinates in the 1440 × 810 table render.\nexport const places = '+json.dumps(slots, indent=2)+' as const;\n')
