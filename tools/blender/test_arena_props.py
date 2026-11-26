"""TR-052/TR-057/TR-058: arena geometry and isolated render dependencies."""
import json
from pathlib import Path
import unittest
import arena_props as A
import levels as L
import station_geometry as G

SOURCE = Path(__file__).resolve().parents[2]/'assets/src/tabao-rush/levels'


class ArenaPropsTests(unittest.TestCase):
    def test_twist_props_are_distinct_contained_and_bake_only(self):
        signatures = set()
        for kind in ('shared-pantry', 'gold-order', 'trade-across', 'sabo'):
            self.assertNotIn(kind, G.FIXTURES)
            parts = A.twist_geometry(kind)
            signatures.add(repr(parts))
            for part in parts:
                self.assertEqual(part['shape'], 'box')
                self.assertIn(part['colour'], G.PALETTE)
                for axis in (0, 1):
                    self.assertLessEqual(abs(part['at'][axis])+part['size'][axis]/2, .5)
                self.assertGreaterEqual(part['at'][2]-part['size'][2]/2, .675)
                self.assertLessEqual(part['at'][2]+part['size'][2]/2, 1.2)
        self.assertEqual(len(signatures), 4)
        with self.assertRaises(ValueError):
            A.twist_geometry('invented')

    def test_arena_props_trim_and_budgets(self):
        for i, venue in ((1, 'hawker centre'), (2, 'pasar malam'), (3, 'zi char')):
            level = json.loads((SOURCE/f'arena-{i}.json').read_text())
            self.assertEqual((level['width'], level['height'], level['venue']), (15, 6, venue))
            props = A.twist_props(level)
            self.assertEqual([(p['kind'], p['tile']) for p in props],
                             [(t['kind'], tile) for t in level['twists'] for tile in t['tiles']])
            for prop in props:
                self.assertEqual(level['collision'][prop['tile']], 'counter')
                self.assertNotIn(prop['tile'], [a['tile'] for a in level['stations']])
                self.assertTrue(A.twist_geometry(prop['kind']))
            for anchor in level['stations']:
                self.assertEqual(A.trim_colour(level, anchor['tile'], 'neutral'),
                                 level['teamColours'][anchor['kitchen']])
            self.assertEqual(A.trim_colour(level, 7, 'neutral'), 'neutral')
            self.assertEqual(L.contact_bounds(level), (40, 108, 1880, 854))
            self.assertEqual((1880-40)*(854-108)*4, 5490560)
        coop = json.loads((SOURCE/'kopitiam-first-shift.json').read_text())
        self.assertEqual(A.twist_props(coop), [])
        self.assertEqual(A.trim_colour(coop, 1, L.VENUE_JADE), L.VENUE_JADE)

    def test_only_arena_jobs_use_arena_entry_point(self):
        config = json.loads((SOURCE.parents[1]/'pipeline.levels.json').read_text())
        arenas = []
        for job in config['renders']:
            if job['id'].startswith('level-arena-'):
                arenas.append(job['id'])
                self.assertEqual(job['script'], 'arena_props.py')
                for name in ('levels.py', 'station_geometry.py', 'kalib.py'):
                    self.assertIn('tools/blender/'+name, job['extraInputs'])
            elif job['id'] == 'level-kopitiam-first-shift-terrazzo':
                self.assertEqual(job['script'], 'timber_first_shift.py')
                self.assertIn('design-gate/wok-kaki-kitchen-preview/B-kitchen.blend', job['extraInputs'])
                self.assertNotIn('tools/blender/arena_props.py', job['extraInputs'])
            else:
                self.assertEqual(job['script'], 'levels.py')
                self.assertNotIn('tools/blender/arena_props.py', job['extraInputs'])
        self.assertEqual(len(arenas), 3)
