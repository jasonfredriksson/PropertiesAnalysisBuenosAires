# Buenos Aires land asking prices

Jason Fredriksson's original analysis of Buenos Aires land asking prices, 2001-2018, is preserved in `TerrainPriceAnalysis.ipynb` and the yearly CSV files at the repository root. The original README text is in `docs/original-README.md`.

This repository now also contains:

- official city land listings for 2019 and 2020, the latest years published in the same Buenos Aires open-data series
- US CPI-U conversion to November 2026 dollars
- an interactive map app in `web/`
- later context series that stay labeled and separate from the official land files

Apartment prices are **not** combined with the land series.

## Quick start: analysis

```bash
python -m pip install -r requirements.txt
PYTHONPATH=src python -m ba_land_prices
pytest -q
```

## Quick start: web app

```bash
PYTHONPATH=src python -m ba_land_prices.web_export
python3 -m http.server 4173 --directory web
```

Open http://127.0.0.1:4173

The app shows official barrio boundaries, lets a visitor select or compare barrios, and switches between nominal USD and inflation-adjusted USD. Missing values stay missing. The map uses one color scale across years, and the 2026 land figures are shown at the top of the page.

Playwright checks:

```bash
npm install
npx playwright install chromium
npx playwright test
```

## Sources and method

- Land data: official Buenos Aires dataset *Terrenos: Valor de Oferta*, 2001-2020
- Boundaries: official CABA barrios GeoJSON
- CPI: BLS CPI-U, all items, U.S. city average, not seasonally adjusted
- Later context: IDECBA apartments through 2026 Q2, Tejido Urbano 2026, Properati November 2026, Reporte Inmobiliario incidencia, FMV Brokers December 2026 headlines
- Details: `docs/SOURCES.md`, `docs/METHODOLOGY.md`, `docs/APP.md`, `docs/TESTING.md`

## Coverage

Official listing-level land files currently run from 2001 through 2020. A fresh search on 2026-12-27 found no official 2021-2026 land file on the city catalog or CDN.

## Headline results

Citywide mean asking price, using every published listing with a positive USD/m² value:

| Span | Nominal mean | November 2026 dollars, mean |
| --- | --- | --- |
| 2001 to 2018 | 555 → 2,461 USD/m² (+343.5%) | 1,053 → 3,293 USD/m² (+212.8%) |
| 2001 to 2020 | 555 → 2,358 USD/m² (+324.9%) | 1,053 → 3,061 USD/m² (+190.8%) |
| 2018 to 2020 | 2,461 → 2,358 USD/m² (−4.2%) | 3,293 → 3,061 USD/m² (−7.0%) |

USD land prices still rose after the US CPI-U adjustment. The inflation adjustment reduces the size of the increase.

## Limitations

The yearly files are asking-price samples, not a constant-quality price index. Sample size and barrio labels change, especially in 2019 and 2020. Later sources use different samples, units, or products and are not spliced onto the official series.
