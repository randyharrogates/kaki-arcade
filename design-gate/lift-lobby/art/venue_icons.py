"""Render both manifest strips from the same solid meshes that appear on the truck."""
import json
import math
import struct
from pathlib import Path

import numpy as np
from PIL import Image

GAME = Path(__file__).resolve().parents[3] / 'apps/web/src/games/lift-lobby'
SIDE = 256
EYE = np.array((.36,.74,.57))
EYE /= np.linalg.norm(EYE)
RIGHT = np.cross(EYE, (0,0,1))
RIGHT /= np.linalg.norm(RIGHT)
UP = np.cross(RIGHT, EYE)
MESHES = GAME/'host/meshes'


def read_part(path, translation=(0,0,0)):
    raw = path.read_bytes()
    _, count, _ = struct.unpack_from('<4sII',raw)
    offset = 12 + count*12
    vertices = np.array(list(struct.iter_unpack('<3h3b3B',raw[12:offset])), dtype=float)
    vertices[:,:3] = vertices[:,:3]/512 + translation
    return vertices,np.frombuffer(raw[offset:],dtype='<u4').reshape(-1,3)


def furniture_parts(mesh_dir, kind, spec):
    parts = [read_part(p) for p in sorted(mesh_dir.glob('furniture-'+kind+'-*.bin'))]
    parts.append(read_part(mesh_dir/('furniture-'+kind+'.bin')))
    if spec['rolls']:
        w,d = spec['w'],spec['h']
        if kind == 'chair':
            pins = [(w*.37*math.cos(i*math.tau/5),-d*.37*math.sin(i*math.tau/5)) for i in range(5)]
        else:
            pins = [(sx*w*.35,sy*d*.35) for sx in (-1,1) for sy in (-1,1)]
        for x,y in pins:
            parts.append(read_part(mesh_dir/'caster-fork.bin',(x,y,.093)))
            parts.append(read_part(mesh_dir/'caster-wheel.bin',(x-.038,y,.093)))
    return parts


def paint(parts, side=SIDE):
    index = 0
    faces = []
    for vertices,triangles in parts:
        faces.append(triangles+index)
        index += len(vertices)
    vertices = np.concatenate([v for v,_ in parts])
    triangles = np.concatenate(faces)
    pos = vertices[:,:3]
    projection = np.column_stack((pos @ RIGHT, -pos @ UP))
    projection *= side*.91 / np.ptp(projection,axis=0).max()
    projection += side/2-(projection.min(axis=0)+projection.max(axis=0))/2
    pixels = np.zeros((side,side,4),dtype=np.uint8)
    zbuffer = np.full((side,side),-np.inf)
    depths = pos @ EYE
    for face in triangles:
        n = vertices[face,3:6].mean(axis=0)/127
        if n @ EYE <= 0:
            continue
        # Intersecting thin inlays and long casework faces need per-pixel visibility.
        xy = projection[face]
        left,top = np.floor(xy.min(axis=0)).astype(int).clip(0,side-1)
        right,bottom = np.ceil(xy.max(axis=0)).astype(int).clip(0,side-1)
        a,b,c = xy
        ab,ac = b-a,c-a
        det = ab[0]*ac[1]-ab[1]*ac[0]
        if abs(det) < 1e-7:
            continue
        y,x = np.ogrid[top:bottom+1,left:right+1]
        dx,dy = x+.5-a[0],y+.5-a[1]
        u,v = (dx*ac[1]-dy*ac[0])/det,(dy*ab[0]-dx*ab[1])/det
        za,zb,zc = depths[face]
        z = za+u*(zb-za)+v*(zc-za)
        local = zbuffer[top:bottom+1,left:right+1]
        visible = (u>=0)&(v>=0)&(u+v<=1)&(z>=local)
        local[visible] = z[visible]
        light = .79+.21*max(0,n @ (-.48,.36,.8))
        rgb = (vertices[face[0],6:] * light).astype(int)
        pixels[top:bottom+1,left:right+1][visible] = (*rgb,255)
    return Image.fromarray(pixels)



def strip(models, filename):
    atlas = Image.new('RGBA',(SIDE*len(models),SIDE))
    for i,parts in enumerate(models):
        atlas.paste(paint(parts),(i*SIDE,0))
    atlas.resize((len(models)*112,112),Image.Resampling.LANCZOS).save(GAME/'host/art'/filename,quality=94,method=6)


if __name__ == '__main__':
    stages = json.loads((GAME/'src/stages.json').read_text())
    furniture = json.loads((GAME/'src/furniture.json').read_text())
    strip([furniture_parts(MESHES,kind,spec) for kind,spec in furniture.items()],'furniture-icons.webp')
    strip([[read_part(MESHES/f'venue-cargo-{stage["id"]}.bin')] for stage in stages],'venue-cargo.webp')
