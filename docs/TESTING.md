# Testing

This repository is a data analysis project. It has no web UI, so Playwright and the Page Object Model are not applicable.

Python tests are the right check here because the work is:

- loading published CSV files
- parsing prices
- applying a documented CPI formula
- refusing to invent missing years or missing CPI months
- writing summary tables and charts

## How to run

```bash
python -m pip install -r requirements.txt
pytest -q
PYTHONPATH=src python -m ba_land_prices
```

CI runs the same tests, the analysis module, and the updated notebook on Python 3.12.

## What the tests cover

- BLS CPI-U snapshot values and the November 2026 dollar base
- October 2025 CPI-U stays unpublished
- comma and dot decimal parsing
- inclusion of 2014 and 2015 listings
- 2019 rental rows excluded
- 2020 land file loaded from `DOLARM2`
- no year after 2020 invented
- citywide table contains both nominal and real prices
- main chart file is written
