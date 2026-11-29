"""Blender import and lighting proof of the exported models, including a posed elbow."""
import sys,math
from pathlib import Path
import bpy
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:];folder,out=map(Path,args[:2]);names=args[2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=12
scene.cycles.use_denoising=True;scene.world=bpy.data.worlds.new('Overcast studio')
scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.62,.62,.64,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.78
def aim(o,v):o.rotation_euler=(Vector(v)-o.location).to_track_quat('-Z','Y').to_euler()
for x,power in [(-3,700),(4,340)]:
    bpy.ops.object.light_add(type='AREA',location=(x,-4,6));l=bpy.context.object;l.data.energy=power;l.data.shape='DISK';l.data.size=5;aim(l,(0,0,1))
bpy.ops.object.camera_add(location=(.20,-8,1.37));cam=bpy.context.object;aim(cam,(0,0,.92));scene.camera=cam
cam.data.type='ORTHO';cam.data.ortho_scale=2.08
scene.render.resolution_x=420;scene.render.resolution_y=520;scene.render.resolution_percentage=100
out.mkdir(parents=True,exist_ok=True)
for name in names:
    before=set(scene.objects);bpy.ops.import_scene.gltf(filepath=str(folder/(name+'.glb')))
    added=set(scene.objects)-before;arm=next(o for o in added if o.type=='ARMATURE')
    assert len(arm.pose.bones)>=50
    # Display the actual rig in a relaxed A-pose with a small elbow flex.
    body=next(o for o in added if o.type=='MESH' and o.name.startswith(('Anatomy','Athletic shoulder and arm_r front')))
    graph=bpy.context.evaluated_depsgraph_get()
    def sample():
        return [v.co.copy() for v in list(body.evaluated_get(graph).data.vertices)[::10]]
    rest=sample()
    arm.pose.bones['lowerarm_r'].rotation_mode='XYZ'
    arm.pose.bones['lowerarm_r'].rotation_euler.x=.20
    bpy.context.view_layer.update()
    assert max((a-b).length for a,b in zip(rest,sample()))>.001, name+' elbow did not deform skin'
    cam.location=(.92,-8,1.43);aim(cam,(0,0,.91));cam.data.ortho_scale=2.06
    scene.render.resolution_x=420;scene.render.resolution_y=520
    scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
    eyes=next(o for o in added if o.type=='MESH' and o.name.startswith(('low-poly','Face and angular bob front')))
    centre=sum((eyes.matrix_world@Vector(p) for p in eyes.bound_box),Vector())/8
    cam.location=centre+Vector((.39,-2.0,.07));aim(cam,centre+Vector((0,0,-.055)))
    cam.data.ortho_scale=.52;scene.render.resolution_x=420;scene.render.resolution_y=420
    scene.render.filepath=str(out/(name+'-portrait.png'));bpy.ops.render.render(write_still=True)
    for o in added:bpy.data.objects.remove(o,do_unlink=True)
    bpy.ops.outliner.orphans_purge(do_recursive=True)
