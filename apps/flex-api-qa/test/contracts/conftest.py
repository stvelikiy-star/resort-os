"""Test the shipped API modules, not the PMS application or an alternate source copy."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
BUNDLE = ROOT / "apps" / "flex-api-qa"
sys.path.insert(0, str(BUNDLE))
import app  # noqa: E402
assert Path(app.__file__).resolve().parent == BUNDLE / "app", "Wrong FLEX package"
sys.path.insert(0, str(ROOT / "scripts"))
