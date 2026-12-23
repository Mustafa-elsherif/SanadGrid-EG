from io import StringIO
from pathlib import Path
import pandas as pd
import numpy as np

def extract(path,station):
    text=Path(path).read_text()
    tab=pd.read_csv(StringIO(text.split("*/",1)[1].strip()),sep="\t",usecols=[0,4,5])
    tab.columns=['time','ghi','flag']
    t=pd.to_datetime(tab.time)
    valid=tab.flag.isin([0,5]) & tab.ghi.between(0,6)
    frame=pd.DataFrame({"time":t,"value":tab.ghi.where(valid)/3.6})
    unique=frame.drop_duplicates('time',keep=False).set_index('time').value
    wide=unique.groupby([unique.index.date,unique.index.hour]).mean().unstack()
    wide=wide.reindex(columns=range(24)).dropna()
    wide.columns=['h%02d'%i for i in range(24)]
    wide.insert(0,'station',station)
    wide.index.name='date'
    return wide.reset_index(),dict(source=len(tab),rejected=int((~valid).sum()),
                                   duplicate_rows=int(t.duplicated(keep=False).sum()),days=len(wide))
