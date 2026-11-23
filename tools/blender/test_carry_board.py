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

    def test_each_option_fixed_grip_and_unchanged_legs(self):
        original=C.CARRY
        try:
            for option,grip in C.CARRY_OPTIONS.items():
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
