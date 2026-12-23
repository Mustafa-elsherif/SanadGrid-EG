# Methods and assumptions

The forecasting target is next-day total irradiation. Use the previous contiguous day at the same station, station indicator and a sine/cosine calendar encoding. The 2010 holdout has 552 pairs. The design simulation can use all 589 complete days in that year because it needs no lag.

Enumerate 256 designs with 1–16 kW PV and 0–30 kWh in steps of two. Cost is three points per kW plus one per kWh. Rank feasible options on historical days before 2010 by a weighted mean and tenth percentile of served energy share. Break ties by price. The reference spends the largest feasible amount on PV alone within the grid.

Independent daily starts with zero charge model a relief workshop that arrives without stored energy. Hourly demand weights appear in lab/energy.py and scale to a daily scenario. PV conversion uses a fixed 0.78 multiplier, charging and discharge efficiencies are 0.94 and 0.92. Serve load first and store surplus, discarding overflow. No inverter power limits, thermal behavior, tilt, capital prices or overnight carry. The military engineering competition application is unarmed civil disaster relief. No military records, sites or endorsement. A bench test with actual loads and qualified electrical review would be required.

Forecast fits use training-only scaling where required. Compare Ridge, 120 ExtraTrees and a 24/12 hidden-unit neural network against naive benchmarks. Model comparisons are retrospective. No forecast is fed into the independent planning experiment.
