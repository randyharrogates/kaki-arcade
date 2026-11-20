"""Original score renderer for PP-034, RZ-035, TR-063 (D-300).

Events are [beat, MIDI note, length in beats, velocity]; drum notes are ignored.
Patterns occupy one 4/4 bar; arrangements select one pattern per bar.
"""
import argparse
from array import array
import json
import math
from pathlib import Path
import random
import re
import subprocess
import sys
import tempfile
import time
import wave

ROOT = Path(__file__).resolve().parents[2]
RATE = 48000
VOICES = {'keys', 'bass', 'chip', 'metal', 'brush', 'clap', 'kick'}


def number(value, low, high):
    return type(value) in (int, float) and math.isfinite(value) and low <= value <= high


def validate(score):
    """Reject malformed, unbounded or ambiguous scores before allocating audio."""
    def require(ok, message):
        if not ok:
            raise ValueError(message)
    require(isinstance(score, dict), 'score must be an object')
    require(score.get('version') == 1, 'version must be 1')
    require(isinstance(score.get('title'), str), 'title required')
    require(isinstance(score.get('key'), str) and bool(score['key']), 'key required')
    require(number(score.get('tempo'), 40, 200), 'tempo must be 40..200')
    require(type(score.get('bars')) is int and 1 <= score['bars'] <= 32, 'bars must be 1..32')
    require(type(score.get('seed')) is int, 'integer seed required')
    tracks = score.get('instruments')
    require(isinstance(tracks, list) and 1 <= len(tracks) <= 12, 'instruments must contain 1..12 tracks')
    for track in tracks:
        require(isinstance(track, dict), 'instrument must be an object')
        require(track.get('voice') in VOICES, 'unknown voice')
        require(number(track.get('gain'), 0, 1), 'gain must be 0..1')
        require(number(track.get('pan'), -1, 1), 'pan must be -1..1')
        patterns = track.get('patterns')
        require(isinstance(patterns, dict) and 1 <= len(patterns) <= 32, 'patterns required')
        arrangement = track.get('arrangement')
        require(isinstance(arrangement, list) and len(arrangement) == score['bars'], 'arrangement must match bars')
        require(all(isinstance(p, str) and p in patterns for p in arrangement), 'unknown pattern')
        for events in patterns.values():
            require(isinstance(events, list) and len(events) <= 64, 'pattern must have at most 64 events')
            for event in events:
                require(isinstance(event, list) and len(event) == 4, 'event needs beat, note, duration, velocity')
                beat, note, duration, velocity = event
                require(number(beat, 0, 3.999999), 'beat must be within bar')
                require(type(note) is int and 24 <= note <= 96, 'MIDI note must be 24..96')
                require(number(duration, 0.025, 4), 'duration must be 0.025..4 beats')
                require(number(velocity, 0.01, 1), 'velocity must be 0.01..1')
    return score


def synthesise(voice, note, seconds, rng):
    """Finite voices with smooth attacks/releases, including filtered seeded noise."""
    frequency = 440 * 2 ** ((note - 69) / 12)
    length = seconds + (0.35 if voice in {'keys', 'metal'} else 0.06)
    if voice in {'brush', 'clap', 'kick'}:
        length = {'brush': 0.16, 'clap': 0.19, 'kick': 0.22}[voice]
    count = round(length * RATE)
    samples = array('f')
    filtered = 0.0
    for i in range(count):
        t = i / RATE
        phase = math.tau * frequency * t
        attack = min(1, t / 0.006)
        release = min(1, (count - 1 - i) / (RATE * 0.025))
        if voice == 'keys':
            value = math.sin(phase + 1.1 * math.exp(-t * 5) * math.sin(2 * phase)) * math.exp(-t * 2.6)
        elif voice == 'bass':
            value = (math.sin(phase) + 0.18 * math.sin(2 * phase)) * math.exp(-t * 3)
        elif voice == 'chip':
            # Band-limited odd harmonics evoke a pulse without aliasing a square wave.
            value = sum(math.sin(phase * h) / h for h in (1, 3, 5) if frequency * h < RATE / 2) * 0.65 * math.exp(-t * 3)
        elif voice == 'metal':
            value = (math.sin(phase) * math.exp(-t * 4) + 0.38 * math.sin(phase * 2.76) * math.exp(-t * 11) + 0.17 * math.sin(phase * 5.4) * math.exp(-t * 18))
        elif voice == 'kick':
            value = math.sin(math.tau * (48 * t + 5 * (1 - math.exp(-t * 35)))) * math.exp(-t * 23)
        else:
            noise = rng.uniform(-1, 1)
            filtered += 0.18 * (noise - filtered)
            value = (filtered if voice == 'brush' else noise - filtered) * math.exp(-t * (23 if voice == 'brush' else 30))
            if voice == 'clap':
                value *= 0.55 + 0.45 * math.sin(t * 220) ** 2
        samples.append(value * attack * release)
    return samples


