"""D-455 / TR-034: carry options, sockets and separate gated render jobs."""
import unittest
import math
import carry_board as board
from cook_gait import poses as C


class CarryTests(unittest.TestCase):
    def test_independent_resumable_options(self):
        a,b=board.job('a'),board.job('b')
        self.assertNotEqual(a['id'],b['id'])
        self.assertFalse(set(a['outputs']) & set(b['outputs']))
        self.assertEqual(len([p for p in a['outputs'] if p.endswith('-hands.png')]),64)
        self.assertEqual(b['args'][-2:],['--carry-option','b'])
        self.assertEqual(a['script'],'cook_walk.py')

    def test_blender_entry_does_not_import_host_compositor(self):
        import builtins
        import runpy
        import sys
        from unittest.mock import patch
        original = builtins.__import__
        def without_compositor(name, *args, **kwargs):
            if name in ('item_legibility_board', 'PIL'):
                raise AssertionError('Blender must not require host Pillow')
            return original(name, *args, **kwargs)
        with patch.object(sys, 'argv', ['carry_board.py', '--carry-option', 'b']), patch.object(builtins, '__import__', side_effect=without_compositor):
            namespace = runpy.run_path(board.__file__, run_name='blender_entry_test')
        self.assertIn('b', namespace['CARRY_OPTIONS'])

    def test_blender_entry_without_script_directory_on_sys_path(self):
        import runpy
        import sys
        from pathlib import Path
        from unittest.mock import patch
        folder = Path(board.__file__).resolve().parent
        paths = [p for p in sys.path if Path(p or '.').resolve() != folder]
        modules = {k: v for k, v in sys.modules.items()
                   if k not in ('cook_gait', 'cook_poses')}
        with patch.object(sys, 'path', paths), patch.dict(sys.modules, modules, clear=True), \
                patch.object(sys, 'argv', ['carry_board.py', '--carry-option', 'b']):
            namespace = runpy.run_path(board.__file__, run_name='blender_import_test')
        self.assertIn('b', namespace['CARRY_OPTIONS'])

    def test_option_b_is_excluded_from_production_render_hashes(self):
        from pathlib import Path
        pipeline = board.B.pipeline
        candidate = Path(board.__file__).resolve()
        def edited(path):
            return path.read_bytes() + (b'\n# board-only B edit\n' if path == candidate else b'')
        for job in pipeline.render_config(board.B.SOURCE/'pipeline.json')['renders']:
            self.assertEqual(pipeline.render_job(job, board.B.SOURCE)[3],
                             pipeline.render_job(job, board.B.SOURCE, read_bytes=edited)[3], job['id'])
        self.assertNotEqual(pipeline.render_job(board.job('b'), board.B.SOURCE)[3],
                            pipeline.render_job(board.job('b'), board.B.SOURCE, read_bytes=edited)[3])

    def test_arm_balls_keep_round_bounds_in_every_carry_pose(self):
        # Execute the real Blender pose updater with minimal stand-ins. Without
        # compensation the shoulder's .0945 radius becomes .2835 in A and
        # .2646 in B, outside the head cover. Check all arm-ball roles, not just
        # the wrist: kalib.limb also creates a second ball at the shoulder.
        import ast
        import types
        from pathlib import Path
        tree = ast.parse(Path(__file__).with_name('cook.py').read_text())
        pose = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == 'pose')
        class Ball:
            def __init__(self, side):
                self.parent_bone = 'arm_'+side
                self.scale = types.SimpleNamespace(z=1.)
        balls = {Ball(side): types.SimpleNamespace(z=radius)
                 for side in ('l','r') for radius in (.0945,.07,.0644,.09)}
        graph = types.SimpleNamespace(update=lambda: None)
        context = types.SimpleNamespace(
            scene=types.SimpleNamespace(frame_set=lambda f: None),
            view_layer=graph, evaluated_depsgraph_get=lambda: graph)
        ns = dict(ROUND_ARM_SCALES=balls, math=math,
                  bpy=types.SimpleNamespace(context=context))
        exec(compile(ast.Module(body=[pose],type_ignores=[]),'pose','exec'),ns)
        action = types.SimpleNamespace(slots=[None])
        for option, grip in board.CARRY_OPTIONS.items():
            bones = {name: types.SimpleNamespace(scale=types.SimpleNamespace(y=channels[2][1]))
                     for name, channels in grip.items()}
            rig = types.SimpleNamespace(pose=types.SimpleNamespace(bones=bones),
                animation_data=types.SimpleNamespace(),rotation_euler=types.SimpleNamespace())
            for facing in range(8):
                for frame in range(8):
                    ns['pose'](rig,{'carry-walk':action},'carry-walk',frame,facing)
                    for ball, rest in balls.items():
                        # Parent Y stretches object-local Z (vertical rest
                        # bones). Product is the actual ellipsoid semiaxis.
                        radius = ball.scale.z*bones[ball.parent_bone].scale.y
                        self.assertAlmostEqual(radius,rest.z)
                        # A sphere has the same projected support in every
                        # facing and after any spine/arm rigid rotation.
                        self.assertLessEqual(radius,.0945)
                        self.assertGreater(rest.z*bones[ball.parent_bone].scale.y,
                                           radius, (option,facing,frame))
        # Pin capture/registration too: an unregistered shoulder would make
        # the mock updater pass while leaving the actual model stretched.
        source = Path(__file__).with_name('cook.py').read_text()
        self.assertIn('K.ball = capture_ball', source)
        self.assertIn("if bone.startswith('arm_') and obj in spheres:", source)
        self.assertIn('ROUND_ARM_SCALES[obj] = obj.scale.copy()', source)

    def test_each_option_fixed_grip_and_unchanged_legs(self):
        original=C.CARRY
        try:
            for option,grip in board.CARRY_OPTIONS.items():
                C.CARRY=grip
                for frame in range(8):
                    pose=C.sample('carry-walk',frame)
                    for side in ('l','r'):
                        self.assertEqual(pose['arm_'+side],grip['arm_'+side])
                        self.assertEqual(pose['leg_'+side],C.sample('walk',frame)['leg_'+side])
                    hands=C.hand_positions('carry-walk',frame)
                    if option == 'a':
                        self.assertGreater(hands['hands'][2],1.48)
                    else:
                        self.assertLess(hands['hands'][1],-.70)
                    for facing in C.DIRECTIONS:
                        anchors=C.projected_anchors('carry-walk',frame,facing)
                        for axis in (0,1):
                            self.assertAlmostEqual(anchors['hands'][axis],(anchors['l'][axis]+anchors['r'][axis])/2)
                        self.assertTrue(all(math.isfinite(v) for v in anchors['hands']))
        finally:
            C.CARRY=original


if __name__=='__main__':unittest.main()
