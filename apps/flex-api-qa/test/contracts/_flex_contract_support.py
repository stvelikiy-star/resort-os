"""Fail closed before any HTTP contract opens a PostgreSQL pool."""
from urllib.parse import urlsplit
import os
import pytest

RUNTIMES = {
    "flex_catalog_runtime_ci", "flex_runtime_ci", "flex_partner_runtime_ci",
}


def validate_disposable(config, owner_required=False):
    if config.get("FLEX_DISPOSABLE_HTTP_TESTS") != "1":
        raise ValueError("Set FLEX_DISPOSABLE_HTTP_TESTS=1 only after preparing the disposable PostgreSQL fixture.")
    def check(name, roles):
        raw = config.get(name, "")
        try:
            u = urlsplit(raw)
            port = u.port or 5432
            valid = (
                u.scheme in {"postgresql", "postgres"}
                and u.hostname in {"localhost", "127.0.0.1", "::1"}
                and u.username in roles and u.path == "/flex_ci"
                and not u.query and not u.fragment
            )
        except (TypeError, ValueError):
            valid = False
        if not valid:
            raise ValueError(f"{name} must refer to a prepared local flex_ci fixture with the expected CI role.")
        return (u.hostname, port)
    target = check("FLEX_DATABASE_URL", RUNTIMES)
    if owner_required or config.get("FLEX_TEST_DB_OWNER_URL"):
        if check("FLEX_TEST_DB_OWNER_URL", {"flex_ci"}) != target:
            raise ValueError("Fixture owner and runtime must use the same local database endpoint.")


def require_disposable(owner_required=False):
    try:
        validate_disposable(os.environ, owner_required)
    except ValueError as exc:
        pytest.fail(str(exc), pytrace=False)
