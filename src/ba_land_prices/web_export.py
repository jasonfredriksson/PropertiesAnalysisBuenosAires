"""Export the existing analysis tables to JSON for the web app."""

from __future__ import annotations

import json
from pathlib import Path

import pandas as pd

from ba_land_prices.analysis import barrio_yearly, citywide_yearly
from ba_land_prices.apartments import load_apartments
from ba_land_prices.barrios import OFFICIAL_BARRIOS, display_name, map_barrio
from ba_land_prices.cpi import BASE_PERIOD_LABEL, base_cpi, cpi_value, load_cpi_table
from ba_land_prices.load import load_land_listings
from ba_land_prices.paths import CONTEXT_JSON, GEO_DIR, WEB_DATA_DIR


def _records(frame: pd.DataFrame) -> list[dict]:
    clean = frame.where(pd.notna(frame), None)
    return json.loads(clean.to_json(orient="records"))


def map_barrio_yearly(listings: pd.DataFrame, cpi: pd.DataFrame) -> pd.DataFrame:
    mapped = listings.copy()
    mapped["barrio"] = mapped["barrio"].map(map_barrio)
    mapped = mapped[mapped["barrio"].notna()]
    return barrio_yearly(mapped, cpi)


def inflate_with_month(nominal: float, year: int, period: str, cpi: pd.DataFrame) -> float:
    return float(nominal) * (base_cpi(cpi) / cpi_value(cpi, year, period))


def build_context_payload(cpi: pd.DataFrame) -> dict:
    published = json.loads(CONTEXT_JSON.read_text(encoding="utf-8"))
    for item in published["land_context"]:
        cpi_info = item.get("cpi") or {}
        year = cpi_info.get("year")
        period = cpi_info.get("period")
        item["real_figures"] = {}
        if year and period:
            try:
                item["cpi_label"] = f"{cpi_info.get('label', period)} CPI-U"
                for key, value in item["figures"].items():
                    if not isinstance(value, (int, float)):
                        continue
                    # Only convert figures that belong to the source date.
                    # Earlier comparison years stay nominal in this context panel.
                    if str(year) not in key and not key.startswith(("caba_mean", "mean_", "city_")):
                        if not (
                            item["id"] == "reporte_inmobiliario_incidencia"
                            and key.startswith("2026_")
                            and "pct" not in key
                            and key != "2026_n"
                        ):
                            continue
                    if "pct" in key or key.endswith("_n") or key.endswith("_listings") or key.endswith("_ratio_2026"):
                        continue
                    item["real_figures"][key] = inflate_with_month(value, int(year), period, cpi)
            except (KeyError, ValueError):
                item["cpi_label"] = "CPI month unpublished; real values omitted"
        if item["id"] == "fmv_brokers_2026_12":
            # December 2026 CPI-U was unpublished, so real values stay omitted.
            item["real_figures"] = {}
            item["cpi_label"] = "December 2026 CPI-U unpublished; real values omitted"
    apt = published["apartment_citywide_q2_2026"]
    from ba_land_prices.apartments import quarter_average_cpi

    q_cpi = quarter_average_cpi(cpi, 2026, 2)
    apt["real_figures"] = {}
    if q_cpi:
        for key, value in apt["figures"].items():
            apt["real_figures"][key] = float(value) * (base_cpi(cpi) / q_cpi)
        apt["cpi_label"] = "Average of April-June 2026 CPI-U"
    return published


def export_web_data(output_dir: Path = WEB_DATA_DIR) -> dict[str, Path]:
    output_dir.mkdir(parents=True, exist_ok=True)
    listings = load_land_listings()
    cpi = load_cpi_table()
    yearly = citywide_yearly(listings, cpi)
    pipeline_barrios = barrio_yearly(listings, cpi)
    mapped_barrios = map_barrio_yearly(listings, cpi)
    apartments = load_apartments(cpi)

    land_payload = {
        "dollar_base": BASE_PERIOD_LABEL,
        "cpi_series": "CUUR0000SA0",
        "official_years": [int(y) for y in yearly["year"].tolist()],
        "n_listings": int(listings.shape[0]),
        "citywide": _records(yearly),
        "barrios": _records(mapped_barrios),
        "pipeline_barrios": _records(pipeline_barrios),
        "barrio_catalog": [
            {"id": barrio, "name": display_name(barrio)} for barrio in OFFICIAL_BARRIOS
        ],
        "map_notes": [
            "Official land asking prices run from 2001 through 2020.",
            "Years after 2020 have no official city land file and are left empty.",
            "2019-2020 split labels such as Barracas Este are combined into the official parent barrio for the map only.",
            "Citywide figures use every listing with a positive USD/m2, including rows with a missing barrio.",
        ],
    }
    apartment_payload = {
        "source": "IDECBA",
        "unit": "USD per m2 of apartment asking price",
        "dollar_base": BASE_PERIOD_LABEL,
        "series": _records(apartments),
        "notes": [
            "Apartment prices are context only and are not combined with land prices.",
            "A missing barrio-quarter stays missing.",
            "Real apartment prices use the average of the three monthly CPI-U values in that quarter.",
        ],
    }
    context_payload = build_context_payload(cpi)

    paths = {
        "land": output_dir / "land.json",
        "apartments": output_dir / "apartments.json",
        "context": output_dir / "context.json",
        "barrios": output_dir / "barrios.geojson",
    }
    paths["land"].write_text(json.dumps(land_payload, ensure_ascii=False), encoding="utf-8")
    paths["apartments"].write_text(json.dumps(apartment_payload, ensure_ascii=False), encoding="utf-8")
    paths["context"].write_text(json.dumps(context_payload, ensure_ascii=False), encoding="utf-8")
    geo_src = GEO_DIR / "barrios.geojson"
    paths["barrios"].write_text(geo_src.read_text(encoding="utf-8"), encoding="utf-8")
    return paths


def main() -> None:
    paths = export_web_data()
    for name, path in paths.items():
        print(f"{name}: {path}")


if __name__ == "__main__":
    main()
