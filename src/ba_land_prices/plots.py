"""Charts for nominal and inflation-adjusted land asking prices."""

from __future__ import annotations

from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd

from ba_land_prices.cpi import BASE_PERIOD_LABEL


def plot_nominal_and_real(yearly: pd.DataFrame, path: Path) -> Path:
    fig, ax = plt.subplots(figsize=(11, 6.5))
    ax.plot(
        yearly["year"],
        yearly["mean_usd_per_m2"],
        marker="o",
        linewidth=2,
        label="Mean asking price, nominal USD/m²",
    )
    ax.plot(
        yearly["year"],
        yearly["mean_usd_per_m2_real"],
        marker="s",
        linewidth=2,
        label=f"Mean asking price, {BASE_PERIOD_LABEL} USD/m²",
    )
    ax.plot(
        yearly["year"],
        yearly["median_usd_per_m2"],
        marker="o",
        linestyle="--",
        linewidth=1.5,
        label="Median asking price, nominal USD/m²",
    )
    ax.plot(
        yearly["year"],
        yearly["median_usd_per_m2_real"],
        marker="s",
        linestyle="--",
        linewidth=1.5,
        label=f"Median asking price, {BASE_PERIOD_LABEL} USD/m²",
    )
    ax.set_title(
        "Buenos Aires land asking prices, 2001-2020\n"
        f"Nominal USD and CPI-U adjusted to {BASE_PERIOD_LABEL} dollars"
    )
    ax.set_xlabel("Year of official listing file")
    ax.set_ylabel("USD per square meter")
    ax.set_xticks(list(yearly["year"]))
    ax.tick_params(axis="x", rotation=45)
    ax.grid(True, axis="y", alpha=0.35)
    ax.legend(loc="upper left")
    fig.tight_layout()
    path.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(path, dpi=140)
    plt.close(fig)
    return path


def plot_barrio(barrio_table: pd.DataFrame, barrio: str, path: Path) -> Path:
    subset = barrio_table[barrio_table["barrio"] == barrio].sort_values("year")
    if subset.empty:
        raise KeyError(f"No yearly rows for barrio {barrio}")
    fig, ax = plt.subplots(figsize=(10, 6))
    ax.plot(
        subset["year"],
        subset["mean_usd_per_m2"],
        marker="o",
        label="Mean nominal USD/m²",
    )
    ax.plot(
        subset["year"],
        subset["mean_usd_per_m2_real"],
        marker="s",
        label=f"Mean {BASE_PERIOD_LABEL} USD/m²",
    )
    ax.set_title(f"{barrio}: land asking price per m²")
    ax.set_xlabel("Year of official listing file")
    ax.set_ylabel("USD per square meter")
    ax.grid(True, axis="y", alpha=0.35)
    ax.legend()
    fig.tight_layout()
    path.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(path, dpi=140)
    plt.close(fig)
    return path
