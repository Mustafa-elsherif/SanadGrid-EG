from unittest import TestCase
import numpy as np
from lab.design import choose, designs


class DesignTests(TestCase):
    def test_small_system(self):

        from lab.energy import replay

        hours = np.zeros((3, 24))
        self.assertTrue((replay(hours, 3, 8, 24) == 0).all())
        hours[:, 8:16] = 1
        perf = replay(hours, [8, 8], [0, 10], 24)
        self.assertTrue((perf[:, 1] > perf[:, 0]).all())
        self.assertTrue((perf <= 1.0000001).all())
        self.assertEqual(choose(designs(), np.ones((3, 256)), 3, 0.5), 0)
