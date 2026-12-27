# Methodology

## What the analysis measures

The main series is the **asking price of land for sale** in the Autonomous City of Buenos Aires, in US dollars per square meter of lot. It is not a closed-sale price index and not an apartment price index.

Jason's original notebook asked whether USD land prices rose despite Argentina's crises. The updated analysis keeps that question and adds US CPI-U inflation. The web app shows the same official series on a barrio map.

## Units and currency

- Land prices are taken from the published USD-per-m² fields.
- The original files already convert or quote prices in dollars. The updated analysis does not reconvert pesos.
- Real prices are expressed in **November 2026 dollars**.

## CPI conversion

For a listing year `Y`:

```
real_USD = nominal_USD * (CPI_U_November_2026 / CPI_U_annual_average_Y)
```

- CPI series: BLS `CUUR0000SA0`
- CPI index base: 1982-84=100
- Dollar base: November 2026, CPI-U = 336.040
- Year deflator: BLS annual average for that listing year

Annual averages are used because each land file is a yearly survey. Many 2001-2018 files are described as December surveys, so an annual-average deflator is a year-level approximation, not a month-matched December deflator.

No CPI month is filled in. October 2025 remains missing.

Apartment context uses a quarter deflator: the average of the three monthly CPI-U values in that quarter, and only when all three months are published. The fourth quarter of 2025 has no real apartment value because October 2025 CPI-U is unpublished.

Later land-context figures use the CPI-U month that matches the published survey date when that month exists. December 2026 figures stay nominal because December 2026 CPI-U was unpublished.

## Sample construction

- Year comes from the official yearly file, not from a reconstructed date.
- A row is kept when the published USD/m² value is present and greater than zero.
- Rows with a missing barrio stay in the citywide series.
- 2019 rental rows (`OPERACION=ALQ`, 4 rows) are excluded.
- 2014 is included. Jason's original notebook cleaned the 2014 file and then left it out of the concatenated table.
- No missing year is interpolated. Official land files exist for every year from 2001 through 2020.
- The web app does not invent 2021-2026 official land values.

## Map aggregation

The map uses the 48 official barrio polygons. The land pipeline keeps published labels. For the map only:

- encoding variants of Núñez are mapped to `NUÑEZ`
- `POMPEYA` is mapped to `NUEVA POMPEYA`
- `VERSAILLES` is mapped to `VERSALLES`
- `VILLA GENERAL MITRE` is mapped to `VILLA GRAL. MITRE`
- 2019-2020 split labels (`BARRACAS ESTE/OESTE`, `FLORES NORTE/SUR`, `VILLA DEVOTO NORTE/SUR`) are combined into the parent barrio

The exported `pipeline_barrios` table keeps the original analysis labels so the published yearly analysis can still be checked.

## Comparability notes

The official files are one catalog series, but they are not identical surveys:

| Years | What the file contains | Comparability note |
| --- | --- | --- |
| 2001-2018 | Yearly listing extracts already used by Jason | December survey description; schemas change over time |
| 2019 | 5,006 land rows, 5,002 sales | Larger annual extract; barrio names split some older barrios |
| 2020 | 10,301 land rows with quarter | Much larger sample; no coordinates; most rows marked second quarter |

Citywide means and medians are unweighted listing averages. They are not mix-adjusted for barrio, lot size, or zoning.

Later sources measure different objects:

- Tejido Urbano 2026: land asking prices, January survey, city and zone averages
- Properati November 2026: portal mean land asking price, citywide
- Reporte Inmobiliario: incidencia, USD per sellable m², lots with more than 800 m² buildable
- IDECBA: apartment asking prices by barrio
- FMV Brokers: median asking price per m² of lot, December 2026 headlines only

These series are displayed beside the official land series. They are not joined into one continuous index.

## Original analysis preserved

- `TerrainPriceAnalysis.ipynb` is unchanged
- Original CSVs remain at the repository root
- Original README text is copied to `docs/original-README.md`

The original notebook used Python 3.6, `%matplotlib notebook`, and a strict `dropna()` that removed rows with any empty field. The updated analysis is a separate, current-Python pipeline. The web app reads that pipeline.
