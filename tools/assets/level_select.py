"""TR-054: option A thumbnails, derived only from already packed level bakes."""
import copy
import json
import subprocess
from pathlib import Path
from PIL import Image, ImageOps


def attach_level_select(manifest, output):
    # Imported lazily to keep the pipeline's pack/check helpers authoritative.
    from pipeline import emit, total, file_gpu_bytes, music_bytes
    if not manifest.get('levelBackgrounds'):
        return  # Synthetic pack fixtures do not contain authored kitchens.
    catalogue = json.loads(subprocess.check_output(
        ['node', str(Path(__file__).with_name('catalogue_ids.mjs'))], text=True))
    if not set(catalogue['authored']).intersection(manifest['levelBackgrounds']):
        return  # Synthetic backgrounds are not the authored catalogue.
    missing = set(catalogue['selectable']) - manifest['levelBackgrounds'].keys()
    if missing:
        raise ValueError(f'Incomplete level catalogue: {sorted(missing)}')
    levels = [dict(id=ident) for ident in catalogue['selectable']]
    preview_set = 'tabao-rush-level-previews'
    manifest['atlases'] = [a for a in manifest['atlases'] if a['set'] != preview_set]
    previews = []
    for level in levels:
        record = manifest['levelBackgrounds'][level['id']]
        bake = next(a for a in manifest['atlases'] if a['set'] == record['set'])
        with Image.open(output / bake['full']['file']) as image:
            image = image.convert('RGB')
            full = ImageOps.fit(image, (416, 234), method=Image.Resampling.LANCZOS, centering=(.5, .5))
            half = ImageOps.fit(image, (208, 117), method=Image.Resampling.LANCZOS, centering=(.5, .5))
            ident = 'level-preview-' + level['id']
            previews.append(dict(id=ident, set=preview_set, layer='default', wastedArea=0,
                full=emit(full, output, ident+'-full', 'lossy', 80),
                half=emit(half, output, ident+'-half', 'lossy', 80),
                frames={ident: dict(rect=[0, 0, 416, 234], sourceSize=[416, 234], trim=[0, 0], anchor=[0, 0], anchors={}, metadata={})}))
    manifest['atlases'].extend(previews)
    manifest['sets'][preview_set] = dict(anchors=[], layers=['default'], metadata=[], encoding='lossy', quality=80,
        atlases=[a['id'] for a in previews], animations=[], totals={d: total(previews, d) for d in ('full', 'half')})
    # A selector is a separate resident round; gameplay never owns preview textures.
    manifest['rounds']['tabao-rush-level-select'] = dict(sets=[preview_set], files=[],
        music=copy.deepcopy(manifest['rounds'][levels[0]['id']].get('music', [])))
    for group in manifest['rounds'].values():
        group['atlases'] = [a for member in group['sets'] for a in manifest['sets'][member]['atlases']]
        chosen = [a for a in manifest['atlases'] if a['id'] in group['atlases']]
        group['totals'] = {d: total(chosen, d) for d in ('full', 'half')}
        for amounts in group['totals'].values():
            amounts['bytes'] += sum(f['bytes'] for f in group['files']) + music_bytes(manifest, group)
            amounts['gpuBytes'] += file_gpu_bytes(output, group['files'])
    manifest['totals'] = {d: total(manifest['atlases'], d) for d in ('full', 'half')}
