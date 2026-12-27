"""Yearly summaries and nominal/real price changes."""

from __future__ import annotations

import pandas as pd

from ba_land_prices.cpi import (
    BASE_PERIOD_LABEL,
    annual_average_cpi,
    inflate_to_base,
    load_cpi_table,
)


def percent_change(start: float, end: float) -> float:
    if start == 0:
        raise ValueError("Cannot compute a percent change from a zero baseline")
    return (end - start) / start * 100.0


def citywide_yearly(listings: pd.DataFrame, cpi: pd.DataFrame | None = None) -> pd.DataFrame:
    if cpi is None:
        cpi = load_cpi_table()
    grouped = (
        listings.groupby("year", as_index=False)
        .agg(
            n_listings=("usd_per_m2", "size"),
            mean_usd_per_m2=("usd_per_m2", "mean"),
            median_usd_per_m2=("usd_per_m2", "median"),
            min_usd_per_m2=("usd_per_m2", "min"),
            max_usd_per_m2=("usd_per_m2", "max"),
        )
        .sort_values("year")
        .reset_index(drop=True)
    )
    grouped["cpi_u_annual"] = grouped["year"].map(lambda year: annual_average_cpi(cpi, int(year)))
    grouped["mean_usd_per_m2_real"] = grouped.apply(
        lambda row: inflate_to_base(row["mean_usd_per_m2"], int(row["year"]), cpi),
        axis=1,
    )
    grouped["median_usd_per_m2_real"] = grouped.apply(
        lambda row: inflate_to_base(row["median_usd_per_m2"], int(row["year"]), cpi),
        axis=1,
    )
    grouped["cpi_base"] = BASE_PERIOD_LABEL
    return grouped


def barrio_yearly(listings: pd.DataFrame, cpi: pd.DataFrame | None = None) -> pd.DataFrame:
    if cpi is None:
        cpi = load_cpi_table()
    with_barrio = listings[listings["barrio"].notna()]
    grouped = (
        with_barrio.groupby(["barrio", "year"], as_index=False)
        .agg(
            n_listings=("usd_per_m2", "size"),
            mean_usd_per_m2=("usd_per_m2", "mean"),
            median_usd_per_m2=("usd_per_m2", "median"),
        )
        .sort_values(["barrio", "year"])
        .reset_index(drop=True)
    )
    grouped["mean_usd_per_m2_real"] = grouped.apply(
        lambda row: inflate_to_base(row["mean_usd_per_m2"], int(row["year"]), cpi),
        axis=1,
    )
    grouped["median_usd_per_m2_real"] = grouped.apply(
        lambda row: inflate_to_base(row["median_usd_per_m2"], int(row["year"]), cpi),
        axis=1,
    )
    return grouped


def span_changes(yearly: pd.DataFrame, start_year: int, end_year: int) -> dict:
    start = yearly.loc[yearly["year"] == start_year]
    end = yearly.loc[yearly["year"] == end_year]
    if start.empty or end.empty:
        raise KeyError(f"Missing yearly summary for {start_year} or {end_year}")
    start = start.iloc[0]
    end = end.iloc[0]
    return {
        "start_year": start_year,
        "end_year": end_year,
        "mean_nominal_start": float(start["mean_usd_per_m2"]),
        "mean_nominal_end": float(end["mean_usd_per_m2"]),
        "mean_nominal_pct": percent_change(start["mean_usd_per_m2"], end["mean_usd_per_m2"]),
        "mean_real_start": float(start["mean_usd_per_m2_real"]),
        "mean_real_end": float(end["mean_usd_per_m2_real"]),
        "mean_real_pct": percent_change(start["mean_usd_per_m2_real"], end["mean_usd_per_m2_real"]),
        "median_nominal_start": float(start["median_usd_per_m2"]),
        "median_nominal_end": float(end["median_usd_per_m2"]),
        "median_nominal_pct": percent_change(start["median_usd_per_m2"], end["median_usd_per_m2"]),
        "median_real_start": float(start["median_usd_per_m2_real"]),
        "median_real_end": float(end["median_usd_per_m2_real"]),
        "median_real_pct": percent_change(
            start["median_usd_per_m2_real"], end["median_usd_per_m2_real"]
        ),
        "n_start": int(start["n_listings"]),
        "n_end": int(end["n_listings"]),
    }
