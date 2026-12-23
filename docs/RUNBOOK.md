# Reproduce the lab

Use Python 3.12 and Node 24. Start in the repository root in a clean virtual environment.

    python -m pip install -r requirements.txt
    export OMP_NUM_THREADS=2 OPENBLAS_NUM_THREADS=2
    python -m lab.experiment
    python -m lab.pipeline
    python -m lab.export
    python -m unittest discover -s tests -v
    node --test
    python -m http.server 8000 --bind 127.0.0.1 --directory web

Open http://127.0.0.1:8000/ and copy the address after changing the filters. The hash encodes zero-based choices in display order. Reports are precomputed. Changes to the modeling code require rebuilding. Small numeric differences between BLAS implementations are possible.

For interactive notebooks install JupyterLab in the same environment and run jupyter lab. Run 01, 02 and 03 in order or independently. The first audits the pinned snapshot, the second refits and the third replays the full grid.

To reproduce the browser check install playwright==1.56.0 and Chromium, set CHROME_BIN to its executable and copy web to a clean _site directory. Run python tests/browser_smoke.py. The Pages workflow stages only web. It deploys on main after browser and Node checks. Roll back by reverting the offending commit through review and redeploying.
