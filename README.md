# Buenos Aires land asking prices

Jason Fredriksson's original analysis of Buenos Aires land asking prices, 2001-2018, is preserved in `TerrainPriceAnalysis.ipynb` and the yearly CSV files at the repository root. The original README text is in `docs/original-README.md`.

This update:

- keeps that original work unchanged
- adds official city land listings for 2019 and 2020, the latest years published in the same Buenos Aires open-data series
- converts USD prices to November 2026 dollars with BLS CPI-U (`CUUR0000SA0`)
- reports both nominal and inflation-adjusted changes
- runs on current Python

Apartment price series published by the city are **not** combined with this land series.

## Quick start

```bash
python -m pip install -r requirements.txt
PYTHONPATH=src python -m ba_land_prices
pytest -q
```

The command writes:

- `outputs/citywide_yearly.csv`
- `outputs/barrio_yearly.csv`
- `outputs/summary.json`
- `outputs/nominal_vs_real_usd_m2.png`
- `outputs/palermo_nominal_vs_real.png`

The updated notebook is `notebooks/updated_land_price_analysis.ipynb`.

## Sources and method

- Land data: official Buenos Aires dataset *Terrenos: Valor de Oferta*
- CPI: BLS CPI-U, all items, U.S. city average, not seasonally adjusted
- Dollar base: November 2026
- Details: `docs/SOURCES.md`, `docs/METHODOLOGY.md`, `docs/TESTING.md`

## Coverage

Official listing-level land files currently run from 2001 through 2020. No official 2021-2026 land file was found on the city open-data CDN.

## Headline results

Citywide mean asking price, using every published listing with a positive USD/m² value:

| Span | Nominal mean | November 2026 dollars, mean |
| --- | --- | --- |
| 2001 to 2018 | 555 → 2,461 USD/m² (+343.5%) | 1,053 → 3,293 USD/m² (+212.8%) |
| 2001 to 2020 | 555 → 2,358 USD/m² (+324.9%) | 1,053 → 3,061 USD/m² (+190.8%) |
| 2018 to 2020 | 2,461 → 2,358 USD/m² (−4.2%) | 3,293 → 3,061 USD/m² (−7.0%) |

USD land prices still rose after the US CPI-U adjustment. The inflation adjustment reduces the size of the increase; it does not reverse it.

## Limitations

The yearly files are asking-price samples, not a constant-quality price index. Sample size and barrio labels change, especially in 2019 and 2020. Real-price figures use the annual-average CPI for each listing year.
