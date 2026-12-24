# وِصال | Flood relief engineering exercise

[A3 exhibition poster](https://mustafa-elsherif.github.io/SanadGrid-EG/wisal-poster.html) · [Start the drill](https://mustafa-elsherif.github.io/SanadGrid-EG/wisal.html) · [Executed experiment](../notebooks/04-wisal.ipynb) · [Results](../results/wisal.json)

## A two-minute live demonstration

1. At 09:00 a relief team has three pump hours and one maintenance hour. Try first-available pumping. Read the basin, PV and battery as the slider moves. Change actions by tapping the time slots.
2. Commit the plan. The display now uses measured irradiation instead of the tree forecast. Compare overflow, residual volume and energy deficits. Download a JSON after-action record.
3. Open the equipment panel. Change to a 1 kWh battery and a late wave. Compare schedules again. Only the perfect-information reference uses future sunshine to choose its actions. Training is self-directed, with the answers present in the browser.

The exercise is inspired by [Egyptian military engineers assisting civil authorities at Al-Mahsama](https://www.mod.gov.eg/ModWebSite/NewsDetailsAr.aspx?id=39001). It does not reconstruct that event. No military data, endorsement or operational guidance. Egyptian irradiation is measured. Equipment, storm, emergency loads and loss weights are assumptions. There are no flood labels or failure predictions for real installations.

## Research question

Can a schedule chosen from similar mornings remain useful if equipment and inflow differ from the nominal exercise? This implementation combines three research directions in a small, inspectable decision problem. No claim of a new algorithm or of replicating the papers.

- [Irradiance nearest neighbors](https://doi.org/10.1016/j.renene.2015.02.061) motivates using comparable mornings. We use hourly data without sky imagery.
- [Stochastic microgrid scheduling](https://www.sciencedirect.com/science/article/pii/S0306261918311498) motivates scheduling flexible demand with uncertain solar supply.
- [Minimax regret in power planning](https://ieeexplore.ieee.org/abstract/document/10909558) motivates testing alternative conditions. Here every decision is enumerated.

## Experiment

[Data terms and filtering](DATA.md). For each station, fit only on complete dates before 2010. Every held-out date supplies its own 06–08 hourly energy bins, known by 09:00 source time, plus calendar sine and cosine. An ExtraTrees ensemble of 150 trees predicts eight hourly bins. The 25 nearest mornings in standardized feature space supply complete alternative irradiation paths. The central 80% empirical band covers only 65.47% of held-out hours. Treat it as a descriptive range.

Each hour, add water, serve a 0.55 kWh essential load first and then either a 2.4 kWh pump or 1.6 kWh workshop. Pump at 5 cubic metres per delivered kWh, with partial service and no startup surge. Surplus charges the battery at 94% efficiency and discharge efficiency is 92%. Start with 0.6 kWh stored, 12 m³ in a 24 m³ basin. Overflow is checked after withdrawal. Power electronics, electrical safety and hydraulics require separate engineering validation.

Loss points = 4 × spilled m³ + final m³ + 15 × essential shortfall in kWh + 8 × maintenance shortfall in kWh. Lower is better. These weights express training preferences. Do not interpret as monetary loss. There are 280 legal schedules. Historical static and analog schedules minimize 70% mean plus 30% mean of the worst fifth of losses. The former uses all past days for a station, the latter the 25 neighbors. The tree policy minimizes loss on its point prediction.

For each historical path and condition subtract the loss of its best schedule from each candidate's loss. Average over neighbors, take the maximum over 27 conditions, then minimize over schedules. The choices are frozen before test replay. Each condition uses 589 station-days and one of three capacities, three PV array sizes and three time orderings of the same inflow. Conditions are equally weighted, not estimated probabilities.

| Policy | Nominal loss | Mean across conditions | Worst condition mean |
|---|---:|---:|---:|
| Early |19.296|28.915|45.386|
| Noon |15.867|21.885|33.492|
| Historical static |9.225|14.311|22.569|
| Point forecast |9.145|17.478|28.997|
| Similar mornings |9.102|16.309|26.570|
| Minimax regret |9.457|13.179|20.045|

The robust plan sacrifices nominal performance. Similar mornings beat static in only 12 of 27 conditions. The nominal analog minus static mean loss difference has a 95% paired month-block bootstrap interval of −0.3083 to +0.0521, based on 1,000 resamples of 12 months. The robust extension was developed after inspecting the stress results on 2010. These comparisons are exploratory and need new years for independent confirmation. Different inflow orderings are scenarios, not independent field trials.

## Reproduction

Follow [setup](RUNBOOK.md), then run from the project root.

    python -m lab.wisal_fit
    python -m lab.wisal_stress
    python -m lab.wisal_robust
    python -m unittest discover -s tests
    node --test
    python -m http.server 8000 --directory web --bind 127.0.0.1

Open /wisal.html. Node verifies water conservation and the optimum against all 164,920 day-plan pairs, and checks 27 robust mean losses against the Python implementation. For a competition demo, use the local copy to avoid connectivity issues. No hardware control or external APIs.

## Reading the after-action plot

Before committing, inspect the tree point forecast and 10th–90th percentile band of the 25 neighbors. After committing, compare each dot to the band or select an hour to read irradiation in kWh/m². The daily difference uses only the eight modeled hours and the selected array size. The browser rounds exported series to four decimals.

The accompanying [Benban Solar Park](https://commons.wikimedia.org/wiki/File:Benban_Solar_Park.jpg) image is credited to Copernicus Sentinel-2, ESA, 29 July 2020. Contains modified Copernicus Sentinel data 2020. Used solely to illustrate the region. It is independent of both the 2010 replay and the illustrative basin. Arabic type is [Cairo, SIL OFL](../web/cairo-LICENSE.txt).
