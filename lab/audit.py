from .dataset import load
import pandas as pd


def audit():
    d = load()
    report = {
        "rows": len(d),
        "columns": list(d),
        "summary": d.describe().round(4).to_dict(),
    }

    report["days"] = (
        d.groupby(["station", d.date.str[:4]]).size().unstack(fill_value=0).to_dict()
    )
    assert (d.filter(regex="^h").values >= 0).all()

    return report
