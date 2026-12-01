"""The database guard must reject cloud, PMS and privileged runtime targets."""
import pytest
from _flex_contract_support import validate_disposable

LOCAL = "postgresql://flex_runtime_ci:fixture@localhost:5432/flex_ci"


@pytest.mark.parametrize("dsn", [
    "", "postgresql://flex_runtime_ci:fixture@branch.neon.tech/flex_ci",
    "postgresql://flex_ci:fixture@localhost/flex_ci",
    "postgresql://flex_runtime_ci:fixture@localhost/pms",
    "postgresql://flex_runtime_ci:fixture@localhost/flex_ci?host=remote.example",
    "postgresql://flex_runtime_ci:fixture@localhost:bad/flex_ci",
])
def test_invalid_target(dsn):
    with pytest.raises(ValueError, match="FLEX_DATABASE_URL"):
        validate_disposable({"FLEX_DISPOSABLE_HTTP_TESTS":"1","FLEX_DATABASE_URL":dsn})


def test_explicit_opt_in_required():
    with pytest.raises(ValueError, match="FLEX_DISPOSABLE_HTTP_TESTS"):
        validate_disposable({"FLEX_DATABASE_URL": LOCAL})


def test_owner_scope():
    config={"FLEX_DISPOSABLE_HTTP_TESTS":"1","FLEX_DATABASE_URL":LOCAL}
    with pytest.raises(ValueError, match="FLEX_TEST_DB_OWNER_URL"):
        validate_disposable(config, owner_required=True)
    with pytest.raises(ValueError, match="same local database"):
        validate_disposable({**config,"FLEX_TEST_DB_OWNER_URL":"postgresql://flex_ci:fixture@localhost:5433/flex_ci"}, owner_required=True)
    validate_disposable({**config,"FLEX_TEST_DB_OWNER_URL":"postgresql://flex_ci:fixture@localhost:5432/flex_ci"}, owner_required=True)


def test_local_nonprivileged_runtime():
    validate_disposable({"FLEX_DISPOSABLE_HTTP_TESTS":"1","FLEX_DATABASE_URL":LOCAL})
