"""Load IDECBA apartment asking-price series by barrio.

These files measure apartments, not land. Missing published cells stay missing.
"""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from ba_land_prices.barrios import map_barrio
from ba_land_prices.cpi import base_cpi, cpi_value, load_cpi_table
from ba_land_prices.paths import APARTMENT_DIR

QUARTER_MONTHS = {
    1: ("M01", "M02", "M03"),
    2: ("M04", "M05", "M06"),
    3: ("M07", "M08", "M09"),
    4: ("M10", "M11", "M12"),
}

SERIES = {
    "2_ambientes_usados": APARTMENT_DIR / "MI_DVP_AX03.xlsx",
    "3_ambientes_usados": APARTMENT_DIR / "MI_DVP_AX04.xlsx",
}


def quarter_average_cpi(table: pd.DataFrame, year: int, quarter: int) -> float | None:
    """Average the three monthly CPI-U values in a quarter. Do not impute a missing month."""
    values = []
    for period in QUARTER_MONTHS[quarter]:
        try:
            values.append(cpi_value(table, year, period))
        except (KeyError, ValueError):
            return None
    return sum(values) / len(values)


def _parse_price(value) -> float | None:
    if value is None or (isinstance(value, float) and pd.isna(value)):
        return None
    if isinstance(value, (int, float)):
        return float(value)
    text = str(value).strip()
    if text in {"", "///", "-", "NA", "N/A"}:
        return None
    try:
        return float(text.replace(",", "."))
    except ValueError:
        return None


def _quarter_number(label: str) -> int | None:
    text = str(label).lower()
    if "1er" in text:
        return 1
    if "2do" in text:
        return 2
    if "3er" in text:
        return 3
    if "4to" in text:
        return 4
    return None


def load_apartment_series(path: Path, series_id: str) -> pd.DataFrame:
    raw = pd.read_excel(path, sheet_name=0, header=None)
    years = raw.iloc[1].tolist()
    quarters = raw.iloc[2].tolist()
    records = []
    year = None
    for col in range(1, raw.shape[1]):
        if pd.notna(years[col]):
            year = int(years[col])
        quarter = _quarter_number(quarters[col]) if pd.notna(quarters[col]) else None
        if year is None or quarter is None:
            continue
        for row in range(3, raw.shape[0]):
            barrio_raw = raw.iat[row, 0]
            if pd.isna(barrio_raw):
                continue
            barrio_text = str(barrio_raw).strip()
            if barrio_text.startswith("*") or barrio_text.startswith("/") or barrio_text.startswith("Nota") or barrio_text.startswith("Hasta") or barrio_text.startswith("Los datos") or barrio_text.startswith("La información") or barrio_text.startswith("Fuente"):
                continue
            price = _parse_price(raw.iat[row, col])
            is_total = barrio_text.lower() == "total"
            barrio = None if is_total else map_barrio(barrio_text)
            if not is_total and barrio is None:
                # Keep the published label if it cannot be mapped; the map will skip it.
                barrio = barrio_text.upper()
            records.append(
                {
                    "series_id": series_id,
                    "barrio": "CABA" if is_total else barrio,
                    "year": year,
                    "quarter": quarter,
                    "usd_per_m2": price,
                    "provisional": "*" in str(quarters[col]),
                }
            )
    return pd.DataFrame.from_records(records)


def load_apartments(cpi: pd.DataFrame | None = None) -> pd.DataFrame:
    if cpi is None:
        cpi = load_cpi_table()
    frames = [load_apartment_series(path, series_id) for series_id, path in SERIES.items()]
    table = pd.concat(frames, ignore_index=True)
    base = base_cpi(cpi)

    def real_price(row):
        if row["usd_per_m2"] is None or pd.isna(row["usd_per_m2"]):
            return None
        quarter_cpi = quarter_average_cpi(cpi, int(row["year"]), int(row["quarter"]))
        if quarter_cpi is None:
            return None
        return float(row["usd_per_m2"]) * (base / quarter_cpi)

    table["usd_per_m2_real"] = table.apply(real_price, axis=1)
    table["cpi_quarter"] = table.apply(
        lambda row: quarter_average_cpi(cpi, int(row["year"]), int(row["quarter"])),
        axis=1,
    )
    return table
