from unittest import TestCase
from lab import SITE
from lab.dataset import load
from lab.plans import plans
import itertools, json


class CatalogTests(TestCase):
    def test_full_replay(self):
        controls = json.loads((SITE / "config.json").read_text())["controls"]
        cases = json.loads((SITE / "plans.json").read_text())["cases"]
        keys = {
            "-".join(map(str, k))
            for k in itertools.product(*(range(len(x) - 1) for x in controls))
        }
        self.assertEqual(keys, set(cases))
        for k, run in plans(load()):
            result = cases["-".join(map(str, k))]
            self.assertEqual(run["kpi"], result["kpi"])
            self.assertEqual(run["rows"], result["rows"])
            self.assertEqual(run["plot"], result["plot"])
