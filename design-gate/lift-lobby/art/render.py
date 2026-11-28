"""Blender -b --python render.py -- <stage-data-directory> <scratch-directory> [stages|atlases|all]."""
import sys
import json
import math
from pathlib import Path
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
sys.path.insert(0,str(HERE.parents[2]/'tools'/'blender'))
import models as m
from scene import architecture, kitchen
import kalib

args=sys.argv[sys.argv.index('--')+1:]
source,out=Path(args[0]),Path(args[1])
mode=args[2] if len(args)>2 else 'all'
out.mkdir(parents=True,exist_ok=True)
stages=json.loads((source/'stages.json').read_text())
catalogue=json.loads((source/'furniture.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
kalib.lights()
sc.render.engine='CYCLES'
sc.cycles.samples=6
sc.cycles.use_denoising=True
sc.cycles.max_bounces=3
sc.cycles.diffuse_bounces=2
sc.render.threads_mode='FIXED';sc.render.threads=4
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_depth='8'
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
# A self-contained CPU fallback also works on render machines without Metal.
try:
    prefs=bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type='METAL';prefs.refresh_devices()
    for dev in prefs.devices:dev.use=dev.type=='METAL'
    if any(dev.use for dev in prefs.devices):sc.cycles.device='GPU'
except (TypeError,RuntimeError):pass
camdata=bpy.data.cameras.new('Dollhouse orthographic')
cam=bpy.data.objects.new('Camera',camdata)
sc.collection.objects.link(cam);sc.camera=cam
camdata.type='ORTHO';camdata.clip_end=1000
W,H,PPU=1400,900,50
CW,CH,PX,PY=192,192,96,109
FURN_DIR=16;MOVER_DIR=8
AZ=math.radians(10)
ELEV=math.radians(60)
loc=Vector((10.10,-6.29,.28))
furniture={}; crew={}
for kind,desc in catalogue.items():
    col=m.collection(kind);m.target(col);m.furniture(kind,desc['w'],desc['h'])
    furniture[kind]=col
fold=next(stage['fold'] for stage in stages if 'fold' in stage)
col=m.collection('fold');m.target(col);kitchen(0,0,fold['w'],fold['h'])
furniture['fold']=col
for pose in ('idle','carry','walk','carryWalk'):
    for seat in range(8):
        col=m.collection(pose+' mover '+str(seat+1));m.target(col)
        m.mover(seat,pose in ('carry','carryWalk'),pose in ('walk','carryWalk'))
        crew[pose,seat]=col


def instance(col,pos,turn,group):
    obj=bpy.data.objects.new(col.name,None);group.objects.link(obj)
    obj.instance_type='COLLECTION';obj.instance_collection=col;obj.location=pos
    obj.rotation_euler.z=turn
    return obj


def setcam(width,height,ppu,look,az=AZ,elev=ELEV):
    sc.render.resolution_x=width;sc.render.resolution_y=height;sc.render.resolution_percentage=100
    offset=Vector((math.sin(az)*math.cos(elev),-math.cos(az)*math.cos(elev),math.sin(elev)))
    cam.location=look+offset*200
    cam.rotation_euler=(-offset).to_track_quat('-Z','Y').to_euler()
    camdata.ortho_scale=width/ppu
    bpy.context.view_layer.update()
    return cam.rotation_euler.to_matrix()@Vector((1,0,0)),cam.rotation_euler.to_matrix()@Vector((0,1,0))


def project(x,y,z=0):
    co=world_to_camera_view(sc,cam,Vector((x,-y,z)))
    return [round(co.x*W,4),round((1-co.y)*H,4)]


def hull(points):
    p=sorted(set(tuple(v) for v in points))
    def cross(o,a,b):return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    lo=[];hi=[]
    for a in p:
        while len(lo)>1 and cross(lo[-2],lo[-1],a)<=0:lo.pop()
        lo.append(a)
    for a in reversed(p):
        while len(hi)>1 and cross(hi[-2],hi[-1],a)<=0:hi.pop()
        hi.append(a)
    return lo[:-1]+hi[:-1]


def render(name,transparent=False):
    sc.render.film_transparent=transparent;sc.render.image_settings.color_mode='RGBA' if transparent else 'RGB'
    sc.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)


def remove_group(col):
    for obj in list(col.objects):
        bpy.data.objects.remove(obj,do_unlink=True)
    bpy.data.collections.remove(col)


def create_group(name):
    g=m.collection(name);sc.collection.children.link(g);m.target(g);return g


setcam(W,H,PPU,loc)
origin=project(0,0)
def delta(point):return [round(point[i]-origin[i],4) for i in range(2)]
manifest={'width':W,'height':H,'origin':origin,'xAxis':delta(project(1,0)),'yAxis':delta(project(0,1)),
          'zAxis':delta(project(0,0,1)),'cell':{'w':CW,'h':CH,'pivot':[PX,PY],'directions':MOVER_DIR},
          'furnitureDirections':FURN_DIR,'moverDirections':MOVER_DIR,'furnitureRows':{k:i for i,k in enumerate(furniture)},
          'moverRows':{p:list(range(i*8,i*8+8)) for i,p in enumerate(('idle','carry','walk','carryWalk'))},'occluders':{}}
for stage in stages:
    clipped=[]
    for r in stage['walls']:
        if r.get('tag')=='fold':continue
        tag=r.get('tag','wall')
        high={'counter':1.05,'shelf':1.27,'planter':.57,'glass':.94,'pillar':1.94}.get(tag,1.21 if r['w']<r['h'] else .87)
        if stage['id']==7 and tag=='shelf':high=1.63
        if stage['id']==4 and tag=='counter':high=1.29
        if stage['id']==6 and tag=='planter':high=1.20
        corners=[project(r['x']+dx,r['y']+dy,z) for dx in (0,r['w']) for dy in (0,r['h']) for z in (0,high)]
        clipped.append({'rect':r,'height':high,'polygon':hull(corners)})
    manifest['occluders'][str(stage['id'])]=clipped
(out/'manifest.json').write_text(json.dumps(manifest,separators=(',',':'))+'\n')

if mode in ('atlases','all'):
    for name,rows,directions in [('furniture',list(furniture.values()),FURN_DIR),('movers',list(crew.values()),MOVER_DIR)]:
        # Export as strips so build machines never allocate an excessively tall render surface.
        for start in range(0,len(rows),4):
            group=create_group(name+' atlas strip')
            use=rows[start:start+4];w=CW*directions;h=CH*len(use)
            right,up=setcam(w,h,PPU,Vector((0,0,0)))
            for iy,col in enumerate(use):
                for ix in range(directions):
                    pos=right*((ix*CW+PX-w/2)/PPU)+up*((h/2-iy*CH-PY)/PPU)
                    angle=-ix*m.TAU/directions+(math.pi/2 if name=='movers' else 0)
                    instance(col,pos,angle,group)
            render(name+'-'+str(start),True);remove_group(group)
if mode in ('stages','reference','cover','venues','all'):
    sc.cycles.samples=16
    for stage in stages:
        number=stage['id']
        if mode in ('reference','cover') and number!=1:continue
        if mode=='venues' and number not in (6,7):continue
        static=create_group('stage geometry');architecture(stage)
        setcam(W,H,PPU,loc)
        if mode not in ('reference','cover'):render('stage-'+str(number))
        dynamic=create_group('moving crew and cargo')
        for item in stage['items']:
            instance(furniture[item['kind']],(item['x'],-item['y'],.045),-item['angle'],dynamic)
        for i,(x,y,a) in enumerate([(3.46,4.25,-.40),(7.05,4.25,2.68),(5.3,8.9,-1.5),(14.1,9.1,1.2)]):
            instance(crew['carry' if i<2 else 'walk',i],(x,-y,.02),a+math.pi/2,dynamic)
        if number==1:
            setcam(768,494,104,Vector((5.05,-4.62,.64)),math.radians(18),math.radians(31))
            render('cover')
            if mode=='cover':
                remove_group(dynamic);remove_group(static);continue
            setcam(W,H,PPU,loc)
            render('reference-A')
            bearing=math.radians(23)
            right,up=setcam(W,H,PPU*.97,loc,bearing)
            sofa=next(item for item in stage['items'] if item['kind']=='sofa')
            sx,sy=project(sofa['x'],sofa['y'])
            # Center the first team carry on the left golden-section line.
            golden=(3-math.sqrt(5))/2
            look=loc+right*((sx-W*golden)/(PPU*.97))
            setcam(W,H,PPU*.97,look,bearing);render('reference-B')
        else:
            setcam(560,360,PPU*.4,loc);render('preview-'+str(number))
        remove_group(dynamic);remove_group(static)
