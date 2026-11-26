"""Build the A-18 native-size comparison from the packed before/after item atlases."""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw
from item_legibility_board import SOURCE, font, surface

CASES = [('Cooked rice', 'item-rice-cooked'),
         ('Clean plate', 'container-plate-clean'), ('Dirty plate', 'container-plate-dirty'),
         ('Clean bowl', 'container-bowl-clean'), ('Dirty bowl', 'container-bowl-dirty')]
INK = '#2B2118'
SECONDARY = '#706151'


def atlas(directory, names):
    manifest = json.loads((directory/'manifest.json').read_text())
    record = next(a for a in manifest['atlases'] if a['set'] == 'tabao-rush-items')
    page = Image.open(directory/record['full']['file']).convert('RGBA')
    frames = {}
    for ident in names:
        x, y, w, h = record['frames'][ident]['rect']
        frames[ident] = page.crop((x, y, x+w, y+h))
    return record, frames


def carry(food):
    directory = SOURCE/'tabao-rush/cook-body/carry-walk'
    body_frames = {f['id']: f for f in json.loads((directory/'frames.json').read_text())}
    body = body_frames['carry-walk-s-0']
    face = next(f for f in json.loads((SOURCE/'tabao-rush/cook-heads/cap/frames.json').read_text())
                if f['id'] == 'head-cap-s')
    image = Image.open(SOURCE/body['file']).convert('RGBA')
    hx, hy = body['anchors']['head']
    image.alpha_composite(Image.open(SOURCE/face['file']).convert('RGBA'),
                          (round(hx-face['anchor'][0]), round(hy-face['anchor'][1])))
    hand_x, hand_y = body['anchors']['hands']
    image.alpha_composite(food, (round(hand_x-food.width/2), round(hand_y-food.height/2)))
    image.alpha_composite(Image.open(SOURCE/body_frames['carry-walk-s-0-hands']['file']).convert('RGBA'))
    return image.crop((round(hand_x)-62, round(hand_y)-49, round(hand_x)+62, round(hand_y)+52))


def sample(frame, held, stage_scale):
    # screen.ts fits the full packed frame. The items atlas stays full even on a half-detail host.
    scale = min(89/frame.width, (89 if held else 55)/frame.height)
    food = frame.resize((round(frame.width*scale), round(frame.height*scale)), Image.Resampling.LANCZOS)
    if held:
        image = carry(food)
    else:
        image = Image.new('RGBA', (124, 101), '#A8987B')
        image.alpha_composite(food, (62-food.width//2, 50-food.height//2))
    return image.resize((round(image.width*stage_scale), round(image.height*stage_scale)), Image.Resampling.LANCZOS)


def board(shipped, alternative, selected, capture, destination):
    variants = [atlas(path, [name for _, name in CASES]) for path in (shipped, alternative, selected)]
    records = json.loads(capture.read_text())['captures']
    scales = {}
    for c in records:
        for entry in c['entries']:
            if entry['name'] == 'plate-clean':
                bounds = entry['held']['bounds1080']
                scales[c['width']] = (bounds['right']-bounds['left'])/89*c['width']/1920
    destination.mkdir(parents=True, exist_ok=True)
    labels = ('Original', 'Soft square and plain well', 'Glazed well and clustered rice')
    for width in (1280, 1920):
        image = surface((1440, 890))
        d = ImageDraw.Draw(image)
        d.text((55,21), 'Wok Kaki  /  Ingredients and crockery', font=font(21), fill=SECONDARY)
        d.text((55,58), 'Separate the scoop, plate and bowl', font=font(42), fill=INK)
        d.text((55,129), f'{width} × {width*9//16} screen  ·  Packed food shown at native worktop and carry sizes',
               font=font(21), fill=SECONDARY)
        for i, ((spec, frames), label) in enumerate(zip(variants, labels)):
            x = 273+i*378
            d.text((x,184), label, font=font(23), fill=INK)
            for j, (_, item) in enumerate(CASES):
                y = 271+j*99
                for k, held in enumerate((False, True)):
                    picture = sample(frames[item], held, scales[width])
                    image.alpha_composite(picture, (x+62+k*132-picture.width//2, y-picture.height//2))
            cost = spec['full']
            d.text((x,768), f'{cost["bytes"]:,} B transfer', font=font(21), fill=INK)
            d.text((x,802), f'{cost["gpuBytes"]:,} B decoded', font=font(21), fill=INK)
        for i, (label, _) in enumerate(CASES):
            d.text((55,257+i*99), label, font=font(25), fill=INK)
        d.text((55,768), 'Full item atlas', font=font(21), fill=SECONDARY)
        d.text((55,850), 'Both alternatives use a 1.618 : 1 split between the plate well radius and the remaining shoulder.',
               font=font(19), fill=SECONDARY)
        image.convert('RGB').save(destination/f'options-{width*9//16}p.png')

    recipes = ('chicken-rice', 'char-kway-teow', 'satay', 'laksa', 'rojak', 'kaya-toast', 'kopi-teh')
    dishes = [f'dish-{recipe}-plated' for recipe in recipes]
    icons = [f'icon-{recipe}' for recipe in recipes]
    image = surface((1440, 890))
    d = ImageDraw.Draw(image)
    d.text((55,55), 'Completed recipes and order icons', font=font(42), fill=INK)
    for i, directory in enumerate((shipped, selected)):
        _, frames = atlas(directory, dishes+icons)
        x = 480+i*440
        d.text((x,145), ('Original', 'Selected')[i], font=font(25), fill=INK)
        for j, (dish, icon) in enumerate(zip(dishes, icons)):
            y = 205+j*89
            if i == 0:
                d.text((55,y+21), recipes[j].replace('-', ' ').title(), font=font(25), fill=INK)
            for offset, name in ((0, dish), (145, icon)):
                frame = frames[name]
                image.alpha_composite(frame, (x+45+offset-frame.width//2, y+35-frame.height//2))
    image.convert('RGB').save(destination/'completed-recipes.png')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('shipped', 'alternative', 'selected', 'capture', 'destination'):
        parser.add_argument(name, type=Path)
    args = parser.parse_args()
    board(args.shipped, args.alternative, args.selected, args.capture, args.destination)
