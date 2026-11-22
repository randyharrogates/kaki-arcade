"""TR-050/TR-057 independent DESIGN projection and layout checks, no bpy."""
import json
from pathlib import Path
import unittest
import levels as L
import station_geometry as G

SOURCE = Path(__file__).resolve().parents[2]/'assets/src/tabao-rush/levels'


class LevelTests(unittest.TestCase):
    def test_exports_match_design_projection(self):
        self.assertEqual(len(list(SOURCE.glob('*.json'))), 13)  # 12 rounds + the tutorial kitchen (T-10, TR-055)
        for path in SOURCE.glob('*.json'):
            level = json.loads(path.read_text())
            # Exercise every source before rendering; freshness is checked separately.
            anchors = L.exports(level)[0]
            centre = min(540, 881-55-level['height']*.866*120/2)
            for entry in anchors['tiles']+anchors['stations']+anchors['spawns']:
                t = entry['tile']
                expected = [960+(t % level['width']+.5-level['width']/2)*120,
                            centre-(level['height']/2-(t//level['width']+.5))*.866*120]
                for actual, target in zip(entry['screen'], expected):
                    self.assertLess(abs(actual-target), 1)

    def test_collision_and_frame_fit(self):
        for path in SOURCE.glob('*.json'):
            level = json.loads(path.read_text())
            collision = L.exports(level)[1]
            occupied = {a['tile'] for a in level['stations']}
            self.assertEqual(collision['tiles'], [
                'counter' if tile in occupied else kind
                for tile, kind in enumerate(level['collision'])])
            for spawn in level['spawns']:
                self.assertEqual(collision['tiles'][spawn['tile']], 'floor')
            # Conservative geometry bounds include wall corners and tallest bodies.
            for x in (0, level['width']):
                for y in (0, level['height']):
                    for z in (0, 1.3):
                        px, py = L.project(level, x, y, z)
                        self.assertGreaterEqual(px, 55)
                        self.assertLessEqual(px, 1865)
                        self.assertGreaterEqual(py, 55)
                        self.assertLessEqual(py, 826)
            for a in level['stations']:
                if a['kind'] != 'extinguisher':
                    self.assertTrue(G.geometry('ingredient-crate' if a['kind']=='crate' else a['kind']))

    def test_static_bodies_and_surround_clearance(self):
        self.assertFalse(L.baked_body('extinguisher'))
        self.assertFalse(L.baked_body('future-consumable'))
        self.assertIsNone(L.surround_top('crate'))
        for kind in G.FIXTURES:
            self.assertTrue(L.baked_body(kind))
            top = L.surround_top(kind)
            if top is not None:
                self.assertGreater(L.body_top(kind), top)

    def test_golden_front_split(self):
        band = L.golden_band_height()
        self.assertAlmostEqual((L.COUNTER_HEIGHT-band)/band, L.PHI)

    def test_empty_bake_preserves_fixture_structure(self):
        for kind in G.FIXTURES:
            original = G.geometry(kind)
            empty = L.bake_geometry(kind)
            if kind in ('plating', 'dish-rack', 'return-counter'):
                plates = [p for p in original if p['shape'] == 'ball']
                self.assertEqual(len(plates), 3 if kind == 'dish-rack' else 1)
                self.assertEqual(empty, [p for p in original if p not in plates])
            else:
                self.assertEqual(empty, original)

    def test_test_kitchen_plating_extra(self):
        level = json.loads((SOURCE/'zi-char-test-kitchen.json').read_text())
        anchor = next(a for a in L.exports(level)[0]['stations'] if a['tile'] == 45)
        self.assertEqual((anchor['id'], anchor['kind']), ('plating-extra', 'plating'))

    def test_venue_floor_tones(self):
        self.assertEqual(len(set(L.VENUE_FLOORS.values())), 4)
        self.assertEqual(L.VENUE_FLOORS['hawker centre'], '#E2E6DF')
        self.assertEqual(L.VENUE_FLOORS['pasar malam'], '#E9DFD5')

