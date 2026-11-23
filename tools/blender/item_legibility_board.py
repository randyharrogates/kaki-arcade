"""TR-034/035/041/042: option A regression renders and offline sprite contact sheets.
No browser, network or simulation. Pillow is the repo's existing pipeline compositor.
--preview-existing labels committed, stale pixels explicitly; it is not new render evidence.
"""
import argparse
import copy
import json
from pathlib import Path
import sys
import textwrap
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT/'tools/assets'))
import pipeline
import items

SOURCE = ROOT/'assets/src'
OUT = ROOT/'uat/evidence/A-16-item-legibility/board'
HEADS = ('cap', 'uncle', 'auntie', 'makcik', 'bun', 'specs', 'turban', 'songkok')
HELD = ('item-satay-raw', 'item-satay-cooked', 'item-cucumber-chopped',
        'item-rice-cooked', 'item-chicken-chopped', 'item-kway-teow-cooked',
        'dish-laksa-plated', 'dish-rojak-plated')


def jobs(config):
    base = next(j for j in config['renders'] if j['id'] == 'items')
    return [base]


def subset_job(job, look, only):
    """Partial checks have isolated outputs/stamps and never refresh production metadata."""
    specs = items.selected_specifications(only)
    selected = {spec[0] for spec in specs}
    job = copy.deepcopy(job)
    suffix = '-'.join(sorted(set(only.split(','))))
    directory = 'tabao-rush/items-subset-'+look+'-'+suffix
    job['id'] = 'items-subset-'+look+'-'+suffix
    job['args'] = ['--out', str(SOURCE/directory), '--only', only]
    job['outputs'] = [directory+'/'+Path(path).name for path in job['outputs']
                      if Path(path).stem in selected or Path(path).name == 'render-validation.json']
    return job


def font(size):
    return ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', size)


