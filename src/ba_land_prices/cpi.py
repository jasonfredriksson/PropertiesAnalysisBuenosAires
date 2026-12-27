"""US CPI-U helpers for converting nominal USD prices to a common dollar base."""

from __future__ import annotations

import pandas as pd

from ba_land_prices.paths import CPI_CSV

SERIES_ID = "CUUR0000SA0"
INDEX_BASE_PERIOD = "1982-84=100"
# Latest published monthly CPI-U at data retrieval on 2026-12-27.
BASE_YEAR = 2026
BASE_PERIOD = "M11"
BASE_PERIOD_LABEL = "November 2026"
ANNUAL_PERIOD = "M13"


def load_cpi_table(path=CPI_CSV) -> pd.DataFrame:
    table = pd.read_csv(path, dtype={"year": int, "period": str, "value": str})
    table["series_id"] = table["series_id"].astype(str)
    if not (table["series_id"] == SERIES_ID).all():
        raise ValueError(f"CPI snapshot must contain only {SERIES_ID}")
    return table


def _published_value(raw: str) -> float | None:
    text = str(raw).strip()
    if text in {"", "-", "X"}:
        return None
    return float(text)


def cpi_value(table: pd.DataFrame, year: int, period: str) -> float:
    match = table[(table["year"] == year) & (table["period"] == period)]
    if match.empty:
        raise KeyError(f"No CPI-U observation for {year} {period}")
    value = _published_value(match.iloc[0]["value"])
    if value is None:
        raise ValueError(
            f"CPI-U {year} {period} is unpublished and is not imputed"
        )
    return value


def annual_average_cpi(table: pd.DataFrame, year: int) -> float:
    """Return the BLS annual average (period M13). Never average months here."""
    return cpi_value(table, year, ANNUAL_PERIOD)


def base_cpi(table: pd.DataFrame) -> float:
    return cpi_value(table, BASE_YEAR, BASE_PERIOD)


def inflate_to_base(nominal_usd: float, year: int, table: pd.DataFrame) -> float:
    """Convert a yearly nominal USD amount into November 2026 dollars.

    real = nominal * (CPI_November_2026 / CPI_annual_average_year)
    """
    return float(nominal_usd) * (base_cpi(table) / annual_average_cpi(table, year))
