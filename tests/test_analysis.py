from ba_land_prices.analysis import citywide_yearly, percent_change, span_changes
from ba_land_prices.cpi import load_cpi_table
from ba_land_prices.load import load_land_listings
from ba_land_prices.plots import plot_nominal_and_real


def test_percent_change():
    assert percent_change(100, 150) == 50
    assert percent_change(200, 100) == -50


def test_citywide_summary_has_nominal_and_real_columns():
    listings = load_land_listings()
    yearly = citywide_yearly(listings, load_cpi_table())
    assert list(yearly["year"]) == list(range(2001, 2021))
    assert (yearly["mean_usd_per_m2_real"] > yearly["mean_usd_per_m2"]).all()
    # 2001 dollars buy less in 2026, so the real series sits above the nominal series
    # until the base year. 2020 is still before November 2026.
    row_2001 = yearly[yearly["year"] == 2001].iloc[0]
    row_2018 = yearly[yearly["year"] == 2018].iloc[0]
    assert row_2018["mean_usd_per_m2"] > row_2001["mean_usd_per_m2"]
    changes = span_changes(yearly, 2001, 2018)
    assert changes["mean_nominal_pct"] > 0
    # Real change can differ from nominal change; both must be reported.
    assert "mean_real_pct" in changes


def test_main_chart_is_written(tmp_path):
    listings = load_land_listings()
    yearly = citywide_yearly(listings)
    path = plot_nominal_and_real(yearly, tmp_path / "chart.png")
    assert path.exists()
    assert path.stat().st_size > 1000
