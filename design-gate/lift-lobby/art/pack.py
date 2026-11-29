"""Package Blender's tile strips and scene renders. Requires Pillow with WebP support."""
import json
import shutil
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ART = HERE.parents[2] / 'apps/web/src/games/lift-lobby/host/art'
ART.mkdir(parents=True, exist_ok=True)
scratch = Path(sys.argv[1])
mode = sys.argv[2] if len(sys.argv) > 2 else 'all'
if mode != 'campaign':
    manifest = json.loads((scratch / 'manifest.json').read_text())
if mode not in ('crew-photos','campaign'):
    shutil.copyfile(scratch / 'manifest.json', ART / 'manifest.json')


def save(image, name, quality):
    image.save(ART / name, format='WEBP', quality=quality, method=5)


if mode in ('all', 'atlases'):
    cell = manifest['cell']
    directions = manifest['furnitureDirections']
    rows = len(manifest['furnitureRows'])
    atlas = Image.new('RGBA', (directions * cell['w'], rows * cell['h']))
    for first_row in range(0, rows, 4):
        with Image.open(scratch / f'furniture-{first_row}.png') as strip:
            atlas.paste(strip, (0, first_row * cell['h']))
    save(atlas, 'furniture.webp', 89)
    half = atlas.resize((atlas.width // 2, atlas.height // 2), Image.Resampling.LANCZOS)
    save(half, 'furniture-half.webp', 85)

if mode in ('all', 'stages'):
    for number in range(1, 9):
        with Image.open(scratch / f'stage-{number}.png') as stage:
            save(stage, f'stage-{number}.webp', 88)
            half = stage.resize((stage.width // 2, stage.height // 2), Image.Resampling.LANCZOS)
            save(half, f'stage-{number}-half.webp', 83)

if mode in ('all', 'stages', 'crew-photos'):
    for number in range(1, 9):
        filename = 'reference-A.png' if number == 1 else f'preview-{number}.png'
        with Image.open(scratch / filename) as illustration:
            thumb = illustration.resize((540, 304), Image.Resampling.LANCZOS)
            save(thumb, f'thumb-{number}.webp', 82)
    if mode != 'crew-photos':
        for camera in ('A', 'B'):
            shutil.copyfile(scratch / f'reference-{camera}.png', HERE / f'camera-{camera}.png')
    with Image.open(scratch / 'cover.png') as illustration:
        save(illustration, 'cover.webp', 87)

    with Image.open(scratch / 'lorry-receipt.png') as illustration:
        save(illustration, 'lorry-receipt.webp', 87)

if mode == 'campaign':
    for number in range(1,9):
        with Image.open(scratch / f'stage-{number}.png') as image:
            save(image, f'stage-{number}.webp', 88)
            save(image.resize((800,450),Image.Resampling.LANCZOS), f'stage-{number}-half.webp', 83)
            save(image.resize((540,304),Image.Resampling.LANCZOS), f'thumb-{number}.webp', 86)
