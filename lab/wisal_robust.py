"""Minimax expected regret over 27 equipment × inflow scenarios."""

from itertools import product
import numpy as np
import pandas as pd
from sklearn.neighbors import NearestNeighbors
from sklearn.preprocessing import StandardScaler
from .wisal import simulate, STORM
from .wisal_fit import features
from .dataset import load
from . import SITE, RESULTS
import json


def scenarios():
    for cap, pv, storm in product([1, 2, 4], [3, 4, 5], ["early", "standard", "late"]):
        series = {
            "early": sorted(STORM, reverse=True),
            "standard": STORM,
            "late": STORM[::-1],
        }[storm]
        yield cap, pv, storm, series


def decisions(d):
    x = features(d)
    train = (d.date.str[:4] < "2010").values
    history = d.iloc[:, 11:19].values[train].round(4)
    x = StandardScaler().fit(x[train]).transform(x)
    ids = (
        NearestNeighbors(n_neighbors=25)
        .fit(x[train])
        .kneighbors(x[~train], return_distance=False)
    )
    worst = None
    for cap, pv, _, series in scenarios():
        loss = simulate(history, inflow=series, capacity=cap, panels=pv)["loss"]
        regret = loss - loss.min(axis=1, keepdims=True)
        expectation = regret[ids].mean(1)
        worst = expectation if worst is None else np.maximum(worst, expectation)
    return worst.argmin(1)


def run():
    plans = {}
    records = []
    for name, d in load().groupby("station"):
        rows = json.loads((SITE / (name + ".json")).read_text())
        assert [row[0] for row in rows] == d[
            d.date.str.startswith("2010")
        ].date.tolist()
        plans[name] = decisions(d).tolist()
        records.extend(rows)
    indexes = np.concatenate(list(plans.values()))
    actual = np.array([r[1] for r in records])
    out = []
    for cap, pv, storm, series in scenarios():
        results = simulate(actual, inflow=series, capacity=cap, panels=pv)
        loc = np.arange(len(records)), indexes
        loss = results["loss"][loc]
        out.append(
            dict(
                battery=cap,
                pv=pv,
                storm=storm,
                policy="robust",
                loss=loss.mean(),
                spill=results["spill"][loc].mean(),
                tail=np.percentile(loss, 95),
                regret=(loss - results["loss"].min(1)).mean(),
            )
        )
    (SITE / "robust.json").write_text(json.dumps(plans) + "\n")
    table = pd.DataFrame(out)
    table.round(5).to_csv(RESULTS / "wisal_robust.csv", index=False)
    print(table.loc[13])
    print(table[["loss", "regret"]].agg(["mean", "max"]))


if __name__ == "__main__":
    run()
