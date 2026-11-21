"""D-303/D-314 build-time music packing and conservative round transfer accounting."""
import hashlib
import importlib.util
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MENU = 'music-a-kopitiam'


def game_music():
    result = {}
    for path in sorted((ROOT / 'games').glob('*/src/**/meta.ts')):
        text = path.read_text()
        if not re.search(r'''(?:\bmusic|['"]music['"])\s*:''', text):
            continue
        tracks = re.search(r'\bmusic\s*:\s*\[([^]]*)\]', text)
        identity = re.search(r"\bid\s*:\s*(['\"])([^'\"]+)\1", text)
        if not tracks or not identity:
            raise ValueError(f'{path}: cannot parse GameMeta.music')
        values = re.findall(r"(['\"])([^'\"]+)\1", tracks[1])
        remainder = re.sub(r"(['\"])([^'\"]+)\1", '', tracks[1])
        if remainder.strip(' \n\r\t,'):
            raise ValueError(f'{path}: cannot parse GameMeta.music')
        result[identity[2]] = [value for _, value in values]
    if not result:
        raise ValueError('No GameMeta.music declarations found')
    return result


TRACKS = tuple(dict.fromkeys([MENU, *(track for tracks in game_music().values() for track in tracks)]))

class PackedMusic(dict):
    """Packed tracks carrying the output directory for post-pack attachments."""

    def __init__(self, output):
        super().__init__()
        self.output = output


def pack_music(source, output, render=True):
    scores = source / 'music'
    for track in TRACKS:
        if not (scores / (track + '.json')).is_file():
            raise ValueError(f'Declared music score missing: {track}')
    spec = importlib.util.spec_from_file_location('music_compose', Path(__file__).parents[1] / 'music/compose.py')
    composer = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(composer)
    if render:
        for track in TRACKS:
            composer.compose(scores / (track + '.json'), output / 'music')
    music = PackedMusic(output)
    for track in TRACKS:
        score = json.loads((scores / (track + '.json')).read_text())
        rate = composer.RATE
        frames = composer.frames(score)
        music[track] = {}
        for codec in ('webm', 'm4a'):
            data = (output / 'music' / (track + '.' + codec)).read_bytes()
            digest = hashlib.sha256(data).hexdigest()
            name = f'{track}.{digest[:16]}.{codec}'
            (output / name).write_bytes(data)
            music[track][codec] = dict(file=name, bytes=len(data), sha256=digest, frames=frames, rate=rate)
    return music


def round_music(name, group):
    declarations = game_music()
    game = name if name in declarations else next((game for game in declarations
        if any(s.startswith(game + '-') for s in group['sets'])), None)
    return list(dict.fromkeys([MENU, *declarations.get(game, [])]))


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

    # TR-054: this existing post-pack stage has the complete level manifest.
    # Keep pipeline.py byte-identical: it is a declared level-render input.
    if isinstance(music, PackedMusic):
        from level_select import attach_level_select
        attach_level_select(manifest, music.output)


def check_music(manifest, output):
    for track, codecs in manifest.get('music', {}).items():
        if set(codecs) != {'webm', 'm4a'}:
            raise ValueError(f'{track}: missing music codec')
        for entry in codecs.values():
            for field in ('frames', 'rate'):
                if type(entry.get(field)) is not int or entry[field] <= 0:
                    raise ValueError(f'{track}: {field} must be a positive integer')
            path = output / entry['file']
            if path.parent.resolve() != output.resolve():
                raise ValueError('Music path outside output')
            data = path.read_bytes()
            if len(data) != entry['bytes'] or hashlib.sha256(data).hexdigest() != entry['sha256']:
                raise ValueError(f'{track}: music size/hash mismatch')
