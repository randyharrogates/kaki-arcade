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
from venues import architecture, dropoff
from furnishings import cargo, folding_stall
from crew import make_mover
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
sc.cycles.samples=12
sc.cycles.use_denoising=True
sc.cycles.max_bounces=3
sc.cycles.diffuse_bounces=2
sc.render.threads_mode='FIXED';sc.render.threads=4
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_depth='8'
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=.12
for light in bpy.data.objects:
    if light.type=='LIGHT' and light.data.type=='SUN':
        light.data.energy=3.3
        light.data.color=(1,.92,.79)
        light.data.angle=math.radians(12)
        # Light enters from the street; faces and lorry fronts remain readable.
        light.rotation_euler=(math.radians(35),math.radians(-22),math.radians(-28))
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.72,.83,.99,1)
sc.world.node_tree.nodes['Background'].inputs[1].default_value=.44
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
W,H,PPU=1600,900,61
CW,CH,PX,PY=224,256,112,174
FURN_DIR=16;MOVER_DIR=8
AZ=math.radians(20)
ELEV=math.radians(40)
loc=Vector((10.12,-6.72,.53))
furniture={}; crew={}
for kind,desc in catalogue.items():
    col=m.collection(kind);m.target(col);cargo(kind,desc['w'],desc['h'])
    furniture[kind]=col
fold=next(stage['fold'] for stage in stages if 'fold' in stage)
for phase in range(5):
    key='fold'+(str(phase) if phase else '')
    col=m.collection(key);m.target(col);folding_stall(fold['w'],fold['h'],phase)
    furniture[key]=col
for pose in ('idle','carry','walk','carryWalk'):
    for seat in range(8):
        if mode=='crew-photos' and (pose=='carryWalk' or (pose=='idle' and seat!=0)):continue
        col=m.collection(pose+' mover '+str(seat+1));m.target(col)
        make_mover(seat,pose)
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
        high={'counter':1.12,'shelf':1.47,'planter':.65,'glass':1.35,'pillar':1.91,'tv':1.67,
              'bed-nook':.85,'booth':1.11,'banquet':1.41,'tea-table':1.41,'workstation':1.53,
              'mail':1.59,'bench':.60,'stock':1.63,'pergola':.64,'stall':1.22,'lift':.94,
              'room-return':1.22}.get(tag,1.40 if r['w']<r['h'] else .96)
        if stage['id']==7 and tag=='shelf':high=1.63
        if stage['id']==4 and tag=='counter':high=1.29
        corners=[project(r['x']+dx,r['y']+dy,z) for dx in (0,r['w']) for dy in (0,r['h']) for z in (0,high)]
        clipped.append({'rect':r,'height':high,'polygon':hull(corners)})
    manifest['occluders'][str(stage['id'])]=clipped
(out/'manifest.json').write_text(json.dumps(manifest,separators=(',',':'))+'\n')

if mode in ('atlases','all'):
    for name,rows,directions in [('furniture',list(furniture.values()),FURN_DIR)]:
        # Export as strips so build machines never allocate an excessively tall render surface.
        for start in range(0,len(rows),4):
            group=create_group(name+' atlas strip')
            use=rows[start:start+4];w=CW*directions;h=CH*len(use)
            right,up=setcam(w,h,PPU,Vector((0,0,0)))
            for iy,col in enumerate(use):
                for ix in range(directions):
                    pos=right*((ix*CW+PX-w/2)/PPU)+up*((h/2-iy*CH-PY)/PPU)
                    if name=='furniture' and start+iy>=13 and ix!=0:continue
                    angle=-ix*m.TAU/directions+(math.pi/2 if name=='movers' else 0)
                    instance(col,pos,angle,group)
            render(name+'-'+str(start),True);remove_group(group)
if mode in ('stages','reference','cover','venues','first','receipt','photos','two-photos','crew-photos','all'):
    sc.cycles.samples=24
    for stage in stages:
        number=stage['id']
        if mode in ('first','reference','cover','receipt') and number!=1:continue
        if mode=='venues' and number not in (6,7):continue
        if mode=='two-photos' and number not in (2,3):continue
        static=create_group('stage geometry');architecture(stage)
        setcam(W,H,PPU,loc)
        if mode not in ('receipt','reference','cover','photos','two-photos','crew-photos'):render('stage-'+str(number))
        dynamic=create_group('moving crew and cargo')
        hero_kind=['sofa','table','bed','chiller','desk','table','washer','sofa'][number-1]
        hero=next(item for item in stage['items'] if item['kind']==hero_kind)
        for item in stage['items']:
            height=.115 if item is hero else .045
            instance(furniture[item['kind']],(item['x'],-item['y'],height),-item['angle'],dynamic)
        # The photographs show the job's own first team carry, with the workers actually
        # facing opposite ends of its footprint and their gloves reaching its edges.
        hx,hy,ha=hero['x'],hero['y'],hero['angle']
        reach=catalogue[hero_kind]['w']/2+.43
        for seat,side in enumerate([-1,1]):
            x=hx+side*reach*math.cos(ha);y=hy+side*reach*math.sin(ha)
            turn=-side*math.pi/2-ha
            instance(crew['carry',(seat + number - 1) % 8],(x,-y,.02),turn,dynamic)
        spare=stage['spawns'][4]
        instance(crew['walk',(number+1) % 8],(spare['x'],-spare['y'],.02),1.05,dynamic)
        instance(crew['walk',(number+2) % 8],(14.1,-8.82,.02),-1.10,dynamic)
        if number==1:
            if mode not in ('reference','cover','photos'):
                static.hide_render=True;dynamic.hide_render=True
                receipt=create_group('loaded lorry at its destination');dropoff()
                for k,x,y,a in [('sofa',-.02,.56,0),('cabinet',-2.15,.05,math.pi/2),
                                ('crate',1.78,-.61,.04),('box',-.35,-.69,.09),('washer',1.83,.62,0)]:
                    instance(furniture[k],(x,y,.43),a,receipt)
                instance(crew['idle',0],(-1.30,-2.36,.0),.15,receipt)
                instance(crew['carry',1],(.35,-2.38,.0),-.44,receipt)
                instance(furniture['box'],(.14,-2.81,.66),-.44,receipt)
                setcam(960,700,99,Vector((.51,-.12,1.03)),math.radians(39),math.radians(20))
                render('lorry-receipt');remove_group(receipt)
                static.hide_render=False;dynamic.hide_render=False
                if mode=='receipt':
                    remove_group(dynamic);remove_group(static);continue
            setcam(768,494,104,Vector((5.05,-4.62,.64)),math.radians(18),math.radians(31))
            render('cover')
            if mode=='cover':
                remove_group(dynamic);remove_group(static);continue
            setcam(W,H,PPU,loc)
            render('reference-A')
            if mode=='crew-photos':
                remove_group(dynamic);remove_group(static);continue
            bearing=math.radians(31)
            right,up=setcam(W,H,PPU*.97,loc,bearing)
            sofa=next(item for item in stage['items'] if item['kind']=='sofa')
            sx,sy=project(sofa['x'],sofa['y'])
            # Center the first team carry on the left golden-section line.
            golden=(3-math.sqrt(5))/2
            look=loc+right*((sx-W*golden)/(PPU*.97))
            setcam(W,H,PPU*.97,look,bearing);render('reference-B')
        else:
            setcam(800,450,PPU*.5,loc);render('preview-'+str(number))
        remove_group(dynamic);remove_group(static)
