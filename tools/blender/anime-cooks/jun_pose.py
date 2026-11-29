"""Pose and photograph Jun's skinned pilot with the kitchen props in Blender."""
import sys,math
from pathlib import Path
import bpy
from mathutils import Vector,Matrix,Euler
source,out=map(Path,sys.argv[sys.argv.index('--')+1:]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);scene=bpy.context.scene
bpy.ops.import_scene.gltf(filepath=str(source))
arm=next(o for o in scene.objects if o.type=='ARMATURE')
bones=arm.pose.bones
world=scene.world=bpy.data.worlds.new('Warm studio');world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.88,.82,.74,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.85
scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=True
scene.view_settings.view_transform='Standard'
for mat in bpy.data.materials:
    if not mat.use_nodes:continue
    bs=next((n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if bs and bs.inputs['Base Color'].links:
        tex=bs.inputs['Base Color'].links[0].from_socket
        mat.node_tree.links.new(tex,bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=.34
        bs.inputs['Specular IOR Level'].default_value=.14
def aim(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def light(loc,energy,size):
    bpy.ops.object.light_add(type='AREA',location=loc);ob=bpy.context.object
    ob.data.energy=energy;ob.data.size=size;aim(ob,(0,0,1))
light((-2,-4,5),200,5);light((3,1,4),125,4)
bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam;cam.data.type='ORTHO'
def frame(file,loc,look,scale,w,h):
    cam.location=loc;aim(cam,look);cam.data.ortho_scale=scale
    scene.render.resolution_x=w;scene.render.resolution_y=h;scene.render.resolution_percentage=100
    scene.render.filepath=str(out/(file+'.png'));bpy.ops.render.render(write_still=True)
def joint(name):return arm.matrix_world@bones[name].head
def bend(name,child,target):
    bone=bones[name];start=joint(name)
    rot=(joint(child)-start).rotation_difference(Vector(target)-start)
    m=arm.matrix_world@bone.matrix
    bone.matrix=arm.matrix_world.inverted()@Matrix.Translation(start)@rot.to_matrix().to_4x4()@Matrix.Translation(-start)@m
    bpy.context.view_layer.update()
def chain(root,mid,end,target,pole):
    a=joint(root);b=joint(mid);c=joint(end);to=Vector(target)-a
    d=min(to.length,(b-a).length+(c-b).length-.0001);u=to.normalized()
    l=(b-a).length;k=(c-b).length
    h=(l*l-k*k+d*d)/(2*d);p=Vector(pole);p=(p-u*u.dot(p)).normalized()
    bend(root,mid,a+h*u+p*math.sqrt(max(0,l*l-h*h)));bend(mid,end,a+d*u)
frame('front',(0,-5,1),(0,0,.88),1.91,520,760)
# Lower the shoulders and look down across the work surface, matching the approved action.
bend('spine_01','spine_03',joint('spine_03')+Vector((.115,-.045,0)))
# Absolute head orientation preserves Jun's sidelong eye-line while the chest leans.
head=bones['head'];centre=joint('head');rest=arm.matrix_world@head.bone.matrix_local
turn=Euler((math.radians(5),math.radians(10),math.radians(2))).to_matrix().to_4x4()
head.matrix=arm.matrix_world.inverted()@Matrix.Translation(centre)@turn@rest.to_quaternion().to_matrix().to_4x4()
bpy.context.view_layer.update()
chain('upperarm_r','lowerarm_r','hand_r',(-.055,-.145,1.105),(-1,-.02,-.08))
chain('upperarm_l','lowerarm_l','hand_l',(.31,-.17,1.095),(.7,.5,-.6))
# Curl individual finger chains around the blade handle and the produce.
for side in ('r','l'):
    for digit in ('thumb','index','middle','ring','pinky'):
        for segment in (1,2):
            name=f'{digit}_{segment:02d}_{side}'
            child=f'{digit}_{segment+1:02d}_{side}'
            direction=Vector((.22 if side=='r' else -.22,1,-.38 if segment==1 else .38))
            if digit=='thumb':direction=Vector((.6 if side=='r' else -.6,-.25,-.7))
            bend(name,child,joint(name)+direction)
chain('thigh_r','calf_r','foot_r',(-.37,.075,.12),(0,-1,0))
chain('thigh_l','calf_l','foot_l',(.34,-.13,.14),(0,-1,0))
def prop(name,loc,scale,color,kind='cube',rotation=0):
    if kind=='cube':bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    else:bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=loc)
    ob=bpy.context.object;ob.name=name;ob.dimensions=scale;ob.rotation_euler.z=rotation
    mat=bpy.data.materials.new(name);mat.use_nodes=True;mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*color,1);ob.data.materials.append(mat)
    return ob
r=joint('hand_r');l=joint('hand_l')
height=r.z-.148
prop('Prep table',(.12,-.33,height-.045),(.79,.34,.064),(.41,.42,.39))
for x in [-.24,.48]:
    for y in [-.46,-.18]:prop('Table leg',(x,y,height*.48),(.025,.025,height*.95),(.31,.32,.31))
prop('Beech board',(.12,-.255,height),(.64,.265,.032),(.58,.32,.12))
tip=joint('index_03_l')
# Set the cucumber on the board and choose its cross-section to meet the guiding finger.
radius=max(.028,(tip.z-height-.016)/2)
prop('Cucumber',(tip.x+.055,tip.y,height+.016+radius),(.24,radius*2,radius*2),
     (.054,.23,.062),'sphere',.12)
for i in range(3):prop('Cucumber slice',(.03-i*.044,-.39,height+.024),(.054,.042,.018),(.32,.57,.14),'sphere')
prop('Cleaver grip',(r.x,r.y-.008,r.z-.068),(.115,.035,.033),(.19,.09,.055))
prop('Cleaver blade',(r.x+.097,r.y-.013,r.z-.084),(.122,.009,.076),(.58,.60,.59))
frame('chop',(-2.8,-4.8,1.58),(.06,-.10,.87),1.90,620,800)
face=joint('head')+Vector((0,-.06,.067))
frame('face',face+Vector((-.25,-2,.16)),face,.405,550,550)
frame('reverse',(2,4,2.0),(.04,0,.89),1.97,550,720)
frame('kitchen-angle',(-1.1,-3.3,5),(.03,-.02,.78),2.1,650,650)
cam.location=(-2.8,-4.8,1.58);aim(cam,(.06,-.1,.87));cam.data.ortho_scale=1.90
scene.render.resolution_x=620;scene.render.resolution_y=800
bpy.context.preferences.filepaths.save_version=0;bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=str(out/'Jun.blend'),compress=True)
