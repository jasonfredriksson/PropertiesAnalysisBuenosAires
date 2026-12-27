# Methodology

## What the updated analysis measures

The series is the **asking price of land for sale** in the Autonomous City of Buenos Aires, in US dollars per square meter. It is not a closed-sale price index and not an apartment price index.

Jason's original notebook asked whether USD land prices rose despite Argentina's crises. The updated analysis keeps that question and adds US CPI-U inflation.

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

## Sample construction

- Year comes from the official yearly file, not from a reconstructed date. Several files have missing or off-year dates:
  - 2014 dates that are present fall in February 2015; 549 rows have an empty date
  - 2015 has no date column
  - 2016 has 1,118 empty date cells and some January 2017 dates
  - 2018 has no date column
  - 2019 has several exchange-rate values, which indicates more than one collection window
  - 2020 has a quarter field; most rows are marked second quarter
- A row is kept when the published USD/m² value is present and greater than zero.
- Rows with a missing barrio stay in the citywide series.
- 2019 rental rows (`OPERACION=ALQ`, 4 rows) are excluded.
- 2014 is included. Jason's original notebook cleaned the 2014 file and then left it out of the concatenated table.
- No missing year is interpolated. Official land files exist for every year from 2001 through 2020.

## Comparability notes

The official files are one catalog series, but they are not identical surveys:

| Years | What the file contains | Comparability note |
| --- | --- | --- |
| 2001-2018 | Yearly listing extracts already used by Jason | December survey description; schemas change over time |
| 2019 | 5,006 land rows, 5,002 sales | Larger annual extract; barrio names split some older barrios, e.g. Barracas Este/Oeste |
| 2020 | 10,301 land rows with quarter | Much larger sample; no coordinates; most rows marked second quarter |

Citywide means and medians are unweighted listing averages. They are not mix-adjusted for barrio, lot size, or zoning. A change in sample composition can move the citywide average even if like-for-like prices did not.

The 2018 mean is higher than 2017 and 2019-2020. The 2018 file has 902 listings, fewer than neighboring years, and the catalog describes it as a December 2018 survey. That jump is reported as published; it is not smoothed.

## Original analysis preserved

- `TerrainPriceAnalysis.ipynb` is unchanged
- Original CSVs remain at the repository root
- Original README text is copied to `docs/original-README.md`

The original notebook used Python 3.6, `%matplotlib notebook`, and a strict `dropna()` that removed rows with any empty field. The updated analysis is a separate, current-Python pipeline.
