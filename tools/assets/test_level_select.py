"""TR-054/PERF-023/024: the normal post-pack hook publishes both preview details."""
import copy
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from PIL import Image
import pipeline as P
import music as M


class LevelSelectTests(unittest.TestCase):
    def test_normal_pack_attachment(self):
        config = P.load_config(P.ROOT / 'assets/src/pipeline.json')
        groups = [g for g in config['sets'] if g.get('type') == 'level-background'
                  and 'test-kitchen' not in g['id']]
        self.assertEqual(len(groups), 12)  # Eight co-op levels, three non-selectable arenas and the tutorial kitchen (T-10).
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            Image.new('RGB', (640, 360), '#abcdef').save(output / 'bake.png')
            manifest = dict(atlases=[], sets={}, rounds={}, levelBackgrounds={})
            for group in groups:
                ident = P.read_json(P.ROOT / 'assets/src' / group['levelSource'])['id']
                atlas = dict(id=group['id'], set=group['id'], full=dict(file='bake.png'))
                manifest['atlases'].append(atlas)
                manifest['sets'][group['id']] = dict(atlases=[atlas['id']])
                manifest['levelBackgrounds'][ident] = dict(set=group['id'])
                manifest['rounds'][ident] = dict(sets=[], atlases=[], files=[], totals={
                    d: dict(bytes=0, gpuBytes=0) for d in ('full', 'half')})
            # Non-preview atlases need valid accounting, but no re-encoding.
            for atlas in manifest['atlases']:
                atlas.update(full=dict(file='bake.png', bytes=1, gpuBytes=0),
                             half=dict(file='bake.png', bytes=1, gpuBytes=0))
            music = M.PackedMusic(output)
            music[M.MENU] = dict(webm=dict(bytes=1), m4a=dict(bytes=1))
            with patch.object(M, 'round_music', return_value=[M.MENU]):
                M.attach_music(manifest, music)
            previews = [a for a in manifest['atlases'] if a['set'] == 'tabao-rush-level-previews']
            self.assertEqual(len(previews), 8)
            for atlas in previews:
                for detail, size in [('full', (416, 234)), ('half', (208, 117))]:
                    entry = atlas[detail]
                    with Image.open(output / entry['file']) as image:
                        self.assertEqual(image.size, size)
                    self.assertEqual(entry['gpuBytes'], size[0] * size[1] * 4)
                self.assertIn(atlas['id'], manifest['rounds']['tabao-rush-level-select']['atlases'])
            for ident in manifest['levelBackgrounds']:
                self.assertNotIn('tabao-rush-level-previews', manifest['rounds'][ident]['sets'])
            self.assertEqual(manifest['rounds']['tabao-rush-level-select']['totals']['full']['gpuBytes'], 8*416*234*4)
            before = copy.deepcopy(manifest)
            from level_select import attach_level_select
            attach_level_select(manifest, output)
            self.assertEqual(manifest, before)

    def test_incomplete_catalogue_fails(self):
        from level_select import attach_level_select
        with self.assertRaisesRegex(ValueError, 'Incomplete level catalogue'):
            attach_level_select(dict(levelBackgrounds={'kopitiam-first-shift': {}}), Path('/tmp'))


if __name__ == '__main__':
    unittest.main()
