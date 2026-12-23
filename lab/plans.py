from .design import designs, choose
from .energy import replay
import numpy as np


def plans(d):
    grid = designs()
    for s, site in enumerate(["Aswan", "Asyut"]):
        frame = d[d.station == site]
        test = (frame.date.str[:4] == "2010").values
        for j, load in enumerate([24, 40, 60]):
            perf = replay(frame.filter(regex="^h").values, grid[:, 0], grid[:, 1], load)
            for i, budget in enumerate([24, 36, 48, 60]):
                for h, w in enumerate([0, 0.5, 1]):
                    best = choose(grid, perf[~test], budget, w)
                    base = np.flatnonzero((grid[:, 1] == 0) & (grid[:, 2] <= budget))[
                        -1
                    ]
                    sample = perf[test][:, [best, base]] * 100
                    rows = [
                        [day, round(a, 2), round(b, 2)]
                        for day, (a, b) in zip(frame.date[test], sample)
                    ]
                    monthly = [
                        [
                            str(m),
                            *np.round(
                                sample[
                                    frame.date[test].str[5:7].astype(int).values == m
                                ].mean(0),
                                2,
                            ),
                        ]
                        for m in sorted(frame.date[test].str[5:7].astype(int).unique())
                    ]
                    yield (
                        [s, j, i, h],
                        dict(
                            kpi=[
                                *grid[best, :2],
                                round(sample[:, 0].mean(), 2),
                                round(sample[:, 1].mean(), 2),
                            ],
                            rows=rows,
                            plot=monthly,
                            details={
                                "cost": grid[best, 2],
                                "p10": np.percentile(sample[:, 0], 10),
                            },
                        ),
                    )
