"""Create the updated analysis notebook from the tested package."""

from pathlib import Path

import nbformat as nbf

NOTEBOOK = Path(__file__).resolve().parents[1] / "notebooks" / "updated_land_price_analysis.ipynb"


def markdown(text: str):
    return nbf.v4.new_markdown_cell(text)


def code(text: str):
    return nbf.v4.new_code_cell(text)


def main() -> None:
    nb = nbf.v4.new_notebook()
    nb.metadata["kernelspec"] = {
        "display_name": "Python 3",
        "language": "python",
        "name": "python3",
    }
    nb.cells = [
        markdown(
            "# Updated Buenos Aires land price analysis\n\n"
            "This notebook extends Jason Fredriksson's 2001-2018 analysis with the "
            "latest official city land listings (2019-2020) and converts prices to "
            "November 2026 dollars using BLS CPI-U.\n\n"
            "The original notebook is unchanged: `TerrainPriceAnalysis.ipynb`."
        ),
        code(
            "from pathlib import Path\n"
            "import sys\n\n"
            "ROOT = Path.cwd() if (Path.cwd() / 'src').exists() else Path.cwd().parent\n"
            "sys.path.insert(0, str(ROOT / 'src'))\n\n"
            "from ba_land_prices.analysis import barrio_yearly, citywide_yearly, span_changes\n"
            "from ba_land_prices.cpi import BASE_PERIOD_LABEL, load_cpi_table\n"
            "from ba_land_prices.load import load_land_listings\n"
            "from ba_land_prices.plots import plot_barrio, plot_nominal_and_real\n"
            "from IPython.display import Image, display\n"
            "import pandas as pd"
        ),
        markdown(
            "## Sources\n\n"
            "- Land asking prices: Buenos Aires open data, *Terrenos: Valor de Oferta*\n"
            "- Inflation: BLS CPI-U `CUUR0000SA0`, index base 1982-84=100\n"
            "- Dollar base: November 2026 = 336.040\n"
            "- See `docs/SOURCES.md` and `docs/METHODOLOGY.md`"
        ),
        code(
            "listings = load_land_listings()\n"
            "cpi = load_cpi_table()\n"
            "yearly = citywide_yearly(listings, cpi)\n"
            "yearly"
        ),
        markdown("## Nominal and inflation-adjusted citywide prices"),
        code(
            "chart = ROOT / 'outputs' / 'nominal_vs_real_usd_m2.png'\n"
            "plot_nominal_and_real(yearly, chart)\n"
            "display(Image(filename=str(chart)))"
        ),
        markdown(
            "## Changes in nominal USD and in November 2026 dollars\n\n"
            "The original 2001-2018 window is reported separately from the 2019-2020 extension."
        ),
        code(
            "rows = []\n"
            "for start, end in ((2001, 2018), (2001, 2020), (2018, 2020)):\n"
            "    change = span_changes(yearly, start, end)\n"
            "    rows.append({\n"
            "        'span': f'{start}-{end}',\n"
            "        'mean_nominal_pct': round(change['mean_nominal_pct'], 1),\n"
            "        'mean_real_pct': round(change['mean_real_pct'], 1),\n"
            "        'median_nominal_pct': round(change['median_nominal_pct'], 1),\n"
            "        'median_real_pct': round(change['median_real_pct'], 1),\n"
            "        'mean_nominal_start': round(change['mean_nominal_start'], 1),\n"
            "        'mean_nominal_end': round(change['mean_nominal_end'], 1),\n"
            "        'mean_real_start': round(change['mean_real_start'], 1),\n"
            "        'mean_real_end': round(change['mean_real_end'], 1),\n"
            "    })\n"
            "pd.DataFrame(rows)"
        ),
        markdown(
            "## Palermo example\n\n"
            "The original notebook plotted each barrio in nominal USD. "
            "The same neighborhood can now be read in today's dollars."
        ),
        code(
            "barrios = barrio_yearly(listings, cpi)\n"
            "palermo_chart = ROOT / 'outputs' / 'palermo_nominal_vs_real.png'\n"
            "plot_barrio(barrios, 'PALERMO', palermo_chart)\n"
            "display(Image(filename=str(palermo_chart)))\n"
            "barrios[barrios['barrio'] == 'PALERMO']"
        ),
        markdown(
            "## Limitations\n\n"
            "- Official listing-level land files currently stop at 2020.\n"
            "- 2019 and 2020 samples are larger and not identical in design to the earlier yearly files.\n"
            "- Citywide averages are not mix-adjusted for barrio or lot size.\n"
            "- Apartment prices are a different series and are not included here.\n"
            "- Real prices use annual-average CPI for each listing year and a November 2026 dollar base."
        ),
    ]
    NOTEBOOK.parent.mkdir(parents=True, exist_ok=True)
    nbf.write(nb, NOTEBOOK)
    print(f"wrote {NOTEBOOK}")


if __name__ == "__main__":
    main()
