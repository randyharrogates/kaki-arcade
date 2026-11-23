"""TR-030: feasibility from renderer atlas alpha, never screenshot RGB."""
from pathlib import Path
from collections import Counter
from PIL import Image
import json

base = Path(__file__).resolve().parents[4]
manifest = json.loads((base / 'assets/dist/manifest.json').read_text())
atlas = next(a for a in manifest['atlases'] if 'head-cap-n-mask' in a['frames'])
frame = atlas['frames']['head-cap-n-mask']
x, y, width, height = frame['rect']
with Image.open(base / 'assets/dist' / atlas['full']['file']) as page:
    mask = page.convert('RGBA').crop((x, y, x + width, y + height))
alpha = mask.getchannel('A')
squares = {}
best = (0, 0, 0)
for y in range(height):
    for x in range(width):
        size = (1 + min(squares.get((x - 1, y), 0),
                        squares.get((x, y - 1), 0),
                        squares.get((x - 1, y - 1), 0))) if alpha.getpixel((x, y)) == 255 else 0
        squares[x, y] = size
        if size > best[0]:
            best = size, x, y
scale = .9466127065084822 * 2 / 3
print('Atlas:', atlas['full']['file'])
print('Frame:', frame)
print('Alpha counts:', Counter(alpha.getdata()).most_common(12))
print('Largest all-alpha-255 square (side, right, bottom):', best)
print('Its screenshot side:', best[0] * scale)
print('Required screenshot side including 1px margin: 7')
print('Required source side:', 7 / scale)
assert best[0] * scale < 5
print('IMPOSSIBLE: even the unpadded 5x5 window exceeds every opaque square.')
print('Seat 5 changes tint, not mask alpha; same north-cap obstruction applies.')
