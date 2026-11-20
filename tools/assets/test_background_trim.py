"""TR-051/PERF-024: real WebP packing with transparent margin and soft shadows."""
import copy
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from PIL import Image
import pipeline as P


class BackgroundTrimTests(unittest.TestCase):
    def test_trim_pack(self):
        config = P.load_config(P.ROOT/'assets/src/pipeline.json')
        group = copy.deepcopy(next(g for g in config['sets'] if g.get('type') == 'level-background'))
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            folder = root/group['folder']; folder.mkdir(parents=True)
            level = json.loads((P.ROOT/'assets/src'/group['levelSource']).read_text())
            (root/group['levelSource']).write_text(json.dumps(level))
            image = Image.new('RGBA', (1920, 1080))
            image.paste((220, 210, 190, 255), (361, 241, 1559, 839))
            image.putpixel((359, 841), (0, 0, 0, 1))  # faint contact shadow must survive trim
            image.save(folder/'background.png')
            for name in ('anchors.json', 'collision.json'):
                (folder/name).write_text('{}')
            cfg = dict(sets=[group], rounds={level['id']:dict(sets=[group['id']],
                stationAnchors=group['folder']+'/anchors.json', collisionMap=group['folder']+'/collision.json')})
            with patch.object(P, 'pack_music', return_value={}):
                manifest = P.pack(cfg, root, root/'dist')
            atlas = manifest['atlases'][0]
            frame = atlas['frames'][group['id']]
            self.assertEqual(frame['trim'], [358, 240])
            self.assertEqual(frame['sourceSize'], [1920, 1080])
            self.assertEqual(frame['rect'], [0, 0, 1202, 602])
            for detail, divisor in (('full', 1), ('half', 2)):
                page = atlas[detail]
                self.assertEqual(page['gpuBytes'], (1202//divisor)*(602//divisor)*4)
                with Image.open(root/'dist'/page['file']) as decoded:
                    self.assertEqual(decoded.size, (1202//divisor, 602//divisor))
                    self.assertEqual(decoded.getpixel((0, 0))[3], 0)
                    self.assertEqual(decoded.getpixel((100, 100))[3], 255)
            crop, offset = P.trim_background(image)
            rebuilt = Image.new('RGBA', image.size)
            rebuilt.paste(crop, offset)
            self.assertEqual(rebuilt.tobytes(), image.tobytes())

    def test_empty_rejected_and_opaque_compatible(self):
        with self.assertRaisesRegex(ValueError, 'fully transparent'):
            P.trim_background(Image.new('RGBA', (1920, 1080)))
        crop, trim = P.trim_background(Image.new('RGB', (1920, 1080)))
        self.assertEqual(crop.size, (1920, 1080))
        self.assertEqual(trim, [0, 0])
