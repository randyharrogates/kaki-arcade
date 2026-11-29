"""Package Blender's tile strips and scene renders. Requires Pillow with WebP support."""
import json
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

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
    jobs = json.loads((ART.parents[1] / 'src/stages.json').read_text())
    for job in jobs:
        number = job['id']
        with Image.open(scratch / f'stage-{number}.png') as image:
            save(image, f'stage-{number}.webp', 88)
            save(image.resize((800,450),Image.Resampling.LANCZOS), f'stage-{number}-half.webp', 83)
            save(image.resize((540,304),Image.Resampling.LANCZOS), f'thumb-{number}.webp', 86)


    # These boards sample the same live photographs that go into the stage selector.
    # Use Pillow's bundled scalable font so export works on a non-Mac build machine.
    heading = ImageFont.load_default(size=26)
    label = ImageFont.load_default(size=17)
    caption = ImageFont.load_default(size=20)
    for mode, title in [('stage','The moving jobs'), ('workshop','A workshop in every neighbourhood')]:
        board = Image.new('RGB',(1440, 890),'#FAF3E3')
        draw = ImageDraw.Draw(board)
        draw.text((30,19),title,font=heading,fill='#303B39')
        for i,job in enumerate(jobs):
            x=18+(i%5)*282
            y=82+(i//5)*394
            with Image.open(scratch / f'{mode}-{job["id"]}.png') as photograph:
                photograph.thumbnail((274,240),Image.Resampling.LANCZOS)
                board.paste(photograph,(x,y))
            draw.text((x,y+205),f'{job["id"]}. {job["name"]}',font=caption,fill='#303B39')
            draw.multiline_text((x,y+248),'\n'.join(r['name'] for r in job['rooms'][:3]),
                                font=label,fill='#63594D',spacing=5)
        board.save(HERE / f'expanded-{mode}s.webp',quality=92,method=5)
