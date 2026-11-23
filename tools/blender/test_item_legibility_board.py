"""TR-041/TR-042: option jobs retain the production renderer's gates."""
import copy
import json
import math
import tempfile
from unittest.mock import patch
from types import SimpleNamespace
import sys
import unittest
from pathlib import Path
from PIL import Image
sys.path.insert(0,str(Path(__file__).resolve().parent))
import item_legibility_board as board


class ItemLegibilityBoardTests(unittest.TestCase):
    def test_jobs_are_isolated_and_reuse_the_renderer_and_limits(self):
        config=board.pipeline.render_config(board.SOURCE/'pipeline.json')
        saved=copy.deepcopy(config)
        jobs=board.jobs(config)
        self.assertEqual(config,saved)
        self.assertEqual(jobs, [next(j for j in config['renders'] if j['id'] == 'items')])

    def test_only_option_a_is_available(self):
        for look in ('b', 'c'):
            with patch.object(sys, 'argv', ['board', '--option', look]):
                with self.assertRaises(SystemExit):
                    board.main()

    def test_changed_portion_geometry_against_recorded_interiors(self):
        # Source smoke audit, not a substitute for fresh Blender alpha footprints.
        # All other portions/overrides retain their published raster footprints.
        sys.path.insert(0, str(board.ROOT/'tools/assets'))
        import items
        import item_projection
        config = json.loads((board.SOURCE/'pipeline.json').read_text())
        group = next(g for g in config['sets'] if g['id'] == 'tabao-rush-items')
        records = dict(group['containmentFootprints'])
        for food, state in (('rice', 'cooked'), ('chicken', 'chopped'), ('satay', 'cooked')):
            polygons = [[(.5+120*x/89, .5-120*y/89) for x,y in polygon]
                        for polygon in item_projection.polygons(items,food,state,math.pi/3)]
            mask = set().union(*(item_projection.polygon_samples(p,89) for p in polygons))
            records[f'portion-{food}-{state}'] = items.footprint([
                (255,255,255,255) if i in mask else (0,0,0,0) for i in range(89*89)])
        frames = {f['id']: f for f in group['frames']}
        self.assertEqual(items.check_containment(frames, records), 45)

    def test_subset_jobs_include_dependencies_and_cannot_stamp_the_full_set(self):
        import items
        base = board.jobs(board.pipeline.render_config(board.SOURCE/'pipeline.json'))[0]
        subset = board.subset_job(base, 'a', 'chicken-rice,satay')
        expected = {spec[0] for spec in items.selected_specifications('chicken-rice,satay')}
        self.assertEqual({Path(path).stem for path in subset['outputs'] if path.endswith('.png')}, expected)
        self.assertIn('portion-rice-cooked', expected)
        self.assertIn('portion-cucumber-chopped', expected)
        self.assertIn('container-plate-clean', expected)
        self.assertNotIn('dish-rojak-plated', expected)
        self.assertNotIn('portion-noodles-cooked', expected)
        self.assertLess(len(subset['outputs']), len(base['outputs']))
        full_stamp = board.pipeline.render_job(base, board.SOURCE)[2]
        subset_stamp = board.pipeline.render_job(subset, board.SOURCE)[2]
        self.assertNotEqual(full_stamp.parent, subset_stamp.parent)
        self.assertEqual(subset['args'][-2:], ['--only', 'chicken-rice,satay'])
        with self.assertRaisesRegex(ValueError, 'Unknown items'):
            items.selected_specifications('chicken-riec')

    def test_every_recipe_subset_contains_all_composition_and_served_dependencies(self):
        import items
        frames = items.validation_frames()
        for dish in items.DISHES:
            selected = {spec[0] for spec in items.selected_specifications(dish)}
            frame = frames['dish-'+dish+'-plated']
            container = frames['container-'+items.DISH_PARTS[dish][0]+'-clean']
            layers = list(frame['composition'])
            for variants in frame.get('servedComposition', {}).get('variants', {}).values():
                layers.extend(variants)
            for layer in layers:
                self.assertIn(layer['frame'], selected, dish)
            # Every override triggered by a selected food has its constituent PNGs.
            for food, variants in container.get('contentCompositions', {}).items():
                if any(name.startswith('portion-'+food+'-') for name in selected):
                    for layer in variants:
                        self.assertIn(layer['frame'], selected, dish)

    def test_selected_drinks_keep_every_generic_container_override(self):
        import items
        frames = items.validation_frames()
        for name in (*items.DISHES, *items.INGREDIENTS):
            selected = {spec[0] for spec in items.selected_specifications(name)}
            for container in frames.values():
                for food, layers in container.get('contentCompositions', {}).items():
                    if any(frame.startswith('portion-'+food+'-') for frame in selected):
                        for layer in layers:
                            self.assertIn(layer['frame'], selected, name)

    def test_subset_board_skips_full_metadata_cooks_and_costs(self):
        with patch.object(sys, 'argv', ['board', '--render', '--option', 'a', '--only', 'chicken-rice,satay']), \
                patch.object(board.pipeline, 'render') as render, \
                patch.object(board.pipeline, 'refresh_item_metadata') as refresh, \
                patch.object(board.pipeline, 'write_json') as write, \
                patch.object(board.pipeline, 'stale_reason', return_value=None), \
                patch.object(board, 'contact') as contact, patch.object(board, 'cook_sheet') as cooks:
            board.main()
        self.assertIn('--only', render.call_args.args[0]['renders'][0]['args'])
        refresh.assert_not_called()
        write.assert_not_called()
        cooks.assert_not_called()
        self.assertEqual(contact.call_args.args[2], 'SUBSET-chicken-rice,satay')

    def test_aggregate_keeps_running_and_fails_at_end(self):
        import items
        report = items.Failures()
        visited = []
        for name in ('containment', 'composition', 'silhouette', 'size'):
            def check(name=name):
                visited.append(name)
                raise RuntimeError(name+' fault')
            report.run(name, check)
        self.assertEqual(visited, ['containment', 'composition', 'silhouette', 'size'])
        with self.assertRaises(RuntimeError) as error:
            report.finish()
        for name in visited:
            self.assertIn(name+' fault', str(error.exception))

    def test_all_dishes_and_all_portion_probes_are_reported(self):
        import items
        blank = [(0, 0, 0, 0)]*89**2
        base = [(244, 235, 221, 255)]*89**2
        with self.assertRaises(RuntimeError) as error:
            items.check_portion_visibility(base, base, [(blank, [44.5, 44.5])]*3, 'probe')
        for i in range(3):
            self.assertIn(f'portion {i} visible share', str(error.exception))
            self.assertIn(f'dropping portion {i}', str(error.exception))
        self.assertEqual(str(error.exception).count('shifting 10 px'), 12)
        with patch.object(items, 'check_colour_composition', side_effect=RuntimeError('broken')) as check:
            with self.assertRaises(RuntimeError) as error:
                items.check_colour_compositions(Path('/unused'))
        self.assertEqual(check.call_count, len(items.DISHES))
        for dish in items.DISHES:
            self.assertIn(dish, str(error.exception))

    def test_check_run_visits_all_items_despite_independent_guard_failures(self):
        import items
        fake_bpy = SimpleNamespace(ops=SimpleNamespace(wm=SimpleNamespace(read_factory_settings=lambda **_: None)))
        specs = items.specifications()
        with patch.dict(sys.modules, {'bpy': fake_bpy, 'kalib': SimpleNamespace(),
                                      'mathutils': SimpleNamespace(Vector=tuple)}), \
                patch.object(sys, 'argv', ['blender', '--', '--check-only']), \
                patch.object(items, 'build'), patch.object(items, 'model_root'), \
                patch.object(items, 'portion'), patch.object(items, 'model', object(), create=True), \
                patch.object(items, 'camera'), \
                patch.object(items, 'geometry_check', side_effect=RuntimeError('geometry fault')) as geometry, \
                patch.object(items, 'projected_mask', return_value={100, 101}), \
                patch.object(items, 'check_icon_size', side_effect=RuntimeError('size fault')) as size, \
                patch.object(items, 'check_icon_mask', side_effect=RuntimeError('silhouette fault')) as silhouette, \
                patch.object(items, 'check_compositions', side_effect=RuntimeError('composition fault')) as composition:
            with self.assertRaises(RuntimeError) as error:
                items.main()
        self.assertEqual(geometry.call_count, len(specs))
        self.assertEqual(size.call_count, len(items.DISHES))
        self.assertEqual(silhouette.call_count, len(items.DISHES))
        composition.assert_called_once()
        for fault in ('geometry fault', 'size fault', 'silhouette fault', 'composition fault'):
            self.assertIn(fault, str(error.exception))

    def test_failed_checks_never_publish_partial_output(self):
        import items
        with tempfile.TemporaryDirectory() as temporary:
            destination = Path(temporary)/'items'
            destination.mkdir()
            published = destination/'item-rice-cooked.png'
            published.write_bytes(b'previous render')
            with self.assertRaisesRegex(RuntimeError, 'composition fault'):
                with items.staged_output(destination) as staged:
                    (staged/published.name).write_bytes(b'partial render')
                    failures = items.Failures()
                    failures.run('composition', lambda: (_ for _ in ()).throw(RuntimeError('composition fault')))
                    failures.finish()
            self.assertEqual(published.read_bytes(), b'previous render')

    def test_failed_a_render_does_not_publish_regression_sheets(self):
        def render(config, source):
            if config['renders'][0]['id'] == 'items':
                raise RuntimeError('A guard fault')
        with patch.object(sys, 'argv', ['board', '--render']), \
                patch.object(board.pipeline, 'render', side_effect=render) as rendered, \
                patch.object(board.pipeline, 'refresh_item_metadata') as refresh, \
                patch.object(board.pipeline, 'stale_reason', return_value=None), \
                patch.object(board, 'contact') as contact, patch.object(board, 'cook_sheet'), \
                patch.object(Path, 'write_text'):
            with self.assertRaisesRegex(RuntimeError, 'A guard fault'):
                board.main()
        self.assertEqual([call.args[0]['renders'][0]['id'] for call in rendered.call_args_list],
                         ['items'])
        self.assertEqual(contact.call_count, 0)
        refresh.assert_not_called()

    def test_empty_icon_diagnostics_do_not_interrupt_failure_reporting(self):
        import items
        report = items.Failures()
        report.run('empty size', items.check_icon_size, 'empty', set())
        report.run('empty silhouette', items.check_icon_mask, 'empty', set(), {})
        self.assertEqual(items.closest_pair({'left': set(), 'right': set()}), (0, None, None))
        with self.assertRaises(RuntimeError) as error:
            report.finish()
        self.assertIn('empty size', str(error.exception))
        self.assertIn('empty silhouette', str(error.exception))

    def test_native_item_fit_and_transparent_padding(self):
        image=Image.new('RGBA',(89,89))
        for x in range(13,68):
            for y in range(21,55):
                image.putpixel((x,y),(255,255,255,255))
        result=board.fit(image,89,55)
        self.assertEqual(result.size,(89,55))


if __name__=='__main__':
    unittest.main()