def frames(score):
    """Exact PCM loop length shared by rendering and manifest packing."""
    return round(score['bars'] * 4 * (60 / score['tempo']) * RATE)


def render(score):
    validate(score)
    beat_seconds = 60 / score['tempo']
    frame_count = frames(score)
    channels = [array('f', [0]) * frame_count for _ in range(2)]
    rng = random.Random(score['seed'])
    cache = {}
    for track in score['instruments']:
        gains = [math.sqrt((1 - track['pan']) / 2), math.sqrt((1 + track['pan']) / 2)]
        for bar, pattern in enumerate(track['arrangement']):
            for beat, note, duration, velocity in track['patterns'][pattern]:
                key = (track['voice'], note, duration)
                if key not in cache:
                    cache[key] = synthesise(track['voice'], note, duration * beat_seconds, rng)
                start = round((bar * 4 + beat) * beat_seconds * RATE)
                for offset, value in enumerate(cache[key]):
                    # Circular overlap-add carries final releases into the first bar.
                    index = (start + offset) % frame_count
                    amplitude = value * track['gain'] * velocity
                    channels[0][index] += amplitude * gains[0]
                    channels[1][index] += amplitude * gains[1]
    # Remove DC, then use a soft saturator to control crest factor before RMS gain.
    for channel in channels:
        mean = sum(channel) / frame_count
        for i, value in enumerate(channel):
            channel[i] = math.tanh((value - mean) * 1.7)
    rms = math.sqrt(sum(v * v for channel in channels for v in channel) / (frame_count * 2))
    if rms < 1e-9:
        raise ValueError('score renders silence')
    peak = max(abs(v) for channel in channels for v in channel)
    gain = min(10 ** (-16 / 20) / rms, 10 ** (-1.1 / 20) / peak)
    pcm = array('h')
    for left, right in zip(*channels):
        pcm.extend((round(left * gain * 32767), round(right * gain * 32767)))
    if sys.byteorder != 'little':
        pcm.byteswap()
    return pcm.tobytes()


def write_wav(path, pcm):
    with wave.open(str(path), 'wb') as output:
        output.setnchannels(2)
        output.setsampwidth(2)
        output.setframerate(RATE)
        output.writeframes(pcm)


def compose(path, output=None):
    score = validate(json.loads(path.read_text()))
    if not re.fullmatch(r'[a-z0-9-]+', path.stem):
        raise ValueError('score filename must use lowercase letters, digits and hyphens')
    pcm = render(score)
    output = output or ROOT / 'assets/dist/music'
    output.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='kaki-music-') as temporary:
        wav = Path(temporary) / (path.stem + '.wav')
        write_wav(wav, pcm)
        for suffix, codec in [('webm', 'libopus'), ('m4a', 'aac')]:
            target = output / (path.stem + '.' + suffix)
            subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(wav), '-map_metadata', '-1', '-c:a', codec, '-b:a', '96k', str(target)], check=True, timeout=120)
            print(f'{target}: {target.stat().st_size} bytes; {len(pcm) / (RATE * 4):.6f} s', flush=True)
    return pcm


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('score', type=Path, nargs='?')
    parser.add_argument('--all', action='store_true')
    args = parser.parse_args()
    if args.all == bool(args.score):
        parser.error('provide one score or --all')
    started = time.monotonic()
    for path in sorted((ROOT / 'assets/src/music').glob('*.json')) if args.all else [args.score]:
        compose(path)
    print(f'Rendering completed in {time.monotonic() - started:.2f} seconds')


if __name__ == '__main__':
    main()
