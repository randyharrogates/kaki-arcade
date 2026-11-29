"""Paint a transparent manifest contact sheet from the shipped Blender meshes."""
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

GAME = Path(__file__).resolve().parents[3] / 'apps/web/src/games/lift-lobby'
SIDE = 192
EYE = np.array((.36,.74,.57))
EYE /= np.linalg.norm(EYE)
RIGHT = np.cross(EYE, (0,0,1))
RIGHT /= np.linalg.norm(RIGHT)
UP = np.cross(RIGHT, EYE)

def icon(path):
    raw = path.read_bytes()
    _, count, _ = struct.unpack_from('<4sII',raw)
    offset = 12 + count*12
    vertices = np.array(list(struct.iter_unpack('<3h3b3B',raw[12:offset])))
    triangles = np.frombuffer(raw[offset:],dtype='<u4').reshape(-1,3)
    pos = vertices[:,:3] / 512
    projection = np.column_stack((pos @ RIGHT, -pos @ UP))
    projection *= SIDE*.74
    projection += SIDE/2-(projection.min(axis=0)+projection.max(axis=0))/2
    image = Image.new('RGBA',(SIDE,SIDE))
    draw = ImageDraw.Draw(image)
    for face in triangles[np.argsort((pos @ EYE)[triangles].mean(axis=1))]:
        n = vertices[face,3:6].mean(axis=0)/127
        if n @ EYE <= 0:
            continue
        light = .79+.21*max(0,n @ (-.48,.36,.8))
        rgb = (vertices[face[0],6:] * light).astype(int)
        draw.polygon([tuple(v) for v in projection[face]],fill=tuple(rgb)+(255,))
    return image

stages=json.loads((GAME/'src/stages.json').read_text())
atlas=Image.new('RGBA',(SIDE*len(stages),SIDE))
for i,stage in enumerate(stages):
    atlas.paste(icon(GAME/f'host/meshes/venue-cargo-{stage["id"]}.bin'),(SIDE*i,0))
atlas.resize((len(stages)*112,112),Image.Resampling.LANCZOS).save(GAME/'host/art/venue-cargo.webp',lossless=True)
