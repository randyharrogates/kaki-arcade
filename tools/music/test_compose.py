"""Signal and score contract tests for the D-300 sample composer."""
from array import array
import copy
import hashlib
import json
import math
from pathlib import Path
import sys
import tempfile
import unittest
import wave

sys.path.insert(0, str(Path(__file__).resolve().parent))
from compose import RATE, ROOT, frames, render, validate, write_wav


class ComposerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.scores = [json.loads(p.read_text()) for p in sorted((ROOT / 'assets/src/music').glob('*.json'))]
        cls.audio = [render(s) for s in cls.scores]

    def test_frames_match_render(self):
        for score, pcm in zip(self.scores, self.audio):
            self.assertEqual(frames(score), len(pcm) // 4)

    def test_sample_contract(self):
        self.assertEqual(len(self.scores), 3)
        for score, pcm in zip(self.scores, self.audio):
            with self.subTest(title=score['title']):
                self.assertGreaterEqual(len(pcm) / (RATE * 4), 32)
                self.assertLessEqual(len(pcm) / (RATE * 4), 48)
                samples = array('h', pcm)
                if sys.byteorder != 'little':
                    samples.byteswap()
                peak = max(abs(v) for v in samples) / 32767
                rms = math.sqrt(sum((v / 32767) ** 2 for v in samples) / len(samples))
                self.assertLess(20 * math.log10(peak), -1)
                self.assertGreater(20 * math.log10(rms), -18)
                self.assertLess(20 * math.log10(rms), -15.5)
                # Both stereo channels must cross the circular boundary below -40 dBFS.
                for channel in (0, 1):
                    self.assertLess(abs(samples[channel] - samples[-2 + channel]) / 32767, .01)

    def test_byte_identical_wav(self):
        # A short but polyphonic/noisy score exercises pitched voices and seeded noise deterministically.
        score = copy.deepcopy(self.scores[0])
        score['bars'] = 1
        for track in score['instruments']:
            track['arrangement'] = track['arrangement'][:1]
        first = render(score)
        self.assertEqual(hashlib.sha256(first).digest(), hashlib.sha256(render(score)).digest())
        with tempfile.TemporaryDirectory() as temporary:
            paths = [Path(temporary) / name for name in ('a.wav', 'b.wav')]
            for path in paths:
                write_wav(path, render(score))
            self.assertEqual(paths[0].read_bytes(), paths[1].read_bytes())
            with wave.open(str(paths[0])) as wav:
                self.assertEqual((wav.getframerate(), wav.getnchannels(), wav.getsampwidth()), (48000, 2, 2))

    def test_validation(self):
        for field, value in [('tempo', 0), ('tempo', float('nan')), ('bars', True), ('bars', 1000), ('seed', 'x'), ('instruments', []), ('version', 2), ('key', '')]:
            score = copy.deepcopy(self.scores[0])
            score[field] = value
            with self.subTest(field=field, value=value), self.assertRaises(ValueError):
                validate(score)
        for field, value in [('voice', 'sample'), ('gain', 2), ('pan', -2), ('arrangement', ['missing']), ('patterns', {'x': [[4, 60, 1, 1]]})]:
            score = copy.deepcopy(self.scores[0])
            score['instruments'][0][field] = value
            with self.subTest(field=field), self.assertRaises(ValueError):
                validate(score)
        for event in [[0, 60], [-1, 60, 1, 1], [0, 120, 1, 1], [0, 60, 0, 1], [0, 60, 1, float('inf')]]:
            score = copy.deepcopy(self.scores[0])
            score['instruments'][0]['patterns']['0'] = [event]
            with self.subTest(event=event), self.assertRaises(ValueError):
                validate(score)


if __name__ == '__main__':
    unittest.main()
