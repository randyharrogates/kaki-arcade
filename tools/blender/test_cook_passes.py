"""TR-034: production pass isolation and inspectable validation failures, no Blender."""
import ast
from contextlib import contextmanager
from pathlib import Path
import shutil
import sys
import tempfile
from types import SimpleNamespace
import unittest

from cook_gait import poses as C
import carry_board as board


def production_helpers():
    tree = ast.parse(Path(__file__).with_name('cook.py').read_text())
    nodes = [n for n in tree.body if isinstance(n, ast.FunctionDef)
             and n.name in ('body_surfaces', 'retained_stage', 'hand_surfaces')]
    namespace = dict(contextmanager=contextmanager, Path=Path, shutil=shutil,
                     sys=sys, tempfile=tempfile)
    exec(compile(ast.Module(body=nodes, type_ignores=[]), 'cook.py', 'exec'), namespace)
    return namespace


class CookPassTests(unittest.TestCase):
    def test_arms_have_no_invisible_head_occluder_and_reference_restores(self):
        helpers = production_helpers()
        for option, grip in board.CARRY_OPTIONS.items():
            for facing in C.DIRECTIONS:
                for frame in range(8):
                    heads = [SimpleNamespace(hide_render=False, visible_camera=True),
                             SimpleNamespace(hide_render=True, visible_camera=True)]
                    # Unlike camera-ray hiding, hide_render excludes the head
                    # from shadow, diffuse and subsurface rays onto either arm.
                    for failure in (False, True):
                        try:
                            with helpers['body_surfaces'](heads):
                                self.assertTrue(all(h.hide_render for h in heads))
                                for side in ('l', 'r'):
                                    self.assertTrue(all(s > 0 for s in grip['arm_'+side][2]),
                                                    (option, facing, frame))
                                if failure:
                                    raise RuntimeError('validation failure')
                        except RuntimeError:
                            pass
                        self.assertEqual([h.hide_render for h in heads], [False, True])
                        self.assertTrue(all(h.visible_camera for h in heads))
        source = Path(__file__).with_name('cook.py').read_text()
        self.assertIn('with body_surfaces(head):\n                        pre_shadow_alpha = render_frame(path)', source)
        self.assertNotIn('obj.visible_camera = False', source)

    def test_hand_pass_restores_pre_hidden_meshes_and_floor_even_on_failure(self):
        helpers = production_helpers()
        meshes = [SimpleNamespace(name="hand", hide_render=True), SimpleNamespace(name="body", hide_render=False)]
        floor = SimpleNamespace(hide_render=False)
        helpers['HAND_MESHES'] = [meshes[0]]
        for failure in (False, True):
            try:
                with helpers['hand_surfaces'](meshes, floor):
                    self.assertEqual([m.hide_render for m in meshes], [False, True])
                    self.assertTrue(floor.hide_render)
                    if failure:
                        raise RuntimeError('render failed')
            except RuntimeError:
                pass
            self.assertEqual([m.hide_render for m in meshes], [True, False])
            self.assertFalse(floor.hide_render)

    def test_retention_failure_preserves_original_guard_exception(self):
        from unittest.mock import patch
        helper = production_helpers()['retained_stage']
        with tempfile.TemporaryDirectory() as root:
            original = RuntimeError('original guard')
            with patch.object(shutil, 'copytree', side_effect=OSError('disk full')):
                with self.assertRaises(RuntimeError) as caught:
                    with helper(Path(root)/'carry-walk'):
                        raise original
            self.assertIs(caught.exception, original)

    def test_failed_frames_survive_cleanup_without_publishing(self):
        helper = production_helpers()['retained_stage']
        with tempfile.TemporaryDirectory() as root:
            out = Path(root)/'carry-walk'
            out.mkdir()
            (out/'frames.json').write_text('previous validated output')
            failed = out.with_name('.failed-carry-walk')
            for attempt in range(2):
                with self.assertRaisesRegex(RuntimeError, 'guard unchanged'):
                    with helper(out) as stage:
                        (stage/'publish').mkdir()
                        (stage/'publish'/'body.png').write_bytes(b'body'+bytes([attempt]))
                        (stage/'heads').mkdir()
                        (stage/'heads'/'cap.png').write_bytes(b'head')
                        (stage/'reference.png').write_bytes(b'reference')
                        raise RuntimeError('guard unchanged')
                self.assertFalse(stage.exists())
                self.assertEqual((failed/'publish'/'body.png').read_bytes(), b'body'+bytes([attempt]))
                self.assertEqual((failed/'reference.png').read_bytes(), b'reference')
                self.assertEqual((failed/'heads'/'cap.png').read_bytes(), b'head')
                self.assertEqual((out/'frames.json').read_text(), 'previous validated output')
            with helper(out) as stage:
                (stage/'success').write_text('ok')
            self.assertFalse(stage.exists())


if __name__ == '__main__':
    unittest.main()
