from . import DATA
from hashlib import sha256
import pandas as pd


def load():
    p = DATA / "profiles.csv"
    if (
        sha256(p.read_bytes()).hexdigest()
        != "01c88c05d043c434d70d5b90fd27e0946e424e1249a2d98eac552963112ab8ed"
    ):
        raise ValueError("Unexpected dataset version")
    d = pd.read_csv(p)
    if d.isna().any().any() or d.duplicated(["date", "station"]).any():
        raise ValueError("Missing cells or duplicate keys")
    return d
