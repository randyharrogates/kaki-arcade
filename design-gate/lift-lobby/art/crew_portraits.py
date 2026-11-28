"""blender -b -P crew_portraits.py -- /tmp/crew. Matching portrait lenses for the picker."""
import sys,math
from pathlib import Path
import bpy
from mathutils import Vector

here=Path(__file__).resolve().parent
sys.path[:0]=[str(here),str(here.parents[2]/'tools'/'blender')]
import kalib,models,crew

args=sys.argv[sys.argv.index('--')+1:]
out=Path(args[0]);out.mkdir(parents=True,exist_ok=True)
indices=[int(n) for n in args[1:]] or range(8)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; kalib.lights()
sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=True
sc.cycles.max_bounces=3;sc.render.threads_mode='FIXED';sc.render.threads=3
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA'
sc.render.resolution_x=sc.render.resolution_y=320
sc.render.resolution_percentage=100
cam=bpy.data.cameras.new('crew portrait');cam.type='ORTHO';cam.ortho_scale=1.29
eye=bpy.data.objects.new('studio camera',cam);sc.collection.objects.link(eye);sc.camera=eye
at=Vector((0,-.03,1.164));eye.location=at+Vector((2.8,-7.1,2.15))
eye.rotation_euler=(at-eye.location).to_track_quat('-Z','Y').to_euler()
for index in indices:
    # A three-quarter profile reveals the projecting casque, taper and jaw
    # of the long-faced species while keeping the tool and both eyes visible.
    bearing=math.radians({1:53,2:36,7:41}.get(index,22))
    eye.location=at+Vector((math.sin(bearing)*7.6,-math.cos(bearing)*7.6,2.15))
    eye.rotation_euler=(at-eye.location).to_track_quat('-Z','Y').to_euler()
    col=models.collection('portrait %d'%index);models.target(col);sc.collection.children.link(col)
    crew.make_mover(index)
    sc.render.filepath=str(out/('portrait-%d.png'%index))
    bpy.ops.render.render(write_still=True)
    sc.collection.children.unlink(col)
