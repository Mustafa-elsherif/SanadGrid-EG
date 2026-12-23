from unittest import TestCase
from lab.dataset import load
from lab.features import features
import numpy as np


class FeatureTests(TestCase):
    def test_features(self):
        d = load()

        x, y, year = features(d)
        import pandas as pd

        for t in x.index:
            self.assertEqual(d.station[t], d.station[t - 1])
            self.assertEqual(
                (pd.Timestamp(d.date[t]) - pd.Timestamp(d.date[t - 1])).days, 1
            )
        self.assertEqual(sum(year == 2010), 552)
