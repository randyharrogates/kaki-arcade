"""TR-058: twist bake screen boxes retain visibility beneath versus plaques."""
import itertools
import json
from pathlib import Path
import re
import sys
import unittest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT/'tools/blender'))
import arena_props as A
import levels as L


class ArenaPlaqueTests(unittest.TestCase):
    def test_twist_screen_boxes_clear_every_plaque(self):
        # Keep the projection tied to production's camera and plaque constants.
        versus = (ROOT/'games/tabao-rush/host/versus-model.ts').read_text()
        self.assertIn('return 881-8-13-height*DEPTH*TILE/2', versus)
        self.assertIn('piece.y=versusProjectY(Math.floor(tile/view.level.width),view.level.height)', versus)
        panels = (ROOT/'games/tabao-rush/host/panels.ts').read_text()
        plaque_y = int(re.search(r'VERSUS_PLAQUE_Y=(\d+)', panels)[1])
        self.assertIn('raster(TILE,55)', panels)
        for arena in range(1, 4):
            level = json.loads((A.SOURCE/f'tabao-rush/levels/arena-{arena}.json').read_text())
            w, h = level['width'], level['height']
            # versusCameraCentreY: 881 - 8 - 13 - height*DEPTH*TILE/2.
            offset = 881-8-13-h*.866*120/2-L.camera(level)['centreY']

            def project(x, y, z=0):
                px, py = L.project(level, x, y, z)
                return px, py+offset

            props = A.twist_props(level)
            plaques = []
            for prop in props:
                x, y = project(prop['tile'] % w+.5, prop['tile']//w)
                # Piece sprite uses its top-left at the tile's left edge.
                plaques.append((x-60, y+plaque_y, x+60, y+plaque_y+55))
            for prop in props:
                points = []
                for part in A.twist_geometry(prop['kind']):
                    for signs in itertools.product((-1, 1), repeat=3):
                        x, y, z = [a+s*d/2 for a, d, s in zip(part['at'], part['size'], signs)]
                        points.append(project(prop['tile'] % w+.5+x, prop['tile']//w+.5-y, z))
                left, right = min(p[0] for p in points), max(p[0] for p in points)
                top, bottom = min(p[1] for p in points), max(p[1] for p in points)
                area = (right-left)*(bottom-top)
                for plaque in plaques:
                    overlap = max(0, min(right, plaque[2])-max(left, plaque[0]))*max(0, min(bottom, plaque[3])-max(top, plaque[1]))
                    with self.subTest(arena=arena, prop=prop, plaque=plaque):
                        self.assertLessEqual(overlap, area/2)
