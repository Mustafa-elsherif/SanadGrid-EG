import pandas as pd
import numpy as np


def features(d):
    dates = pd.to_datetime(d.date)
    y = d.filter(regex="^h").sum(axis=1)
    phase = 2 * np.pi * dates.dt.dayofyear / 365.25
    x = pd.DataFrame(
        dict(
            previous=y.groupby(d.station).shift(),
            south=(d.station == "Aswan").astype(int),
            sin=np.sin(phase),
            cos=np.cos(phase),
        )
    )
    valid = dates.groupby(d.station).diff().dt.days.eq(1)
    return x[valid], y[valid], dates[valid].dt.year
