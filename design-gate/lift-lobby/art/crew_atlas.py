"""blender -b -P crew_atlas.py -- /tmp/crew : render camera-aligned body parts."""
from pathlib import Path
import sys
import math
import bpy
from mathutils import Vector

here=Path(__file__).resolve().parent
sys.path[:0]=[str(here),str(here.parents[2]/'tools'/'blender')]
import kalib
import models
import crew

args=sys.argv[sys.argv.index('--')+1:]
out=Path(args[0]);out.mkdir(parents=True,exist_ok=True)
rows=[int(row) for row in args[1:]] or range(13)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
kalib.lights()
sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=True
sc.cycles.max_bounces=3;sc.render.threads_mode='FIXED';sc.render.threads=3
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA'
cam=bpy.data.cameras.new('crew portrait lens');cam.type='ORTHO';cam.clip_end=1000
obj=bpy.data.objects.new('camera',cam);sc.collection.objects.link(obj);sc.camera=obj
az,el=map(math.radians,[20,40])
normal=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)))
obj.location=normal*100;obj.rotation_euler=(-normal).to_track_quat('-Z','Y').to_euler()
rot=obj.rotation_euler.to_matrix();right=rot@Vector((1,0,0));up=rot@Vector((0,1,0))
width,height,ppu=96,140,83
sc.render.resolution_x=width*16;sc.render.resolution_y=height
sc.render.resolution_percentage=100;cam.ortho_scale=width*16/ppu
for row in rows:
    col=models.collection('turntable');models.target(col)
    if row<8: crew.trunk(row)
    elif row==8: crew.boot()
    else: crew.glove(-1 if row%2 else 1,row<=10)
    instances=[]
    for direction in range(16):
        o=bpy.data.objects.new('azimuth',None);sc.collection.objects.link(o)
        o.instance_type='COLLECTION';o.instance_collection=col
        o.location=right*((direction*width+48-width*8)/ppu)+up*((height/2-(128 if row in (1,3,5) else 121))/ppu)
        o.rotation_euler.z=math.pi/2-direction*math.tau/16;instances.append(o)
    sc.render.filepath=str(out/('rig-%02d.png'%row));bpy.ops.render.render(write_still=True)
    for o in instances:bpy.data.objects.remove(o,do_unlink=True)
