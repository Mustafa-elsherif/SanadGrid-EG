# Data provenance

Korany, Mohamed, Mohamed Boraiy, Yehia Eissa, Youva Aoun, Magdy Abdel Wahab, Stephane Alfaro, Philippe Blanc, Mossad El-Metwally, Hosni Ghedira, Katja Hungershoefer and Lucien Wald (2016). Hourly irradiation measured at Aswan and Asyut stations, Egypt (2004–2010). Egyptian Meteorological Authority, Cairo, PANGAEA. [Aswan](https://doi.org/10.1594/PANGAEA.847368) and [Asyut](https://doi.org/10.1594/PANGAEA.847369). [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

Adaptation in lab/ingest.py. Read the source clock without shifting timestamps. Retain global radiation with quality code 0 or 5 and range 0–6 MJ/m². Remove duplicate times, divide by 3.6 and require all 24 hourly bins. Call extract(path,station) on each tab file. Concatenate the two frames in manifest order. Counts before and after filtering are in results/ingest.json. Each row in data/profiles.csv contains the day, station and kWh/m² per hour. Missing days can bias estimates, especially in years with little coverage.

[Publisher links and extraction metadata](../data/sources.json). The MIT license covers original code only. Preserve upstream attribution and review applicable terms before redistribution or commercial reuse.
