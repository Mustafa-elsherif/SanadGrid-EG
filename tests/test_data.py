from unittest import TestCase
from lab.audit import audit
from lab.dataset import load


class DataTests(TestCase):
    def test_reference(self):
        self.assertEqual(audit()["rows"], 3391)

    def test_control(self):
        d = load()
        self.assertEqual(d.filter(regex="^h").shape[1], 24)