def surface(size):
    image = Image.new('RGBA', size, '#EFEAE2')
    draw = ImageDraw.Draw(image)
    for y in range(0, size[1], 13):
        for x in range(0, size[0], 21):
            if (x//21+y//13) % 5 == 0:
                draw.point((x, y), fill='#D8CDBB')
    return image


def fit(image, width, height):
    bounds = image.getbbox()
    if not bounds:
        return Image.new('RGBA', (1, 1))
    image = image.crop(bounds)
    scale = min(width/image.width, height/image.height)
    return image.resize((round(image.width*scale), round(image.height*scale)), Image.Resampling.LANCZOS)


def contact(directory, look, prefix):
    files = sorted(directory.glob('*.png'))
    # Every authored loose state, container, dish, icon and composable portion.
    for page in range((len(files)+44)//45):
        sheet = surface((1440, 890))
        draw = ImageDraw.Draw(sheet)
        draw.text((13, 13), f'{prefix} {look.upper()} — 1080p native item scale; view at 100%', fill='#2B2118', font=font(21))
        for index, path in enumerate(files[page*45:(page+1)*45]):
            x, y = 13+(index % 9)*157, 55+(index//9)*157
            draw = ImageDraw.Draw(sheet)
            # Counter tile: one grain treatment, framed in the venue jade.
            draw.rectangle((x+13, y, x+133, y+104), fill='#5E9C84')
            draw.rectangle((x+18, y+5, x+128, y+89), fill='#A8987B')
            for dy in range(8, 85, 13):
                draw.line((x+21,y+dy,x+125,y+dy), fill='#A8987B')
            picture = fit(Image.open(path).convert('RGBA'), 89, 55)
            sheet.alpha_composite(picture, (x+73-picture.width//2,y+47-picture.height//2))
            draw = ImageDraw.Draw(sheet)
            label = path.stem.replace('item-', '').replace('portion-', 'portion ').replace('dish-', '')
            draw.multiline_text((x, y+112), '\n'.join(textwrap.wrap(label, 21)), fill='#2B2118', font=font(13))
        sheet.save(OUT/f'{prefix}-{look}-items-{page+1}.png')


def cook_sheet(directory, look, prefix):
    sheet = surface((1920,1080))
    draw = ImageDraw.Draw(sheet)
    draw.text((21,21), f'{prefix} {look.upper()} — 8 cooks / held items (offline pipeline compositor)', fill='#2B2118', font=font(34))
    bodies = json.loads((SOURCE/'tabao-rush/cook-body/carry-walk/frames.json').read_text())
    for i, (head, item) in enumerate(zip(HEADS, HELD)):
        direction = ('s','se','e','ne','n','nw','w','sw')[i]
        body = next(f for f in bodies if f['id']==f'carry-walk-{direction}-0')
        head_meta = json.loads((SOURCE/f'tabao-rush/cook-heads/{head}/frames.json').read_text())
        face = next(f for f in head_meta if f['id']==f'head-{head}-{direction}')
        bx, by = 144+i*233, 540
        root = body['anchors']['root']
        image = Image.open(SOURCE/body['file']).convert('RGBA')
        sheet.alpha_composite(image, (round(bx-root[0]),round(by-root[1])))
        image = Image.open(SOURCE/face['file']).convert('RGBA')
        hx = bx+body['anchors']['head'][0]-root[0]-face['anchor'][0]
        hy = by+body['anchors']['head'][1]-root[1]-face['anchor'][1]
        sheet.alpha_composite(image, (round(hx),round(hy)))
        head_top = hy+image.getbbox()[1]
        food = fit(Image.open(directory/(item+'.png')).convert('RGBA'), 89, 89)
        sheet.alpha_composite(food, (round(bx-food.width/2),round(min(head_top,by-144)-8-food.height)))
        draw = ImageDraw.Draw(sheet)
        draw.ellipse((bx-21,by-138,bx+21,by-96),fill='#EFEAE2',outline='#2B2118',width=2)
        draw.text((bx-5,by-131),str(i+1),fill='#2B2118',font=font(21))
        draw.text((bx-89,by+34), f'{i+1} {head}', fill='#2B2118',font=font(21))
        draw.multiline_text((bx-89,by+89), '\n'.join(textwrap.wrap(item,18)),fill='#2B2118',font=font(21))
    sheet.save(OUT/f'{prefix}-{look}-cooks-1920.png')
    sheet.resize((1280,720),Image.Resampling.LANCZOS).save(OUT/f'{prefix}-{look}-cooks-1280.png')


def occlusion_sheet():
    from levels import project
    level = json.loads((SOURCE/'tabao-rush/levels/zi-char-full-house.json').read_text())
    occupied = {station['tile'] for station in level['stations']}
    background = Image.open(SOURCE/'tabao-rush/levels/zi-char-full-house/terrazzo/background.png').convert('RGBA')
    body = next(f for f in json.loads((SOURCE/'tabao-rush/cook-body/carry-walk/frames.json').read_text()) if f['id']=='carry-walk-s-0')
    face = next(f for f in json.loads((SOURCE/'tabao-rush/cook-heads/cap/frames.json').read_text()) if f['id']=='head-cap-s')
    root = body['anchors']['root']
    board = surface((1440,890));draw = ImageDraw.Draw(board)
    draw.text((21,21),'TR-035 — existing bake pixels; offline occlusion rule, native 1x crops',fill='#2B2118',font=font(21))
    for side in range(2):
        step = -level['width'] if side==0 else level['width']
        tile = next(t for t,kind in enumerate(level['collision']) if kind=='counter' and 0<=t+step<len(level['collision']) and level['collision'][t+step]=='floor' and t+step not in occupied)
        row,col = divmod(tile,level['width'])
        y = row-.2 if side==0 else row+1.2
        x,y_screen = project(level,col+.5,y)
        before = background.copy()
        before.alpha_composite(Image.open(SOURCE/body['file']).convert('RGBA'),(round(x-root[0]),round(y_screen-root[1])))
        before.alpha_composite(Image.open(SOURCE/face['file']).convert('RGBA'),(round(x+body['anchors']['head'][0]-root[0]-face['anchor'][0]),round(y_screen+body['anchors']['head'][1]-root[1]-face['anchor'][1])))
        after = before.copy()
        if y < row+1:
            left,top = project(level,col,row,.685)
            right,bottom = project(level,col+1,row+1)
            box=(round(left),round(top),round(right),round(bottom))
            after.alpha_composite(background.crop(box),(box[0],box[1]))
        centre_x,centre_y = project(level,col+.5,row+.5)
        crop=(round(centre_x-178),round(centre_y-233),round(centre_x+178),round(centre_y+144))
        for index,image in enumerate((before,after)):
            ox,oy=21+index*610,89+side*377
            board.alpha_composite(image.crop(crop),(ox,oy))
            draw = ImageDraw.Draw(board)
            draw.text((ox+377,oy+89),('Before' if index==0 else 'After')+(' north' if side==0 else ' south'),fill='#2B2118',font=font(21))
    board.save(OUT/'occlusion-rule-preview.png')


def refresh_default_metadata():
    config = pipeline.read_json(SOURCE/'pipeline.json')
    pipeline.refresh_item_metadata(config, SOURCE)
    pipeline.write_json(SOURCE/'pipeline.json', config)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--option', choices=('a',), help='Render/check one independent option')
    parser.add_argument('--only', help='Comma-separated recipe/ingredient subset; isolated diagnostic render')
    parser.add_argument('--render',action='store_true')
    parser.add_argument('--preview-existing',action='store_true')
    args = parser.parse_args()
    if args.render and args.preview_existing:
        parser.error('Preview must never be labelled as a fresh render')
    if args.only and args.preview_existing:
        parser.error('--only requires fresh diagnostic output')
    config = pipeline.render_config(SOURCE/'pipeline.json')
    selected = [(look, job) for look, job in zip(('a',), jobs(config))
                if args.option is None or look == args.option]
    if args.only:
        selected = [(look, subset_job(job, look, args.only)) for look, job in selected]
    failures = items.Failures()
    OUT.mkdir(parents=True,exist_ok=True)
    if args.render:
        completed = []
        for look, job in selected:
            count = len(failures.messages)
            failures.run('render '+look, pipeline.render, {'renders': [job]}, SOURCE)
            if len(failures.messages) == count:
                completed.append((look, job))
        selected = completed
        if not args.only and any(look == 'a' for look, _ in selected):
            failures.run('A metadata', refresh_default_metadata)
    if args.preview_existing:
        if args.option not in (None, 'a'):
            parser.error('--preview-existing supports option a only')
        contact(SOURCE/'tabao-rush/items','a','STALE-SOURCE-PREVIEW')
        cook_sheet(SOURCE/'tabao-rush/items','a','STALE-SOURCE-PREVIEW')
        occlusion_sheet()
        return
    validated = []
    for look, job in selected:
        _, outputs, stamp, digest, _ = pipeline.render_job(job,SOURCE)
        reason = pipeline.stale_reason(outputs,stamp,digest)
        if reason:
            failures.messages.append(f'{look}: {reason}; run --render after the memory gate passes')
            continue
        validated.append((look, job))
        directory = outputs[0].parent
        failures.run('contact '+look, contact, directory, look, 'SUBSET-'+args.only if args.only else 'RENDERED')
        if not args.only:
            failures.run('cooks '+look, cook_sheet, directory, look, 'RENDERED')
    if args.only:
        failures.finish()
        return
    # Source PNG totals are exact; A uses the packed production atlas.
    costs_path = OUT/'costs.json'
    costs = {}
    for look, job in validated:
        directory = SOURCE/Path(job['outputs'][0]).parent
        paths = list(directory.glob('*.png'))
        costs[look] = {'sourcePngBytes':sum(p.stat().st_size for p in paths),
                       'additionalDevDecodedBytes':0,
                       'occluderDecodedBytes':0,'textureBudgetMB':256,'baselineReportedMB':83.2}
    (OUT/'costs.json').write_text(json.dumps(costs,indent=2)+'\n')
    failures.finish()


if __name__ == '__main__':
    main()
