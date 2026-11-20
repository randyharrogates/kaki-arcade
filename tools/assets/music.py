"""D-303/D-314 build-time music packing and conservative round transfer accounting."""
import hashlib
import importlib.util
from pathlib import Path

TRACKS = ('music-a-kopitiam', 'music-b-arcade', 'music-c-gamelan')


def pack_music(source, output, render=True):
    scores = source / 'music'
    if not all((scores / (track + '.json')).exists() for track in TRACKS):
        return {}
    if render:
        spec = importlib.util.spec_from_file_location('music_compose', Path(__file__).parents[1] / 'music/compose.py')
        composer = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(composer)
        for track in TRACKS:
            composer.compose(scores / (track + '.json'), output / 'music')
    music = {}
    for track in TRACKS:
        music[track] = {}
        for codec in ('webm', 'm4a'):
            data = (output / 'music' / (track + '.' + codec)).read_bytes()
            digest = hashlib.sha256(data).hexdigest()
            name = f'{track}.{digest[:16]}.{codec}'
            (output / name).write_bytes(data)
            music[track][codec] = dict(file=name, bytes=len(data), sha256=digest)
    return music


def round_music(name, group):
    if name == 'peek-poker' or name == 'tabao-rush' or any(s.startswith('tabao-rush-') for s in group['sets']):
        return list(TRACKS)  # Includes shell A and both preloaded rotation alternatives.
    return [TRACKS[0]]


def music_bytes(manifest, group):
    return sum(max(entry['bytes'] for entry in manifest['music'][track].values()) for track in group.get('music', []))


def attach_music(manifest, music):
    if not music:
        return
    previous_amounts = {name: music_bytes(manifest, group) for name, group in manifest['rounds'].items()}
    manifest['music'] = music
    for name, group in manifest['rounds'].items():
        previous = previous_amounts[name]
        group['music'] = round_music(name, group)
        for totals in group['totals'].values():
            totals['bytes'] += music_bytes(manifest, group) - previous
    # Rabakz has no art round. Its data-bank transfer is budgeted separately by its content loader.
    if 'rabakz' not in manifest['rounds']:
        amount = max(entry['bytes'] for entry in music[TRACKS[0]].values())
        manifest['rounds']['rabakz'] = dict(sets=[], atlases=[], files=[], music=[TRACKS[0]],
            totals={d: dict(bytes=amount, gpuBytes=0) for d in ('full', 'half')})


def check_music(manifest, output):
    for track, codecs in manifest.get('music', {}).items():
        if set(codecs) != {'webm', 'm4a'}:
            raise ValueError(f'{track}: missing music codec')
        for entry in codecs.values():
            path = output / entry['file']
            if path.parent.resolve() != output.resolve():
                raise ValueError('Music path outside output')
            data = path.read_bytes()
            if len(data) != entry['bytes'] or hashlib.sha256(data).hexdigest() != entry['sha256']:
                raise ValueError(f'{track}: music size/hash mismatch')
