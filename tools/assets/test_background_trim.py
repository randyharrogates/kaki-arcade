"""TR-051/PERF-024: real WebP packing with transparent margin and soft shadows."""
import copy
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from PIL import Image
import pipeline as P
from levels import contact_bounds, kitchen_bounds


class BackgroundTrimTests(unittest.TestCase):
    def test_trim_pack(self):
        config = P.load_config(P.ROOT/'assets/src/pipeline.json')
        group = copy.deepcopy(next(g for g in config['sets'] if g.get('type') == 'level-background'))
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            folder = root/group['folder']; folder.mkdir(parents=True)
            level = json.loads((P.ROOT/'assets/src'/group['levelSource']).read_text())
            (root/group['levelSource']).write_text(json.dumps(level))
            image = Image.new('RGBA', (1920, 1080), (20, 30, 40, 7))
            image.paste((220, 210, 190, 255), (361, 241, 1559, 839))
            image.paste((0, 0, 0, 128), (1730, 130, 1800, 190))  # distant blob
            image.putpixel((400, 400), (20, 30, 40, 4))
            bounds = contact_bounds(level)
            cleaned = P.clean_background(image, level)
            self.assertEqual(P.clean_background(cleaned, level).tobytes(), cleaned.tobytes())
            self.assertEqual(cleaned.getpixel((400, 400)), (0, 0, 0, 0))
            for y in range(1080):
                for x in range(1920):
                    if not (bounds[0] <= x < bounds[2] and bounds[1] <= y < bounds[3]):
                        self.assertEqual(cleaned.getpixel((x, y)), (0, 0, 0, 0))
            width, height = bounds[2]-bounds[0], bounds[3]-bounds[1]
            image.save(folder/'background.png')
            for name in ('anchors.json', 'collision.json'):
                (folder/name).write_text('{}')
            cfg = dict(sets=[group], rounds={level['id']:dict(sets=[group['id']],
                stationAnchors=group['folder']+'/anchors.json', collisionMap=group['folder']+'/collision.json')})
            with patch.object(P, 'pack_music', return_value={}):
                manifest = P.pack(cfg, root, root/'dist')
            atlas = manifest['atlases'][0]
            frame = atlas['frames'][group['id']]
            self.assertEqual(frame['trim'], list(bounds[:2]))
            self.assertEqual(frame['sourceSize'], [1920, 1080])
            self.assertEqual(frame['rect'], [0, 0, width, height])
            for detail, divisor in (('full', 1), ('half', 2)):
                page = atlas[detail]
                self.assertEqual(page['gpuBytes'], (width//divisor)*(height//divisor)*4)
                with Image.open(root/'dist'/page['file']) as decoded:
                    self.assertEqual(decoded.size, (width//divisor, height//divisor))
                    self.assertEqual(decoded.getpixel((0, 0))[3], 0)
                    self.assertEqual(decoded.getpixel((600//divisor, 400//divisor))[3], 255)
            crop, offset = P.trim_background(cleaned, bounds)
            rebuilt = Image.new('RGBA', image.size)
            rebuilt.paste(crop, offset)
            self.assertEqual(rebuilt.tobytes(), cleaned.tobytes())

    def test_level_one_anchor_envelope(self):
        level = json.loads((P.ROOT/'assets/src/tabao-rush/levels/kopitiam-first-shift.json').read_text())
        self.assertEqual(kitchen_bounds(level), (300, 128, 1620, 834))
        self.assertEqual(contact_bounds(level), (280, 108, 1640, 854))
        # Strong exterior alpha becomes a short soft contact shadow, interior unchanged.
        image = Image.new('RGBA', (1920, 1080), (90, 80, 70, 255))
        cleaned = P.clean_background(image, level)
        self.assertEqual(cleaned.getpixel((300, 128)), (90, 80, 70, 255))
        self.assertGreater(cleaned.getpixel((299, 200))[3], cleaned.getpixel((290, 200))[3])
        self.assertEqual(cleaned.getpixel((280, 200)), (0, 0, 0, 0))

    def test_empty_rejected_and_opaque_compatible(self):
        with self.assertRaisesRegex(ValueError, 'fully transparent'):
            P.trim_background(Image.new('RGBA', (1920, 1080)))
        crop, trim = P.trim_background(Image.new('RGB', (1920, 1080)))
        self.assertEqual(crop.size, (1920, 1080))
        self.assertEqual(trim, [0, 0])
