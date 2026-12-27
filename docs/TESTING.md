# Testing

The repository now has a data pipeline and a static web app. Both are tested.

## Python

```bash
python -m pip install -r requirements.txt
pytest -q
PYTHONPATH=src python -m ba_land_prices
PYTHONPATH=src python -m ba_land_prices.web_export
```

Python tests cover:

- BLS CPI-U snapshot values and the November 2026 dollar base
- October 2025 CPI-U stays unpublished
- comma and dot decimal parsing
- inclusion of 2014 and 2015 listings
- 2019 rental rows excluded
- 2020 land file loaded from `DOLARM2`
- no official land year after 2020 invented
- web export citywide means match the existing analysis
- IDECBA 2026 Q2 apartment totals match the published file
- missing apartment cells stay missing
- quarter CPI averages do not impute October 2025

## Playwright

The UI tests follow the Page Object Model used in https://github.com/jasonfredriksson/playwrightTestSuiteJS:

- `e2e/pages/base/BasePage.ts`
- `e2e/pages/app/LandPricePage.ts`
- tests import `healablePage` from `playwright-self-healing`

```bash
npm install
npx playwright install chromium
npx playwright test
```

The suite checks desktop and a mobile viewport, barrio selection, comparison, the inflation switch, apartment context, keyboard selection, missing values, formatted 2026 source cards, and a map legend that stays fixed when the year changes.

## CI

GitHub Actions runs the Python tests, the analysis module, the web export, the updated notebook, TypeScript checks, and Playwright.
