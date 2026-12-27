"""Load official Buenos Aires land asking-price listings.

The original 2001-2018 CSVs stay at the repository root so Jason's notebook
still runs. Official 2019 and 2020 files live under data/land/.
"""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from ba_land_prices.paths import NEW_LAND_DIR, ORIGINAL_CSV_DIR

ORIGINAL_YEARS = list(range(2001, 2019))
EXTENDED_YEARS = [2019, 2020]
ALL_YEARS = ORIGINAL_YEARS + EXTENDED_YEARS

BARRIO_ALIASES = {
    "NUNEZ": "NUÑEZ",
    "NU?EZ": "NUÑEZ",
    "NU?ÆEZ": "NUÑEZ",
    "NUÃ‘EZ": "NUÑEZ",
    "NU├æEZ": "NUÑEZ",
    "GOGHLAND": "COGHLAN",
    "PARQUE AVELLANED": "PARQUE AVELLANEDA",
    "PARQUE AVELLANEDAA": "PARQUE AVELLANEDA",
    "VILLA GRAL. MITRE": "VILLA GENERAL MITRE",
    "VILLA GRAL. MITR": "VILLA GENERAL MITRE",
    "VILLA GRAL MITRE": "VILLA GENERAL MITRE",
    "VILLA PUYRREDON": "VILLA PUEYRREDON",
    "VERSALLES": "VERSAILLES",
    "MONSERRAT": "MONTSERRAT",
    "SARSFIELD": "VELEZ SARSFIELD",
    "VELEZ SARFIELD": "VELEZ SARSFIELD",
    "COLGIALES": "COLEGIALES",
}


def parse_number(value) -> float | None:
    """Parse a published numeric field. Empty or non-numeric values stay missing."""
    if value is None or (isinstance(value, float) and pd.isna(value)):
        return None
    text = str(value).strip()
    if text == "" or text.upper() in {"#VALUE!", "NA", "N/A", "NAN", "NONE"}:
        return None
    if "," in text and "." in text:
        # Keep the right-most separator as the decimal mark.
        if text.rfind(",") > text.rfind("."):
            text = text.replace(".", "").replace(",", ".")
        else:
            text = text.replace(",", "")
    elif "," in text:
        text = text.replace(",", ".")
    try:
        return float(text)
    except ValueError:
        return None


def normalize_barrio(name) -> str | None:
    if name is None or (isinstance(name, float) and pd.isna(name)):
        return None
    text = str(name).strip().upper()
    if not text:
        return None
    return BARRIO_ALIASES.get(text, text)


def _read_csv(path: Path) -> pd.DataFrame:
    last_error = None
    for encoding in ("utf-8", "latin-1"):
        try:
            with path.open("r", encoding=encoding) as handle:
                header = handle.readline()
            delimiter = ";" if header.count(";") > header.count(",") else ","
            return pd.read_csv(path, sep=delimiter, encoding=encoding)
        except UnicodeDecodeError as exc:
            last_error = exc
    raise last_error


def _column(df: pd.DataFrame, *candidates: str) -> str:
    lower = {str(col).strip().lower(): col for col in df.columns}
    for name in candidates:
        if name.lower() in lower:
            return lower[name.lower()]
    raise KeyError(f"None of {candidates} found in columns {list(df.columns)}")


def _standard_frame(
    df: pd.DataFrame,
    year: int,
    source_file: str,
    barrio_col: str,
    price_col: str,
    m2_col: str | None,
) -> pd.DataFrame:
    out = pd.DataFrame(
        {
            "year": year,
            "barrio": df[barrio_col].map(normalize_barrio),
            "usd_per_m2": df[price_col].map(parse_number),
            "m2": df[m2_col].map(parse_number) if m2_col else pd.NA,
            "source_file": source_file,
        }
    )
    return out


def load_original_year(year: int, directory: Path = ORIGINAL_CSV_DIR) -> pd.DataFrame:
    path = directory / f"precio-de-terrenos-{year}.csv"
    raw = _read_csv(path)
    barrio_col = _column(raw, "barrio", "barrios")
    price_col = _column(raw, "u_s_m2", "preciousdm")
    m2_col = _column(raw, "m2", "m2total")
    frame = _standard_frame(raw, year, path.name, barrio_col, price_col, m2_col)
    frame["source_dataset"] = "caba_terrenos_valor_oferta_2001_2018"
    return frame


def load_2019(directory: Path = NEW_LAND_DIR) -> pd.DataFrame:
    path = directory / "Terrenos-en-venta-2019.csv"
    raw = _read_csv(path)
    # Keep sale listings of land only. Four rental rows are excluded.
    tipo = raw[_column(raw, "tipo")].astype(str).str.upper().str.strip()
    operacion = raw[_column(raw, "operacion")].astype(str).str.upper().str.strip()
    raw = raw[(tipo == "TERRENO") & (operacion == "VTA")].copy()
    frame = _standard_frame(
        raw,
        2019,
        path.name,
        _column(raw, "barrios", "barrio"),
        _column(raw, "preciousdm"),
        _column(raw, "m2total"),
    )
    frame["source_dataset"] = "caba_terrenos_valor_oferta_2019"
    return frame


def load_2020(directory: Path = NEW_LAND_DIR) -> pd.DataFrame:
    path = directory / "Terrenos-en-venta-2020.csv"
    raw = _read_csv(path)
    frame = _standard_frame(
        raw,
        2020,
        path.name,
        _column(raw, "barrio", "barrios"),
        _column(raw, "dolarm2"),
        _column(raw, "propiedads"),
    )
    frame["source_dataset"] = "caba_terrenos_valor_oferta_2020"
    frame["trimestre"] = raw[_column(raw, "trimestre_")].astype(str).str.strip()
    return frame


def clean_listings(frame: pd.DataFrame) -> pd.DataFrame:
    """Drop rows that lack a usable asking price per m2. Do not fill gaps."""
    cleaned = frame.copy()
    cleaned = cleaned[cleaned["usd_per_m2"].notna()]
    cleaned = cleaned[cleaned["usd_per_m2"] > 0]
    # Keep rows with a missing barrio in the citywide series. Barrio summaries
    # drop those rows later rather than discarding a published asking price.
    return cleaned.reset_index(drop=True)


def load_land_listings(include_extended: bool = True) -> pd.DataFrame:
    frames = [load_original_year(year) for year in ORIGINAL_YEARS]
    if include_extended:
        frames.extend([load_2019(), load_2020()])
    combined = pd.concat(frames, ignore_index=True)
    return clean_listings(combined)
