"""D-455 / TR-034: resumable carry A/B bake and native-scale all-facing boards.
A is the production candidate; B remains isolated. No Blender gate bypass.
"""
import argparse
import copy
import json
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
# Blender runs the B entry without the host-only Pillow/asset compositor.
if '--carry-option' not in sys.argv:
    import item_legibility_board as B
from cook_gait import poses as C

CARRY_OPTIONS = {
    'a': C.CARRY,
    'b': dict(C.REST, arm_l=(C.ZERO, (-1.55, 0., -.10), (1., 2.8, 1.)),
              arm_r=(C.ZERO, (-1.55, 0., .10), (1., 2.8, 1.))),
}


def job(option):
    config = B.pipeline.render_config(B.SOURCE/'pipeline.json')
    result = copy.deepcopy(next(j for j in config['renders'] if j['id']=='cook-body-carry-walk'))
    if option == 'b':
        result['id'] += '-b'
        result['args'] = [v.replace('cook-body/carry-walk', 'cook-body/carry-walk-b') for v in result['args']]
        result['outputs'] = [v.replace('cook-body/carry-walk/', 'cook-body/carry-walk-b/') for v in result['outputs']]
    if option == 'b':
        result['script'] = 'carry_board.py'
        result['extraInputs'] += ['tools/blender/cook_walk.py']
        result['args'] += ['--carry-option', option]
    return result


def sheets(option):
    directory=B.SOURCE/('tabao-rush/cook-body/carry-walk'+('-b' if option=='b' else ''))
    records={f['id']:f for f in json.loads((directory/'frames.json').read_text())}
    for direction in ('s','se','e','ne','n','nw','w','sw'):
        for frame in range(8):
            sheet=B.surface((1920,1080))
            draw=B.ImageDraw.Draw(sheet)
            draw.text((21,21),f'Carry {option.upper()} / {direction} / walk {frame}; idle holds frame; native scale',fill='#2B2118',font=B.font(34))
            body=records[f'carry-walk-{direction}-{frame}'];root=body['anchors']['root'];hand=body['anchors']['hands']
            for i,(head,item) in enumerate(zip(B.HEADS,B.HELD)):
                x,y=144+i*233,540
                def paste(record, px, py):
                    sheet.alpha_composite(B.Image.open(B.SOURCE/record['file']).convert('RGBA'),(round(px),round(py)))
                paste(body,x-root[0],y-root[1])
                face=next(f for f in json.loads((B.SOURCE/f'tabao-rush/cook-heads/{head}/frames.json').read_text()) if f['id']==f'head-{head}-{direction}')
                paste(face,x+body['anchors']['head'][0]-root[0]-face['anchor'][0],y+body['anchors']['head'][1]-root[1]-face['anchor'][1])
                food=B.fit(B.Image.open(B.SOURCE/f'tabao-rush/items/{item}.png').convert('RGBA'),89,89)
                sheet.alpha_composite(food,(round(x+hand[0]-root[0]-food.width/2),round(y+hand[1]-root[1]-food.height/2)))
                paste(records[body['id']+'-hands'],x-root[0],y-root[1])
                B.ImageDraw.Draw(sheet).text((x-89,y+55),f'{i+1} {head}',fill='#2B2118',font=B.font(21))
            for width in (1920,1280):
                sheet.resize((width,width*1080//1920),B.Image.Resampling.LANCZOS).save(B.OUT/f'carry-{option}-{direction}-{frame}-{width}.png')
    paths=list(directory.glob('*-hands.png'))
    extra=sum(B.Image.open(p).width*B.Image.open(p).height*4 for p in paths)
    # Conservative full-canvas upper bound. Packing trims; the actual pack is the gate.
    cost=dict(option=option,extraFrames=len(paths),extraDecodedUpperBytes=extra,
              extraSourcePngBytes=sum(p.stat().st_size for p in paths),baselineMB=83.2,
              projectedUpperMB=83.2+extra/1e6,textureLimitMB=256,transferLimitBytes=8_000_000,
              transferAssessment='Requires production pack/check; source PNG bytes are not atlas transfer bytes',
              variantsShipped=1,bodyFrameMultiplier=1.5)
    (B.OUT/f'carry-{option}-costs.json').write_text(json.dumps(cost,indent=2)+'\n')


def pack(option):
    config=B.pipeline.render_config(B.SOURCE/'pipeline.json')
    if option == 'b':
        group=next(g for g in config['sets'] if g['id']=='tabao-rush-cook-body')
        group['frameFiles']=[p.replace('cook-body/carry-walk/', 'cook-body/carry-walk-b/') for p in group['frameFiles']]
    destination=B.OUT/f'carry-pack-{option}'
    B.pipeline.pack(config,B.SOURCE,destination)
    manifest=json.loads((destination/'manifest.json').read_text())
    baseline=json.loads((B.ROOT/'assets/dist/manifest.json').read_text())
    path=B.OUT/f'carry-{option}-costs.json'
    costs=json.loads(path.read_text())
    totals=manifest['sets']['tabao-rush-cook-body']['totals']['full']
    old=baseline['sets']['tabao-rush-cook-body']['totals']['full']
    costs.update(cookAtlasBytes=totals['bytes'],extraAtlasBytes=totals['bytes']-old['bytes'],
                 extraAtlasGpuBytes=totals['gpuBytes']-old['gpuBytes'],
                 transferAssessment='Full pipeline PERF-023/024 pack/check passed')
    path.write_text(json.dumps(costs,indent=2)+'\n')


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--option',choices=('a','b'),required=True)
    parser.add_argument('--render',action='store_true')
    parser.add_argument('--pack',action='store_true',help='Pack isolated candidate and enforce PERF-023/024')
    args=parser.parse_args();selected=job(args.option)
    B.OUT.mkdir(parents=True,exist_ok=True)
    if args.render:
        B.pipeline.render({'renders':[selected]},B.SOURCE)
    _,outputs,stamp,digest,_=B.pipeline.render_job(selected,B.SOURCE)
    reason=B.pipeline.stale_reason(outputs,stamp,digest)
    if reason: raise RuntimeError(reason)
    sheets(args.option)
    if args.pack: pack(args.option)


if __name__=='__main__':
    import sys
    if '--carry-option' in sys.argv:
        import cook_walk as walk
        at = sys.argv.index('--carry-option')
        option = sys.argv[at+1]
        del sys.argv[at:at+2]
        walk.cook_gait.poses.CARRY = CARRY_OPTIONS[option]
        walk.cook.C = walk.cook_gait.poses
        walk.original_record = walk.cook.frame_record
        walk.cook.frame_record = walk.frame_record
        walk.cook.main()
    else:
        main()
