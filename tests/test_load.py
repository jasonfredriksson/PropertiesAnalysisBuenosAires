import pandas as pd

from ba_land_prices.load import (
    ALL_YEARS,
    load_2019,
    load_2020,
    load_land_listings,
    load_original_year,
    parse_number,
)


def test_parse_number_accepts_comma_and_dot_decimals():
    assert parse_number("1521,7") == 1521.7
    assert parse_number("973.3") == 973.3
    assert parse_number("#VALUE!") is None
    assert parse_number("") is None


def test_original_years_load_and_2014_is_kept():
    listings = load_land_listings(include_extended=False)
    assert sorted(listings["year"].unique()) == list(range(2001, 2019))
    assert (listings["year"] == 2014).any()
    y2016 = load_original_year(2016)
    assert y2016["usd_per_m2"].notna().all()
    assert y2016["usd_per_m2"].median() > 1000
    # 2015 has published prices with a missing barrio; those prices stay in the citywide series.
    assert (listings["year"] == 2015).sum() == 1165


def test_2019_keeps_land_sales_only():
    raw = load_2019()
    assert set(raw["year"]) == {2019}
    assert raw["usd_per_m2"].min() > 0
    # Four rental rows exist in the official file and must not enter the sale series.
    assert len(raw) == 5002


def test_2020_uses_published_dollar_per_m2():
    raw = load_2020()
    assert set(raw["year"]) == {2020}
    assert len(raw) == 10301
    assert "trimestre" in raw.columns
    assert set(raw["trimestre"]) <= {"PRIMER", "SEGUNDO", "TERCER", "CUARTO"}


def test_combined_series_covers_2001_through_2020_without_invented_years():
    listings = load_land_listings()
    years = sorted(listings["year"].unique())
    assert years == ALL_YEARS
    assert 2021 not in years
    assert listings["usd_per_m2"].isna().sum() == 0
