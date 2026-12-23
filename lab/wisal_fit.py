"""Chronological evaluation of blind scheduling policies."""

import json
import numpy as np
import pandas as pd
from sklearn.ensemble import ExtraTreesRegressor
from sklearn.neighbors import NearestNeighbors
from sklearn.preprocessing import StandardScaler
from . import SITE, RESULTS
from .dataset import load
from .wisal import PLANS, NOON, FIXED, simulate, risk


def features(d):
    phase = pd.to_datetime(d.date).dt.dayofyear * 2 * np.pi / 365.25
    return np.column_stack([np.sin(phase), np.cos(phase), d[["h06", "h07", "h08"]]])


def fit(d):
    rows = []
    for station, s in d.groupby("station"):
        past = s.date.str[:4] < "2010"
        x = features(s)
        scale = StandardScaler().fit(x[past])
        x = scale.transform(x)
        y = s.iloc[:, 11:19].to_numpy().round(4)
        assert s.columns[11] == "h09" and s.columns[18] == "h16"
        train, test = y[past], y[~past]
        forest = ExtraTreesRegressor(
            n_estimators=150, min_samples_leaf=5, random_state=42
        )
        pred = forest.fit(x[past], train).predict(x[~past])
        neighbors = (
            NearestNeighbors(n_neighbors=25)
            .fit(x[past])
            .kneighbors(x[~past], return_distance=False)
        )
        historical = simulate(train)["loss"]
        static = int(risk(historical).argmin())
        point = simulate(pred)["loss"].argmin(1)
        observed = simulate(test)
        optimum = observed["loss"].argmin(1)
        for j, (idx, day) in enumerate(s[~past].iterrows()):
            group = neighbors[j]
            choices = dict(
                early=int(FIXED),
                noon=int(NOON),
                static=static,
                trees=int(point[j]),
                analog=int(risk(historical[group]).argmin()),
                oracle=int(optimum[j]),
            )
            q = np.percentile(train[group], [10, 90], axis=0)
            rows.append(
                dict(
                    station=station,
                    date=day.date,
                    actual=test[j].tolist(),
                    forecast=pred[j].round(4).tolist(),
                    interval=q.round(4).tolist(),
                    choices=choices,
                    outcome={
                        name: {m: round(float(v[j, k]), 6) for m, v in observed.items()}
                        for name, k in choices.items()
                    },
                )
            )
    return rows


def report(rows):
    rng = np.random.default_rng(42)
    actual = np.array([r["actual"] for r in rows])
    estimates = np.array([r["forecast"] for r in rows])
    bounds = np.array([r["interval"] for r in rows])
    res = {
        "station_days": len(rows),
        "hourly_mae": float(abs(actual - estimates).mean()),
        "analog_band_coverage": float(
            ((actual >= bounds[:, 0]) & (actual <= bounds[:, 1])).mean()
        ),
        "policies": {},
    }
    months = np.array([r["date"][:7] for r in rows])
    blocks = [np.flatnonzero(months == m) for m in sorted(set(months))]
    sample = rng.integers(len(blocks), size=(1000, len(blocks)))
    for name in rows[0]["choices"]:
        metrics = pd.DataFrame([r["outcome"][name] for r in rows])
        delta = metrics.loss.to_numpy() - np.array(
            [r["outcome"]["static"]["loss"] for r in rows]
        )
        means = np.array([delta[g].sum() for g in blocks])[sample].sum(1) / np.array(
            list(map(len, blocks))
        )[sample].sum(1)
        res["policies"][name] = dict(
            metrics.mean().round(4).to_dict(),
            p95=float(metrics.loss.quantile(0.95)),
            delta_interval=np.round(np.percentile(means, [2.5, 97.5]), 4).tolist(),
            wins=int((delta < -0.00001).sum()),
            losses=int((delta > 0.00001).sum()),
        )
    return res


def main():
    rows = fit(load())
    summaries = {
        s: report([r for r in rows if s == "all" or r["station"] == s])
        for s in ["all", "Aswan", "Asyut"]
    }
    (RESULTS / "wisal.json").write_text(json.dumps(summaries, indent=2) + "\n")
    records = []
    for r in rows:
        records.append(
            [
                r["station"],
                r["date"],
                r["actual"],
                r["forecast"],
                *r["interval"],
                list(r["choices"].values()),
            ]
        )
    for station in ["Aswan", "Asyut"]:
        (SITE / (station + ".json")).write_text(
            json.dumps(
                [r[1:] for r in records if r[0] == station], separators=(",", ":")
            )
            + "\n"
        )
    print(summaries["all"])


if __name__ == "__main__":
    main()
