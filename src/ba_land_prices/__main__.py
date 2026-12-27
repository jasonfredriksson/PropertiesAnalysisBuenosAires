"""Run the updated analysis and write tables, charts, and a short summary."""

from __future__ import annotations

import json

from ba_land_prices.analysis import barrio_yearly, citywide_yearly, span_changes
from ba_land_prices.cpi import BASE_PERIOD_LABEL, load_cpi_table
from ba_land_prices.load import load_land_listings
from ba_land_prices.paths import OUTPUT_DIR
from ba_land_prices.plots import plot_barrio, plot_nominal_and_real


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    listings = load_land_listings()
    cpi = load_cpi_table()
    yearly = citywide_yearly(listings, cpi)
    barrios = barrio_yearly(listings, cpi)

    yearly.to_csv(OUTPUT_DIR / "citywide_yearly.csv", index=False)
    barrios.to_csv(OUTPUT_DIR / "barrio_yearly.csv", index=False)
    plot_nominal_and_real(yearly, OUTPUT_DIR / "nominal_vs_real_usd_m2.png")
    plot_barrio(barrios, "PALERMO", OUTPUT_DIR / "palermo_nominal_vs_real.png")

    summary = {
        "cpi_series": "CUUR0000SA0",
        "cpi_index_base": "1982-84=100",
        "dollar_base": BASE_PERIOD_LABEL,
        "years": [int(y) for y in yearly["year"].tolist()],
        "n_listings": int(listings.shape[0]),
        "change_2001_2018": span_changes(yearly, 2001, 2018),
        "change_2001_2020": span_changes(yearly, 2001, 2020),
        "change_2018_2020": span_changes(yearly, 2018, 2020),
        "yearly": yearly.to_dict(orient="records"),
    }
    (OUTPUT_DIR / "summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")

    print("Updated Buenos Aires land price analysis")
    print(f"Listings used: {summary['n_listings']}")
    print(f"Years: {summary['years'][0]}-{summary['years'][-1]}")
    print(f"Dollar base: {BASE_PERIOD_LABEL} CPI-U")
    for label, key in (
        ("2001 to 2018", "change_2001_2018"),
        ("2001 to 2020", "change_2001_2020"),
        ("2018 to 2020", "change_2018_2020"),
    ):
        change = summary[key]
        print(
            f"{label}: mean nominal {change['mean_nominal_pct']:.1f}% "
            f"({change['mean_nominal_start']:.1f} -> {change['mean_nominal_end']:.1f}); "
            f"mean real {change['mean_real_pct']:.1f}% "
            f"({change['mean_real_start']:.1f} -> {change['mean_real_end']:.1f})"
        )


if __name__ == "__main__":
    main()
