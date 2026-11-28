"""python3 mesh_camera_board.py: compare two cameras on the exported First Flat geometry."""
from pathlib import Path
import json
import math
import struct
import sys

HERE = Path(__file__).resolve().parent
GAME = HERE.parents[2] / 'apps/web/src/games/lift-lobby'


def render_pair(out):
    import bpy
    from mathutils import Vector
    sys.path.insert(0, str(HERE.parents[2] / 'tools/blender'))
    import kalib
    bpy.ops.wm.read_factory_settings(use_empty=True)
    kalib.lights()
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 16
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 3
    scene.render.threads_mode = 'FIXED'
    scene.render.threads = 4
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.view_settings.exposure = .12
    scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.72,.83,.99,1)
    scene.world.node_tree.nodes['Background'].inputs[1].default_value = .44
    for light in bpy.data.lights:
        if light.type == 'SUN':
            light.energy = 3.3
            light.color = (1,.92,.79)
            light.angle = math.radians(12)
    mat = bpy.data.materials.new('Live mesh colours')
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    surface = nodes.get('Principled BSDF')
    surface.inputs['Roughness'].default_value = .78
    attribute = nodes.new('ShaderNodeVertexColor')
    attribute.layer_name = 'Palette'
    mat.node_tree.links.new(attribute.outputs['Color'],surface.inputs['Base Color'])
    def place(name,x=0,y=0,z=0,yaw=0):
        data = (GAME/'host/meshes'/(name+'.bin')).read_bytes()
        _, count, _ = struct.unpack_from('<4sII',data)
        end = 12+count*12
        verts = list(struct.iter_unpack('<3h3b3B',data[12:end]))
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata([(v[0]/512,-v[1]/512,v[2]/512) for v in verts], [],
                         [(a,c,b) for a,b,c in struct.iter_unpack('<III',data[end:])])
        mesh.materials.append(mat)
        mesh.update()
        mesh.normals_split_custom_set_from_vertices([(v[3]/127,-v[4]/127,v[5]/127) for v in verts])
        mesh.polygons.foreach_set('use_smooth', [True]*len(mesh.polygons))
        colours = mesh.color_attributes.new('Palette','BYTE_COLOR','POINT')
        for dst,v in zip(colours.data,verts):
            dst.color_srgb = (v[6]/255,v[7]/255,v[8]/255,1)
        obj = bpy.data.objects.new(name,mesh)
        scene.collection.objects.link(obj)
        obj.location=(x,-y,z)
        obj.rotation_euler.z = -yaw
    stage = json.loads((GAME/'src/stages.json').read_text())[0]
    place('stage-1')
    for item in stage['items']:
        place('furniture-'+item['kind'], item['x'],item['y'],.055,item['angle'])
    camera = bpy.data.cameras.new('Cutaway')
    target = bpy.data.objects.new('Camera',camera)
    scene.collection.objects.link(target)
    scene.camera = target
    camera.type='ORTHO'
    camera.ortho_scale=26.2
    camera.clip_end=1000
    scene.render.resolution_x=1040
    scene.render.resolution_y=644
    scene.render.resolution_percentage=100
    for label,az,el in [('shared',20,40),('reverse',-34,33)]:
        az,el=map(math.radians,(az,el))
        offset=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)))
        target.location=Vector((10.12,-6.72,.53))+offset*100
        target.rotation_euler=(-offset).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str(out/(label+'.png'))
        bpy.ops.render.render(write_still=True)


def board():
    import subprocess
    from tempfile import TemporaryDirectory
    from PIL import Image,ImageDraw,ImageFont
    with TemporaryDirectory() as folder:
        out=Path(folder)
        subprocess.run(['blender','-b','--python-exit-code','1','--python',str(Path(__file__).resolve()),'--',folder],check=True)
        page=Image.new('RGB',(1440,890),'#F4E9D0')
        draw=ImageDraw.Draw(page)
        def text(x,y,s,words,bold=False):
            font=ImageFont.truetype('Arial Bold.ttf' if bold else 'Arial.ttf',s)
            draw.text((x,y),words,fill='#263B41',font=font)
        text(34,27,39,'Lift Lobby · Two views of First Flat',True)
        text(36,88,21,'The same exported triangles, original materials and placed furniture in both views')
        first=Image.open(out/'shared.png'); first.thumbnail((838,520))
        second=Image.open(out/'reverse.png'); second.thumbnail((517,319))
        page.paste(first,(34,160)); page.paste(second,(889,160))
        text(34,704,24,'Shared TV camera',True)
        text(34,747,18,'20° azimuth, 40° elevation. The door, carry route and lorry stay in view.')
        text(889,503,24,'Alternate inspection camera',True)
        text(889,546,18,'−34° azimuth, 33° elevation.')
        text(889,578,18,'The sofa arm and the lorry cab change profile.')
        draw.line((34,808,1405,808),fill='#BCAE90',width=2)
        text(34,834,18,'Both views use one stage mesh and the same seven furniture models. The alternate angle adds no downloaded art.')
        page.save(HERE/'live-mesh-camera.webp',quality=90,method=6)

if __name__=='__main__':
    if '--' in sys.argv:
        render_pair(Path(sys.argv[sys.argv.index('--')+1]))
    else:
        board()
