# Data sources

All figures in the analysis and the web app come from published files or from figures printed in the cited reports. No land prices or CPI values were invented, interpolated, or read off a chart.

## Buenos Aires land asking prices

### Original series, 2001-2018

- Publisher: Gobierno de la Ciudad Autónoma de Buenos Aires
- Catalog cited by the original project: https://data.buenosaires.gob.ar/dataset/terrenos-valor-de-oferta
- Current catalog record: https://data.buenosaires.gob.ar/dataset/terrenos-valor-oferta
- Files: `precio-de-terrenos-YYYY.csv` at the repository root, unchanged from Jason's original analysis
- Unit: asking price in US dollars per square meter of land (`u_s_m2` / `U_S_M2` / `preciousdm`)
- Currency: already published in USD; no peso conversion is applied
- License: CC-BY-2.5-AR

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

## Fresh search for land data after 2020

Search date: 2026-12-27. The official catalog API still lists 60 resources, and the latest year in any resource name or URL is 2020. Direct CDN checks for 2021-2026 CSV, XLSX, and ZIP files returned HTTP 404.

| Check | Result |
| --- | --- |
| https://data.buenosaires.gob.ar/dataset/terrenos-valor-oferta | Latest resource is Precio de Terrenos 2020 |
| CKAN `package_show?id=terrenos-valor-oferta` | `metadata_modified` 2026-11-25; no 2021-2026 file |
| CDN paths `Terrenos-en-venta-2021.csv` through `2026` | HTTP 404 |
| Wayback Machine CDX | Temporarily offline on 2026-12-27; no archived 2021-2026 file was recovered |

Fundación Tejido Urbano cites GCBA series through 2023 in a 2026 report, and also writes that comparable GCBA values are not available for 2024 and 2025. Those 2021-2023 GCBA files were not found on the public catalog or CDN.

## Official barrio boundaries

- Catalog: https://data.buenosaires.gob.ar/dataset/barrios
- File: https://cdn.buenosaires.gob.ar/datosabiertos/datasets/barrios/barrios.geojson
- Local copy: `data/geo/barrios.geojson`
- License: CC-BY-2.5-AR
- 48 official barrio polygons

## US Consumer Price Index

- Series: `CUUR0000SA0`
- Title: CPI-U, all items in U.S. city average, all urban consumers, not seasonally adjusted
- Publisher: U.S. Bureau of Labor Statistics
- Index base period: 1982-84=100
- Snapshot: `data/cpi/cuur0000sa0_cpi_u.csv`
- Retrieved: 2026-12-27
- Dollar base: November 2026 = 336.040
- Yearly land conversion uses the BLS annual average (period M13)
- October 2025 remains unpublished and is not imputed
- December 2026 and the 2026 annual average were not yet published

## Newer sources used as separate context

These sources are shown in the app and are not spliced onto the official 2001-2020 land series.

### IDECBA apartment asking prices by barrio

- Publisher: Instituto de Estadística y Censos de la Ciudad Autónoma de Buenos Aires
- Catalog: https://www.estadisticaciudad.gob.ar/eyc/categoria-banco-datos/ventas/
- Files:
  - `data/apartments/MI_DVP_AX03.xlsx` — 2 ambientes usados, 2006 Q4 through 2026 Q2
  - `data/apartments/MI_DVP_AX04.xlsx` — 3 ambientes usados, same span
- 2026 Q2 citywide 2-ambiente usados: USD 2,343/m², matching Informe de Resultados 2052
- Palermo 2026 Q2 2-ambiente usados: USD 3,118/m²
- Report: https://www.estadisticaciudad.gob.ar/eyc/wp-content/uploads/2026/08/ir_2026_2052.pdf
- This is apartment price per covered square meter, not land price
- Missing barrio-quarters are published as `///` and stay missing

### Fundación Tejido Urbano, January 2026 land survey

- Reports:
  - https://tejidourbano.org.ar/informes/la-brecha-de-valor-del-suelo-entre-la-ciudad-de-buenos-aires-y-el-conurbano-se-duplico-en-los-ultimos-20-anos/
  - https://tejidourbano.org.ar/wp-content/uploads/2026/04/83.-LA-BRECHA-DE-VALOR-DEL-SUELO-1.pdf
  - https://tejidourbano.org.ar/informes/radiografia-de-la-brecha-del-valor-del-suelo-entre-el-norte-y-el-sur-de-la-ciudad/
  - https://tejidourbano.org.ar/tejido/cuanto-subio-el-metro-cuadrado-en-caba-en-los-ultimos-diez-anos-y-que-paso-con-la-brecha-de-precios-entre-norte-y-sur-tejido-en-max-radio/
- Published figures used: CABA mean USD 2,409/m² in 2026; 2,520 CABA listings; +117% from 2006 to 2026; north USD 3,587/m² and south USD 1,520/m² in 2026
- By barrio: maps exist, but barrio averages were not printed as a table, so they were not transcribed from the maps
- The public uMap layer contains listing-level ZonaProp offers. That extract was not copied

### Properati citywide land summary, November 2026

- URL: https://www.properati.com.ar/s/capital-federal/terreno/venta
- Published mean: USD 1,496/m²; mean lot USD 425,000
- Individual listings were not scraped. Properati terms restrict reuse of listing content

### Reporte Inmobiliario incidencia surveys

- 2024: mean incidencia USD 482 per m² vendible, 979 lots; Palermo USD 820; Villa Lugano USD 217
- 2025: 922 lots; free article says values stabilized; no citywide incidencia figure was printed in the free text
- 2026: mean incidencia USD 471, 890 lots, −4.1% versus USD 491; Belgrano USD 758; Recoleta USD 748; Chacarita USD 622; Colegiales USD 574
- Sources: Forbes Argentina 2026-06-22, BAE Negocios 2024-04-11, Reporte Inmobiliario article pages
- Full barrio sheets are sold by Reporte Inmobiliario and were not purchased
- Incidencia is USD per sellable square meter, not USD per square meter of lot

### FMV Brokers, December 2026 headlines

- URL: https://www.fmvbrokers.com.ar/valor-del-terreno-en-caba
- Published citywide median: USD 1,650 per m² of lot; 4,711 listings; 44 barrios with a value
- The page also prints barrio ranges. Those ranges were not copied because the site states all rights reserved

## Sources reviewed and not combined

- Official apartment open-data CSV `precio-venta-deptos.csv`: apartment prices, and the Buenos Aires Data file still ends in 2019. The newer IDECBA banco de datos files were used instead
- AGIP VUC / VIR / VFH tables: fiscal land values in pesos by block, used for property tax, not asking prices
- CIC / Observatorio de Valores de Suelo, RMBA 2022: metropolitan survey focused on open urban fabric outside the closed-neighborhood stock; not a CABA barrio asking-price series comparable to the city files
- UCEMA Índice m² Real with RE/MAX: effective apartment sale prices, not land
- UdeSA–Mercado Libre index: apartment and house prices; Excel files sit in Google Drive folders and were not needed once official IDECBA apartment series were available
- Zonaprop listing pages: terms prohibit automated extraction
- tasacion.ai December 2026 barrio table: apartment prices, with estimated PH and house values; not used
- Factibilidades October 2026 barrio table: incidencia ranges, some marked estimated; not used
- Valores del Suelo en América Latina: crowdsourced mix of offers and appraisals across the metro area

If a later official CABA land file appears, it can be added as a new yearly file. Until then the official listing series stops at 2020.
