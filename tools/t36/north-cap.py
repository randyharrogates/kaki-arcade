"""Exact opaque north cap pixels and chop anchor offset for T-07's real atlas pose."""
import json
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[2]
manifest = json.loads((root / 'assets/dist/manifest.json').read_text())
frames = {name: (atlas, frame) for atlas in manifest['atlases'] for name, frame in atlas['frames'].items()}
atlas, head = frames['head-cap-n']
_, body = frames['chop-n-0']
x, y, w, h = head['rect']
image = Image.open(root / 'assets/dist' / atlas['full']['file']).convert('RGBA').crop((x, y, x+w, y+h))
anchor = head['anchors'].get('head', head['anchor'])
origin = body['anchors']['root']
attach = body['anchors']['head']
print(json.dumps({'x': attach[0]-origin[0]+head['trim'][0]-anchor[0],
                  'y': attach[1]-origin[1]+head['trim'][1]-anchor[1],
                  'opaque': [f'{x},{y}' for y in range(h) for x in range(w) if image.getpixel((x,y))[3] == 255]}))
