"""Stress frozen decisions under changed equipment and storm timing."""

from itertools import product
import json
import numpy as np
import pandas as pd
from . import SITE, RESULTS
from .wisal import simulate, STORM


def benchmark():
    records = sum(
        [
            json.loads((SITE / (name + ".json")).read_text())
            for name in ("Aswan", "Asyut")
        ],
        [],
    )
    ids = np.array([r[-1] for r in records])
    radiation = np.array([r[1] for r in records])
    for capacity, array, storm in product(
        [1, 2, 4], [3, 4, 5], ["early", "standard", "late"]
    ):
        profile = {
            "early": sorted(STORM, reverse=True),
            "standard": STORM,
            "late": STORM[::-1],
        }[storm]
        results = simulate(radiation, inflow=profile, capacity=capacity, panels=array)
        loss = results["loss"]
        for j, name in enumerate(["early", "noon", "static", "trees", "analog"]):
            selected = (np.arange(len(records)), ids[:, j])
            scores = loss[selected]
            yield dict(
                battery=capacity,
                pv=array,
                storm=storm,
                policy=name,
                loss=scores.mean(),
                spill=results["spill"][selected].mean(),
                tail=np.percentile(scores, 95),
                regret=(scores - loss.min(axis=1)).mean(),
            )


if __name__ == "__main__":
    table = pd.DataFrame(benchmark())
    table.round(5).to_csv(RESULTS / "wisal_stress.csv", index=False)
    print(table.groupby("policy").loss.agg(["min", "mean", "max"]))
    comparison = table.pivot(
        index=["battery", "pv", "storm"], columns="policy", values="loss"
    )
    print((comparison.analog < comparison.static).sum())
