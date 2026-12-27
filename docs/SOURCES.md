# Data sources

All figures in the updated analysis come from published files. No land prices or CPI values were invented, interpolated, or extrapolated.

## Buenos Aires land asking prices

### Original series, 2001-2018

- Publisher: Gobierno de la Ciudad Autónoma de Buenos Aires
- Catalog cited by the original project: https://data.buenosaires.gob.ar/dataset/terrenos-valor-de-oferta
- Current catalog record: https://data.buenosaires.gob.ar/dataset/terrenos-valor-oferta
- Files: `precio-de-terrenos-YYYY.csv` at the repository root, unchanged from Jason's original analysis
- Unit: asking price in US dollars per square meter of land (`u_s_m2` / `U_S_M2` / `preciousdm`)
- Currency: already published in USD; no peso conversion is applied in the updated analysis
- The official 2018 CSV downloaded on 2026-12-27 is byte-identical to the 2018 file already in this repository

The catalog describes the 2001-2018 resources as December surveys of land offered for sale.

### Extension, 2019-2020

- Same official dataset, later resources:
  - 2019: https://cdn.buenosaires.gob.ar/datosabiertos/datasets/secretaria-de-desarrollo-urbano/terrenos-valor-oferta/Terrenos-en-venta-2019.csv
  - 2020: https://cdn.buenosaires.gob.ar/datosabiertos/datasets/secretaria-de-desarrollo-urbano/terrenos-valor-oferta/Terrenos-en-venta-2020.csv
- Local copies: `data/land/`
- Retrieved: 2026-12-27
- 2019 unit: `PRECIOUSDM`, USD per m²; land sales only (`TIPO=TERRENO`, `OPERACION=VTA`)
- 2020 unit: `DOLARM2`, USD per m²; `PROPIEDADS` is lot size in m²

The 2019 and 2020 catalog blurbs reuse apartment-survey wording. The downloaded files are land listings, not apartment prices.

The same CDN paths for 2021-2026 returned HTTP 404. The catalog's latest land resource remains 2020.

## US Consumer Price Index

- Series: `CUUR0000SA0`
- Title: CPI-U, all items in U.S. city average, all urban consumers, not seasonally adjusted
- Publisher: U.S. Bureau of Labor Statistics
- Index base period: 1982-84=100
- API: https://api.bls.gov/publicAPI/v2/timeseries/data/
- Snapshot: `data/cpi/cuur0000sa0_cpi_u.csv`
- Retrieved: 2026-12-27
- Dollar base used for "today's dollars": November 2026 = 336.040, the latest published monthly CPI-U at retrieval
- Yearly conversion uses the BLS annual average (period M13), not a homemade average of months

October 2025 CPI-U is unpublished (BLS footnote X, lapse in appropriations). That month is stored as `-` and is not imputed. The 2025 annual average published by BLS is 321.943.

## Sources reviewed and not combined

These sources measure a different object, geography, or method, so they are not spliced onto the official land series:

- City apartment asking prices, 2010 onward: https://data.buenosaires.gob.ar/dataset/mercado-inmobiliario (`precio-venta-deptos.csv`). This is the price of apartments, not land.
- AGIP Observatorio de Valores Inmobiliarios: fiscal / cadastral values used for property tax, not the asking-price listing series.
- Valores del Suelo en América Latina: crowdsourced urban land values that mix Buenos Aires with the metropolitan area and mix offers, appraisals, and other source types.
- Private broker surveys such as Reporte Inmobiliario: different sample rules, for example lots with high buildable area.

If a later official CABA land file appears, it can be added as a new yearly file. Until then the official listing series stops at 2020.
