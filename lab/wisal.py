"""Wisal | flood-relief training. One-hour bins from 09:00 to 17:00."""

from itertools import combinations
import numpy as np

PLANS = np.array(
    [
        [(1 if t in pumps else 2 if t == shop else 0) for t in range(8)]
        for pumps in combinations(range(8), 3)
        for shop in range(8)
        if shop not in pumps
    ],
    dtype=int,
)
STORM = np.array([5, 9, 7, 4, 3, 2, 1, 0])
FIXED = np.flatnonzero((PLANS == [1, 1, 1, 2, 0, 0, 0, 0]).all(1))[0]
NOON = np.flatnonzero((PLANS == [0, 0, 1, 1, 1, 2, 0, 0]).all(1))[0]


def simulate(ghi, plans=PLANS, inflow=STORM, panels=4, capacity=2, initial=0.6):
    """Vectorized day × schedule water and energy balances, units m³ and kWh."""
    tank, charge = 12.0, initial
    spill = short = missed = 0.0
    for t, action in enumerate(plans.T):
        water = tank + inflow[t]
        solar = panels * 0.78 * ghi[:, t, None]
        request = np.where(action == 1, 2.4, np.where(action == 2, 1.6, 0))
        available = solar + 0.92 * charge
        base = np.minimum(0.55, available)
        served = np.minimum(request, np.maximum(0, available - base))
        net = solar - base - served
        charge = np.clip(
            charge + np.where(net > 0, net * 0.94, net / 0.92), 0, capacity
        )
        short = short + 0.55 - base
        missed = missed + np.where(action == 2, 1.6 - served, 0)
        water = water - np.where(action == 1, np.minimum(water, served * 5), 0)
        spill = spill + np.maximum(0, water - 24)
        tank = np.minimum(24, water)
    return dict(
        loss=4 * spill + tank + 15 * short + 8 * missed,
        spill=spill,
        remaining=tank,
        base_gap=short,
        shop_gap=missed,
    )


def risk(loss):
    """Expected points plus a penalty for the worst fifth of equally likely traces."""
    n = int(np.ceil(len(loss) / 5))
    return 0.7 * loss.mean(0) + 0.3 * np.partition(loss, -n, axis=0)[-n:].mean(0)
