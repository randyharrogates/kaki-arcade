"""Create a native Blender reference workbench. Each named collection contains
a rigged candidate and its corresponding cropped ImageGen reference at equal height.
A separate overview scene displays both complete boards. All imagery is packed.
"""
import math,sys
from pathlib import Path
import bpy
from mathutils import Euler
folder,destination=map(Path,sys.argv[sys.argv.index('--')+1:])
sys.path.insert(0,str(Path(__file__).parent))
from references import ART,SHEETS,LANDMARKS
bpy.ops.wm.read_factory_settings(use_empty=True)
overview=bpy.context.scene;overview.name='00 · Both ImageGen standards'

def reference(scene,path,label,x,scale):
    img=bpy.data.images.load(str(path),check_existing=True)
    obj=bpy.data.objects.new(label,None);scene.collection.objects.link(obj)
    obj.empty_display_type='IMAGE';obj.data=img;obj.empty_display_size=scale
    obj.rotation_euler=(math.pi/2,0,0);obj.location=(x,.20,0)
    obj.hide_select=True
    return obj

for i,file in enumerate(SHEETS):
    board=reference(overview,ART/file,file,(-1 if i==0 else 1)*2.38,4.6)
    board.location.z=1.3
for i,name in enumerate(LANDMARKS):
    scene=bpy.data.scenes.new(f'{i+1:02d} · {name}')
    bpy.context.window.scene=scene
    bpy.ops.import_scene.gltf(filepath=str(folder/(name.lower()+'.glb')))
    for obj in scene.objects:
        if obj.parent is None:obj.location.x+=.45
        if obj.type=='ARMATURE':obj.hide_set(True)
    ref=reference(scene,folder/(name.lower()+'-ref.png'),name+' • ImageGen standard',-.68,1.87)
    ref.location.z=.91
    scene['source_board']=SHEETS[i//8]
    scene['review']='Compare face silhouette, hair mass, adult build, garment construction and trim from front and three-quarter views.'
    bpy.ops.object.select_all(action='DESELECT')
bpy.context.window.scene=overview
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.overlay.show_floor=False;space.overlay.show_axis_x=False;space.overlay.show_axis_y=False
        space.overlay.show_cursor=False;space.overlay.show_relationship_lines=False
        space.shading.color_type='TEXTURE';space.shading.light='STUDIO'
        r=space.region_3d;r.view_perspective='ORTHO';r.view_rotation=Euler((math.pi/2,0,0)).to_quaternion()
        r.view_location=(0,0,1.28);r.view_distance=7.1
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(destination),compress=True)
