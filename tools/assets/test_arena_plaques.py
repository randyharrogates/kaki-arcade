"""TR-058: twist bake screen boxes retain visibility beneath versus plaques."""
import itertools
import math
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
        # T-36 moved the plaque constants into plaque-layout.ts; panels re-exports them.
        layout = (ROOT/'games/tabao-rush/host/plaque-layout.ts').read_text()
        plaque_y = int(re.search(r'export const VERSUS_PLAQUE_Y=(\d+)', layout)[1])
        # D-489/D-491 retain at least the former 120 x 55 raster, then grow it
        # for full-height wrapped ink. Check the allocation and resize path,
        # rather than pinning the removed literal allocation.
        self.assertIn('const STATION_WIDTH=TILE;', panels)
        self.assertIn('raster(STATION_WIDTH,Math.ceil(TILE*DEPTH))', panels)
        self.assertIn('sizePlaqueRaster(r,candidate,tile,label,true', panels)
        self.assertIn('const right=Math.max(TILE,', panels)
        self.assertIn('const bottom=Math.max(TILE*DEPTH,', panels)
        self.assertIn('r.canvas.width=Math.ceil(right-left);r.canvas.height=Math.ceil(bottom-top);', panels)
        self.assertIn('r.texture.source.resize(r.canvas.width,r.canvas.height);', panels)
        model = (ROOT/'games/tabao-rush/host/model.ts').read_text()
        tile = int(re.search(r'export const TILE\s*=\s*(\d+)', model)[1])
        depth = float(re.search(r'export const DEPTH\s*=\s*(0?\.\d+)', model)[1])
        self.assertGreaterEqual(tile, 120)
        self.assertGreaterEqual(math.ceil(tile*depth), 55)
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
                # Union of every plaque over the prop's box, swept per whole pixel (review 2).
                covered = total = 0
                for py in range(math.floor(top), math.ceil(bottom)):
                    for px in range(math.floor(left), math.ceil(right)):
                        total += 1
                        covered += any(p[0] <= px+.5 < p[2] and p[1] <= py+.5 < p[3] for p in plaques)
                with self.subTest(arena=arena, prop=prop):
                    self.assertLessEqual(covered, total/2)
