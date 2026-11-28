"""Blender -b -P claim_poses.py -- /tmp/claim-poses.png; encode using cwebp -q 84 -alpha_q 92."""
from pathlib import Path
import math, sys
import bpy
from mathutils import Vector
here=Path(__file__).resolve().parent
sys.path[:0]=[str(here),str(here.parents[2]/'tools'/'blender')]
import kalib, models, crew
# Each two-hand silhouette is specific to the mover's work and personality.
# Left and right gloves, as local forward/outward/height coordinates in metres.
hands=[
    ((.32,.10,.94),(.28,.10,.94)),  # Otter rubs palms
    ((.10,.48,.95),(.18,.15,1.27)), # Hornbill calls on radio
    ((.27,.12,.79),(.40,.36,.81)),  # Pangolin draws tape
    ((.09,.32,.70),(.17,.19,1.40)), # Cat brushes a cheek
    ((.14,.15,.80),(.30,.11,1.06)), # Macaque reaches into satchel
    ((.13,.29,.76),(.13,.29,.76)),  # Boar hooks belt and spreads elbows
    ((.25,.15,.90),(.23,.38,1.15)), # Myna marks the count
    ((.16,.06,.76),(.28,.18,1.17)), # Monitor adjusts its sling
]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
kalib.lights()
sc.render.engine='CYCLES';sc.cycles.samples=8;sc.cycles.use_denoising=True
sc.cycles.max_bounces=2;sc.render.threads_mode='FIXED';sc.render.threads=3
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA'
cell=144
sc.render.resolution_x=cell*5;sc.render.resolution_y=cell*8;sc.render.resolution_percentage=100
cam=bpy.data.cameras.new('claim portrait lens');cam.type='ORTHO';cam.ortho_scale=cell*8/67
eye=bpy.data.objects.new('camera',cam);sc.collection.objects.link(eye);sc.camera=eye
eye.location=Vector((4,-12,4)).normalized()*80
eye.rotation_euler=(-eye.location).to_track_quat('-Z','Y').to_euler()
rot=eye.rotation_euler.to_matrix();right=rot@Vector((1,0,0));up=rot@Vector((0,1,0))
for species in range(8):
    for frame,blend in enumerate([0,.35,.72,1,.78]):
        col=models.collection('claim %d %d'%(species,frame));models.target(col);crew.trunk(species)
        for hand,side in enumerate((-1,1)):
            shift=math.sin(frame*math.pi/4)*side*.21
            knee=(side*.16,shift*.48-.065,.36);foot=(side*.15,shift,0)
            models.rod('trouser',(side*.14,0,.64),knee,.087,'navy')
            models.rod('sock',knee,(foot[0],foot[1],.13),.068,'dark')
            existing=set(col.objects);crew.boot()
            for part in set(col.objects)-existing:part.location+=Vector(foot)
            forward,outward,height=hands[species][hand]
            glove=Vector((side*(.32+(outward-.32)*blend),-.04-(forward-.04)*blend,.67+(height-.67)*blend))
            shoulder=Vector((side*.24,0,1.04))
            elbow=(shoulder+glove)*.5+Vector((side*(.095+.04*blend),.065,-.15))
            models.rod('sleeve',shoulder,elbow,.104,crew.JACKET[species])
            models.rod('forearm',elbow,glove,.07,crew.FUR[species])
            existing=set(col.objects);crew.glove(side,True)
            for part in set(col.objects)-existing:part.location+=glove
        inst=bpy.data.objects.new('portrait',None);sc.collection.objects.link(inst)
        inst.instance_type='COLLECTION';inst.instance_collection=col
        inst.location=right*((frame-2)*cell/67)+up*((3.5-species)*cell/67-.77+math.sin(frame*math.pi/4)*.035)
sc.render.filepath=sys.argv[sys.argv.index('--')+1];bpy.ops.render.render(write_still=True)
