from .energy import replay
import numpy as np


def designs():
    return np.array(
        [(kw, kwh, 3 * kw + kwh) for kw in range(1, 17) for kwh in range(0, 31, 2)]
    )


def choose(grid, train, budget, weight):
    score = (1 - weight) * train.mean(0) + weight * np.quantile(train, 0.1, axis=0)
    return min(
        np.flatnonzero(grid[:, 2] <= budget), key=lambda i: (-score[i], grid[i, 2])
    )
