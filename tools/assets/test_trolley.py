"""TR-050/TR-051 synthetic manifest plumbing, not rendered acceptance."""
import ast
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from PIL import Image
import pipeline as P
from levels import baked_body
import station_geometry as G


class TrolleyTests(unittest.TestCase):
    def test_existing_job_digests_unchanged_by_trolley(self):
        source = P.ROOT/'assets/src'
        glob = Path.glob
        def without_trolley(path, pattern):
            return (entry for entry in glob(path, pattern)
                    if entry.name != 'pipeline.trolley.json')
        with patch.object(Path, 'glob', without_trolley):
            baseline = P.load_config(source/'pipeline.json')
        config = P.load_config(source/'pipeline.json')
        original = {job['id']: P.render_job(job, source)[3]
                    for job in baseline['renders']}
        added = {job['id']: P.render_job(job, source)[3]
                 for job in config['renders']}
        self.assertEqual(set(added) - set(original), {'trolley'})
        levels = [job for job in baseline['renders'] if job['script'] in ('levels.py', 'arena_props.py', 'timber_first_shift.py')]
        self.assertEqual(len(levels), 17)  # includes the tutorial kitchen (T-10)
        for ident, digest in original.items():
            self.assertEqual(added[ident], digest, ident)

    def test_manifest_and_jobs(self):
        config = P.load_config(P.ROOT/'assets/src/pipeline.json')
        group = next(g for g in config['sets'] if g['id'] == 'tabao-rush-trolley')
        job = next(j for j in config['renders'] if j['id'] == 'trolley')
        self.assertEqual(job['script'], 'trolley.py')
        self.assertEqual(job['timeoutSeconds'], 120)
        self.assertFalse(baked_body('trolley'))
        for level in ('hawker-satay-supper', 'pasar-rojak-night', 'zi-char-full-house'):
            spec = config['rounds'][level]
            self.assertIn(group['id'], spec['sets'])
        with tempfile.TemporaryDirectory() as temp, patch.object(P, 'pack_music', return_value={}):
            source = Path(temp)/'src'; out = Path(temp)/'out'
            folder = source/'tabao-rush/stations/trolley'; folder.mkdir(parents=True)
            Image.new('RGBA', (192, 192), (100, 90, 80, 255)).save(folder/'trolley.png')
            # Exercise the renderer's real pure metadata function without importing bpy.
            tree = ast.parse((P.ROOT/'tools/blender/trolley.py').read_text())
            function = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == 'specification')
            namespace = dict(G=G, FOLDER='tabao-rush/stations/trolley')
            exec(compile(ast.Module(body=[function], type_ignores=[]), '<specification>', 'exec'), namespace)
            (folder/'frames.json').write_text(json.dumps([namespace['specification']()]))
            manifest = P.pack(dict(sets=[group], rounds={'test':[group['id']]}), source, out)
            atlas = manifest['atlases'][0]
            frame = atlas['frames']['station-trolley']
            self.assertEqual(frame['sourceSize'], [192, 192])
            self.assertEqual(frame['anchor'], [96, 128])
            self.assertFalse(frame['metadata']['staticBody'])
            self.assertEqual(atlas['half']['width']*2, atlas['full']['width'])
            self.assertLessEqual(atlas['full']['gpuBytes'], 196*196*4)
