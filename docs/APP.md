# Interactive map app

The web app is a static site in `web/`. It reads JSON exported from the existing Python pipeline, so the official land numbers match `outputs/citywide_yearly.csv` and the updated analysis.

## What the app does

- Draws the 48 official CABA barrio polygons
- Lets a visitor click one barrio or compare several
- Updates the price chart, sample-size chart, and table immediately
- Switches between nominal USD and November 2026 dollars
- Leaves missing barrio-years blank
- Shows a separate apartment series from IDECBA through 2026 Q2
- Keeps one map color scale for every year in the selected series, so barrio colors can be compared across years
- Shows later 2026 land figures in a strip at the top, then as labeled context cards with formatted prices, percentages, and counts

## Build the data files

```bash
python -m pip install -r requirements.txt
PYTHONPATH=src python -m ba_land_prices
PYTHONPATH=src python -m ba_land_prices.web_export
```

The export writes:

- `web/data/land.json`
- `web/data/apartments.json`
- `web/data/context.json`
- `web/data/barrios.geojson`

## Run locally

```bash
python3 -m http.server 4173 --directory web
```

Open http://127.0.0.1:4173

The map tiles come from OpenStreetMap. The barrio polygons, charts, and tables work from the local JSON files.

## Tests

```bash
pytest -q
npm install
npx playwright install chromium
npx playwright test
```

Playwright uses the Page Object Model in `e2e/pages/` and `HealablePage` from `playwright-self-healing`.
