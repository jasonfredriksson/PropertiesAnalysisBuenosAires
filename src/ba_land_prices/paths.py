"""Project paths. All loaders resolve files from the repository root."""

from pathlib import Path

PACKAGE_DIR = Path(__file__).resolve().parent
REPO_ROOT = PACKAGE_DIR.parent.parent

ORIGINAL_CSV_DIR = REPO_ROOT
NEW_LAND_DIR = REPO_ROOT / "data" / "land"
CPI_CSV = REPO_ROOT / "data" / "cpi" / "cuur0000sa0_cpi_u.csv"
OUTPUT_DIR = REPO_ROOT / "outputs"
