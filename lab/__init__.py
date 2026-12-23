from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
WORK = ROOT / "work"
SITE = ROOT / "web"
RESULTS = ROOT / "results"
for folder in (DATA, WORK, SITE, RESULTS):
    folder.mkdir(exist_ok=True)
