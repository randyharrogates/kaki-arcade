"""Build editable per-cook Blender libraries and render an action proof."""
import sys
from pathlib import Path

import bpy
from mathutils import Vector

args=sys.argv[sys.argv.index('--')+1:]
source,output=map(Path,args[:2])
selection=set(args[2:])
output.mkdir(parents=True,exist_ok=True)
bpy.context.preferences.filepaths.save_version=0
expected=set('cap uncle auntie makcik bun specs turban songkok mei nur kavi jun sora rani yue mina'.split())
if {p.stem for p in source.glob('*.glb')}!=expected:raise ValueError('Expected sixteen animated studio meshes')
if selection-expected:raise ValueError('Unknown cook selection')
for path in sorted(source.glob('*.glb')):
    if selection and path.stem not in selection:continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.render.fps=60
    bpy.ops.import_scene.gltf(filepath=str(path))
    arm=next(o for o in scene.objects if o.type=='ARMATURE')
    assert len(arm.pose.bones)==53 and len(bpy.data.actions)==33,path
    # Blender's importer stashes clips as NLA tracks. Expose the individual
    # actions so selecting one never layers another clip on top.
    for track in list(arm.animation_data.nla_tracks):arm.animation_data.nla_tracks.remove(track)
    for action in bpy.data.actions:
        action.use_fake_user=True
        action.asset_mark()
        assert path.stem.title()+' | ' in action.name,action.name
        assert action.frame_range[1]>action.frame_range[0],action.name
    arm.animation_data.action=next(a for a in bpy.data.actions if a.name.endswith(' | Walk'))
    scene.frame_start,scene.frame_end=map(int,arm.animation_data.action.frame_range)
    scene.frame_set(scene.frame_start)
    bpy.context.view_layer.objects.active=arm
    bpy.ops.object.select_all(action='DESELECT');arm.select_set(True)
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.region_3d.view_distance=3.2
            view.region_3d.view_location=(0,0,.9)
            view.region_3d.view_rotation=Vector((.18,-1,.08)).to_track_quat('Z','Y')
            view.shading.color_type='TEXTURE'
            view.overlay.show_overlays=False
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(output/(path.stem+'-actions.blend')),compress=True)
    scene.world=bpy.data.worlds.new('Studio world');scene.world.use_nodes=True
    scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.78,.75,.70,1)
    scene.render.engine='CYCLES';scene.cycles.samples=6;scene.cycles.use_denoising=True
    scene.view_settings.view_transform='Standard'
    bpy.ops.object.camera_add(location=(1.25,-7,1.30))
    camera=bpy.context.object;scene.camera=camera;camera.data.type='ORTHO';camera.data.ortho_scale=2.18
    camera.rotation_euler=(Vector((0,0,.88))-camera.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.light_add(type='AREA',location=(-2,-4,5));lamp=bpy.context.object
    lamp.data.energy=250;lamp.data.size=4
    lamp.rotation_euler=(Vector((0,0,.9))-lamp.location).to_track_quat('-Z','Y').to_euler()
    scene.render.resolution_x=360;scene.render.resolution_y=480;scene.render.resolution_percentage=100
    for label,frame in [('reference',None),('rest',None),('profile',None),('back',None),('walk',15),('chop',12),('dash',13),('throw',16),('carry set',14)]:
        arm.animation_data.action=None if frame is None else next(a for a in bpy.data.actions if a.name.lower().endswith(' | '+label))
        if frame is None:
            for bone in arm.pose.bones:bone.matrix_basis.identity();bone.location=(0,0,0);bone.rotation_quaternion=(1,0,0,0);bone.scale=(1,1,1)
        views={'reference':(0,-7,.88),'profile':(5,-1.6,1.34),'back':(-.7,6,1.25),
               'chop':(3.7,-5.7,2.1),'throw':(3.7,-5.7,1.65)}
        camera.location=views.get(label,(1.25,-7,1.30))
        camera.rotation_euler=(Vector((0,0,.88))-camera.location).to_track_quat('-Z','Y').to_euler()
        scene.frame_set(frame or 0)
        scene.render.resolution_x,scene.render.resolution_y=(900,1200) if label=='reference' else (360,480)
        scene.render.filepath=str(output/(path.stem+'-'+label+'.png'))
        bpy.ops.render.render(write_still=True)
