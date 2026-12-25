# سَنَد · SanadGrid-EG

[افتح المنصة بالعربي](https://mustafa-elsherif.github.io/SanadGrid-EG/) · [English dashboard](https://mustafa-elsherif.github.io/SanadGrid-EG/?lang=en) · [Wisal in English](https://mustafa-elsherif.github.io/SanadGrid-EG/wisal.html?lang=en)

المنصة بتفتح بالعربي. تقدر تغيّر اللغة من غير ما تفقد السيناريو أو ترتيب الجدول أو بحثك. ملف CSV بيتنزّل بلغة العرض.

**[Size solar and storage against recorded station days](https://mustafa-elsherif.github.io/SanadGrid-EG/)** · Change a scenario, inspect the paired values and export the matching records.

Photo for context only · <a href="https://commons.wikimedia.org/wiki/File:Benban_Solar_Park.jpg">مجمّع بنبان، أسوان · ٢٩ يوليو ٢٠٢٠</a><br><span dir="ltr">Contains modified Copernicus Sentinel data 2020</span>. The figures below use the documented data and scenario assumptions.

**[وِصال · تدرّب على مواجهة السيول](https://mustafa-elsherif.github.io/SanadGrid-EG/wisal.html)** · [Research and live demo guide](docs/WISAL.md) · [Notebook](notebooks/04-wisal.ipynb)

![Wisal flood response simulator](docs/images/wisal.jpg)

Choose pump and maintenance hours before seeing the afternoon sun. Compare six policies and a perfect-information bound across 589 historical station-days and 27 simulated equipment and inflow conditions.

Solar and battery sizing for Egyptian emergency relief workshops using measured Aswan and Asyut irradiation.

**[Open the Arabic dashboard](https://mustafa-elsherif.github.io/SanadGrid-EG/)** · [Methods](docs/METHOD.md) · [Data provenance](docs/DATA.md) · [Reproduction](docs/RUNBOOK.md) · [Releases](https://github.com/Mustafa-elsherif/SanadGrid-EG/releases)

نغطّي قد إيه من استهلاك ورشة إغاثة؟ اختبر ألواح شمسية وبطاريات لورشة متنقلة تبدأ يومها ببطارية فارغة. الاختيار من بيانات ما قبل ٢٠١٠ والتقييم على أيام ٢٠١٠ المكتملة.

![Arabic planning dashboard](docs/images/live.png)

## Default scenario

A 6 kW array with 6 kWh of storage served 84.84% of the assumed 24 kWh daily load in the Aswan replay, versus 65.08% for PV alone at the same 24-point ceiling. The neural model reduced daily irradiation MAE from 0.2899 to 0.2702 kWh/m² on 552 station-days.

كل كيلووات ألواح بثلاث نقاط، وكل كيلووات ساعة تخزين بنقطة. سيناريو هندسي افتراضي بلا أسعار فعلية أو بيانات عسكرية.

## How it works

![How it works. Station days: Measured sunlight at Aswan and Asyut. Before 2010: The past chooses the system. Panels and battery: Within a ceiling of 24 points. From 2010: The later years judge it. 72 scenarios: Site, load, budget and weak days.](docs/diagrams/how-it-works.webp)

![What a battery adds at the same budget. Share of a 24 kWh daily load that is met at Aswan.](docs/diagrams/results.webp)

## Explore the evidence

- [Audit the source](notebooks/01-source.ipynb) and inspect [the data checks](results/audit.json).
- [Run the model comparison](notebooks/02-models.ipynb) and examine [full diagnostics](results/models.json).
- [Replay the decisions](notebooks/03-planning.ipynb) across [all 72 scenarios](results/scenarios.json). Change a control, share the URL or filter and download a CSV.
- [Read the optimizer](lab/design.py) and [its regression tests](tests/test_design.py).

## Quick start

    python -m http.server 8000 --bind 127.0.0.1 --directory web

Visit http://127.0.0.1:8000/. The interface runs on static files. The analysis uses Python, NumPy, pandas, SciPy and scikit-learn. [Rebuild everything](docs/RUNBOOK.md) to change the assumptions.

Independent research prototype by [Mustafa ElSherif](https://github.com/Mustafa-elsherif). No institutional endorsement. [MIT](LICENSE) for original software. See [data terms](docs/DATA.md) for source material.
