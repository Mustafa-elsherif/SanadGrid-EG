import unittest
import json
import numpy as np
from lab.wisal import PLANS, simulate, risk
from lab.wisal_fit import features
from lab import SITE, RESULTS
from lab.dataset import load


class WisalTests(unittest.TestCase):
    def test_future_is_invisible(self):
        d = load()
        x = features(d)
        d.iloc[:, 11:] = 42
        np.testing.assert_equal(x, features(d))

    def test_components(self):
        dry = simulate(np.zeros((1, 8)), initial=0)
        np.testing.assert_allclose(dry["spill"], 19)
        np.testing.assert_allclose(dry["base_gap"], 4.4)
        np.testing.assert_allclose(dry["shop_gap"], 1.6)
        self.assertEqual(len(PLANS), 280)
        self.assertAlmostEqual(risk(np.arange(5)), 2.6)

    def test_frozen_policy_scores(self):
        report = json.loads((RESULTS / "wisal.json").read_text())
        for site in ["Aswan", "Asyut"]:
            records = json.loads((SITE / (site + ".json")).read_text())
            values = simulate(np.array([r[1] for r in records]))
            ids = np.array([r[-1] for r in records])
            for j, name in enumerate(
                ["early", "noon", "static", "trees", "analog", "oracle"]
            ):
                for metric, v in values.items():
                    self.assertAlmostEqual(
                        v[np.arange(len(records)), ids[:, j]].mean(),
                        report[site]["policies"][name][metric],
                        delta=0.00006,
                    )
