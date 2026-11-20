"""PERF-023: both encodings packed, one codec per track charged to every round."""
import hashlib
from pathlib import Path
import tempfile
import unittest
from music import TRACKS, pack_music, attach_music, check_music, music_bytes


class MusicTests(unittest.TestCase):
    def test_packing_and_round_budget(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            source, output = root / 'src', root / 'dist'
            (source / 'music').mkdir(parents=True)
            (output / 'music').mkdir(parents=True)
            for track in TRACKS:
                (source / 'music' / (track + '.json')).write_text('{"bars": 1, "tempo": 120}')
                for codec, size in [('webm', 17), ('m4a', 13)]:
                    (output / 'music' / (track + '.' + codec)).write_bytes(b'x' * size)
            music = pack_music(source, output, render=False)
            self.assertEqual(set(music), set(TRACKS))
            self.assertEqual(music[TRACKS[0]]['webm']['frames'], 96000)
            self.assertEqual(music[TRACKS[0]]['webm']['rate'], 48000)
            check_music({'music': music}, output)
            manifest = dict(rounds={name: dict(sets=sets, totals={d: dict(bytes=100, gpuBytes=200) for d in ('full', 'half')})
                for name, sets in [('peek-poker', []), ('kopitiam-first-shift', ['tabao-rush-floor']), ('empty', [])]})
            attach_music(manifest, music)
            for name, expected in [('peek-poker', 51), ('kopitiam-first-shift', 51), ('empty', 17), ('rabakz', 17)]:
                self.assertEqual(music_bytes(manifest, manifest['rounds'][name]), expected)
                self.assertEqual(manifest['rounds'][name]['totals']['full']['bytes'], expected + (0 if name == 'rabakz' else 100))
            attach_music(manifest, music)
            self.assertEqual(manifest['rounds']['peek-poker']['totals']['full']['bytes'], 151)
            entry = music[TRACKS[0]]['webm']
            self.assertEqual(entry['sha256'], hashlib.sha256(b'x' * 17).hexdigest())
            (output / entry['file']).write_bytes(b'broken')
            with self.assertRaisesRegex(ValueError, 'size/hash'):
                check_music(manifest, output)

    def test_missing_declared_score_fails(self):
        with tempfile.TemporaryDirectory() as temporary:
            with self.assertRaisesRegex(ValueError, 'Declared music score missing'):
                pack_music(Path(temporary), Path(temporary), render=False)

    def test_metadata_is_round_source(self):
        from music import game_music, round_music, MENU
        for game, tracks in game_music().items():
            self.assertEqual(round_music(game, {'sets': []}), list(dict.fromkeys([MENU, *tracks])))

    def test_invalid_timing_rejected(self):
        for field in ('frames', 'rate'):
            for value in (None, 0, -1, 1.5, True, '48000'):
                entry = dict(file='unused', frames=96000, rate=48000)
                entry[field] = value
                with self.subTest(field=field, value=value), self.assertRaisesRegex(ValueError, 'positive integer'):
                    check_music({'music': {'test': {'webm': entry, 'm4a': entry}}}, Path('.'))

    def test_reformatted_meta_or_unparseable_music(self):
        from unittest.mock import patch
        import music
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            meta = root / 'games/test/src/meta.ts'
            meta.parent.mkdir(parents=True)
            with patch.object(music, 'ROOT', root):
                meta.write_text('id: "test", music : ["one", "two",]')
                self.assertEqual(music.game_music(), {'test': ['one', 'two']})
                for declaration in ('"music": TRACKS', 'music: TRACKS', "music: ['one', ...other]", "music: [getTrack()]"):
                    meta.write_text('id: "test", ' + declaration)
                    with self.assertRaisesRegex(ValueError, 'cannot parse GameMeta.music'):
                        music.game_music()
