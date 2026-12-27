import pandas as pd
import pytest

from ba_land_prices.cpi import (
    BASE_PERIOD,
    BASE_YEAR,
    annual_average_cpi,
    base_cpi,
    cpi_value,
    inflate_to_base,
    load_cpi_table,
)


def test_snapshot_contains_bls_series_only():
    table = load_cpi_table()
    assert set(table["series_id"]) == {"CUUR0000SA0"}
    assert annual_average_cpi(table, 2001) == pytest.approx(177.1)
    assert annual_average_cpi(table, 2018) == pytest.approx(251.107)
    assert annual_average_cpi(table, 2020) == pytest.approx(258.811)
    assert base_cpi(table) == pytest.approx(336.040)
    assert BASE_YEAR == 2026
    assert BASE_PERIOD == "M11"


def test_october_2025_is_unpublished_and_not_imputed():
    table = load_cpi_table()
    with pytest.raises(ValueError, match="unpublished"):
        cpi_value(table, 2025, "M10")


def test_inflation_adjustment_uses_annual_cpi_and_november_2026_base():
    table = load_cpi_table()
    real = inflate_to_base(100.0, 2001, table)
    expected = 100.0 * (336.040 / 177.1)
    assert real == pytest.approx(expected)


def test_missing_cpi_year_is_not_interpolated():
    table = load_cpi_table()
    with pytest.raises(KeyError):
        annual_average_cpi(table, 1999)
