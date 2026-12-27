import json

import pandas as pd
import pytest

from ba_land_prices.analysis import citywide_yearly
from ba_land_prices.apartments import load_apartments, quarter_average_cpi
from ba_land_prices.barrios import map_barrio
from ba_land_prices.cpi import load_cpi_table
from ba_land_prices.load import load_land_listings
from ba_land_prices.web_export import export_web_data, map_barrio_yearly


def test_map_aliases_cover_split_and_encoding_labels():
    assert map_barrio("BARRACAS ESTE") == "BARRACAS"
    assert map_barrio("FLORES NORTE") == "FLORES"
    assert map_barrio("VILLA DEVOTO SUR") == "VILLA DEVOTO"
    assert map_barrio("VERSAILLES") == "VERSALLES"
    assert map_barrio("VILLA GENERAL MITRE") == "VILLA GRAL. MITRE"
    assert map_barrio("NUÑEZ") == "NUÑEZ"
    assert map_barrio("NOT A BARRIO") is None


def test_web_citywide_matches_existing_analysis(tmp_path):
    paths = export_web_data(tmp_path)
    land = json.loads(paths["land"].read_text(encoding="utf-8"))
    yearly = citywide_yearly(load_land_listings(), load_cpi_table())
    assert land["n_listings"] == 39669
    assert land["official_years"] == list(range(2001, 2021))
    assert 2021 not in land["official_years"]
    exported = pd.DataFrame(land["citywide"])
    pd.testing.assert_series_equal(
        exported["mean_usd_per_m2"].round(8),
        yearly["mean_usd_per_m2"].round(8),
        check_names=False,
    )
    palermo_2020 = next(
        row for row in land["barrios"] if row["barrio"] == "PALERMO" and row["year"] == 2020
    )
    assert palermo_2020["n_listings"] > 0
    assert palermo_2020["mean_usd_per_m2_real"] > palermo_2020["mean_usd_per_m2"]


def test_map_series_covers_official_polygons():
    listings = load_land_listings()
    mapped = map_barrio_yearly(listings, load_cpi_table())
    assert set(mapped["barrio"]).issubset(
        {
            "AGRONOMIA",
            "ALMAGRO",
            "BALVANERA",
            "BARRACAS",
            "BELGRANO",
            "BOCA",
            "BOEDO",
            "CABALLITO",
            "CHACARITA",
            "COGHLAN",
            "COLEGIALES",
            "CONSTITUCION",
            "FLORES",
            "FLORESTA",
            "LINIERS",
            "MATADEROS",
            "MONSERRAT",
            "MONTE CASTRO",
            "NUEVA POMPEYA",
            "NUÑEZ",
            "PALERMO",
            "PARQUE AVELLANEDA",
            "PARQUE CHACABUCO",
            "PARQUE CHAS",
            "PARQUE PATRICIOS",
            "PATERNAL",
            "PUERTO MADERO",
            "RECOLETA",
            "RETIRO",
            "SAAVEDRA",
            "SAN CRISTOBAL",
            "SAN NICOLAS",
            "SAN TELMO",
            "VELEZ SARSFIELD",
            "VERSALLES",
            "VILLA CRESPO",
            "VILLA DEL PARQUE",
            "VILLA DEVOTO",
            "VILLA GRAL. MITRE",
            "VILLA LUGANO",
            "VILLA LURO",
            "VILLA ORTUZAR",
            "VILLA PUEYRREDON",
            "VILLA REAL",
            "VILLA RIACHUELO",
            "VILLA SANTA RITA",
            "VILLA SOLDATI",
            "VILLA URQUIZA",
        }
    )


def test_apartment_q2_2026_matches_published_idecba_total():
    table = load_apartments()
    city = table[
        (table["series_id"] == "2_ambientes_usados")
        & (table["barrio"] == "CABA")
        & (table["year"] == 2026)
        & (table["quarter"] == 2)
    ].iloc[0]
    palermo = table[
        (table["series_id"] == "2_ambientes_usados")
        & (table["barrio"] == "PALERMO")
        & (table["year"] == 2026)
        & (table["quarter"] == 2)
    ].iloc[0]
    assert city["usd_per_m2"] == pytest.approx(2343.165948211593)
    assert palermo["usd_per_m2"] == pytest.approx(3118.0365393383063)
    assert city["usd_per_m2_real"] > city["usd_per_m2"]


def test_missing_apartment_cells_stay_missing():
    table = load_apartments()
    missing = table[table["usd_per_m2"].isna()]
    assert not missing.empty
    assert missing["usd_per_m2_real"].isna().all()


def test_quarter_cpi_does_not_impute_october_2025():
    table = load_cpi_table()
    assert quarter_average_cpi(table, 2025, 4) is None
    assert quarter_average_cpi(table, 2026, 2) == pytest.approx((333.020 + 335.123 + 333.952) / 3)
