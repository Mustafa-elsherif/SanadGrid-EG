import numpy as np


def replay(hours, kw, capacity, daily):
    """Independent 24-hour deployments starting empty. No grid or carryover."""
    demand = np.array([0.4] * 6 + [1.2] * 3 + [2] * 8 + [1.4] * 5 + [0.4] * 2)
    demand *= daily / demand.sum()
    soc = 0
    delivered = 0
    for solar, load in zip(hours.T, demand, strict=True):
        supply = 0.78 * solar[:, None] * np.asarray(kw)
        direct = np.minimum(supply, load)
        draw = np.minimum(soc, (load - direct) / 0.92)
        delivered += direct + 0.92 * draw
        soc = np.minimum(capacity, soc - draw + 0.94 * (supply - direct))
    return delivered / daily
