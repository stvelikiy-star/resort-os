#!/usr/bin/env python3
"""Reproduce FLEX HTTP contracts on a new local PostgreSQL 16 container.

Use a Python virtual environment with the pinned FLEX dependencies and pytest.
No existing database is accepted. No remote Docker context or cloud URL is used.
Each suite receives a fresh isolated database; only containers created here are removed.
"""
from __future__ import annotations

import argparse
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
SQL = ROOT / "docs" / "flex" / "sql"
SCRIPTS = ROOT / "scripts"
TESTS = ROOT / "apps" / "flex-api-qa" / "test" / "contracts"
DOCKER = ["docker", "--host", "unix:///var/run/docker.sock"]

SUITES = {
    "control_plane": {
        "migrations": [1, 2, 3],
        "fixtures": ["rls_isolation_contract", "price_version_sql_test"],
        "runtime": "flex_runtime_ci",
        "roles": ["flex_hotel_reader", "flex_identity_reader", "flex_platform_admin_reader"],
    },
    "onboarding": {
        "migrations": [1, 2, 3, 4, 5, 14],
        "fixtures": ["rls_isolation_contract", "onboarding_rls_contract"],
        "runtime": "flex_runtime_ci",
        "roles": ["flex_hotel_reader", "flex_identity_reader", "flex_platform_admin_reader", "flex_onboarding_writer"],
    },
    "catalog_admin": {
        # Historical CI schema only: 0009 may exist in this throwaway fixture.
        # This is NOT the frozen migration runner for a deployed database.
        "migrations": list(range(1, 44)),
        "fixtures": ["catalog_draft_sql_contract", "tariff_package_sql_contract", "rls_isolation_contract"],
        "runtime": "flex_catalog_runtime_ci",
        "roles": ["flex_hotel_reader", "flex_identity_reader", "flex_platform_admin_reader",
                  "flex_catalog_draft_writer", "flex_customer_acceptance_writer",
                  "flex_super_admin_identity_reader", "flex_super_admin_access_writer"],
    },
    "partner_portal": {
        "migrations": list(range(1, 12)) + [27, 28, 29, 30, 31, 34, 35, 36],
        "fixtures": ["rls_isolation_contract", "qa_settlement_fixture", "partner_earnings_sql_contract"],
        "runtime": "flex_partner_runtime_ci",
        "roles": ["flex_identity_reader", "flex_hotel_reader", "flex_platform_admin_reader",
                  "flex_agent_statement_reader", "flex_investor_statement_reader", "flex_platform_statement_reader"],
    },
}


def isolated_env():
    # Do not inherit application credentials, DSNs, provider tokens or PG options.
    return {key: os.environ[key] for key in ("PATH", "HOME", "LANG", "LC_ALL", "TMPDIR", "SYSTEMROOT")
            if key in os.environ}


def run(args, env, *, capture=False, input_text=None, timeout=120):
    return subprocess.run(args, cwd=ROOT, env=env, input=input_text, text=True,
                          capture_output=capture, timeout=timeout, check=True)


def migration_paths(numbers):
    for number in numbers:
        matches = sorted(SQL.glob(f"{number:04d}_*.sql"))
        if len(matches) != 1:
            raise RuntimeError(f"Expected exactly one migration for {number:04d}")
        yield matches[0]


def exercise(name, clean):
    spec = SUITES[name]
    owner_password, runtime_password = secrets.token_hex(24), secrets.token_hex(24)
    # All values are created solely for this container and discarded at cleanup.
    container_name = "flex-http-contract-" + secrets.token_hex(8)
    container_id = None
    docker_env = dict(clean, POSTGRES_PASSWORD=owner_password)
    try:
        container_id = run(DOCKER + ["run", "--rm", "-d", "--name", container_name,
            "--label", "marina.flex.local-contract=true", "--publish", "127.0.0.1::5432",
            "-e", "POSTGRES_DB=flex_ci", "-e", "POSTGRES_USER=flex_ci",
            "-e", "POSTGRES_PASSWORD", "postgres:16"], docker_env, capture=True).stdout.strip()
        if len(container_id) != 64 or any(c not in "0123456789abcdef" for c in container_id):
            raise RuntimeError("Unexpected Docker container identifier")
        port_output = run(DOCKER + ["port", container_id, "5432/tcp"], clean, capture=True).stdout.strip()
        if not port_output.startswith("127.0.0.1:") or not port_output.split(":")[-1].isdigit():
            raise RuntimeError("Refusing a non-loopback container port")
        port = int(port_output.split(":")[-1])
        db_env = dict(clean, PGHOST="127.0.0.1", PGPORT=str(port), PGDATABASE="flex_ci",
                      PGUSER="flex_ci", PGPASSWORD=owner_password, PGCONNECT_TIMEOUT="2")
        psql = ["psql", "-X", "-w", "-v", "ON_ERROR_STOP=1"]
        for _ in range(45):
            probe = subprocess.run(psql + ["-Atqc", "SELECT 1"], env=db_env, cwd=ROOT,
                                   capture_output=True, text=True, timeout=4)
            if probe.returncode == 0 and probe.stdout.strip() == "1":
                break
            time.sleep(1)
        else:
            raise RuntimeError("New local PostgreSQL did not become ready")

        run(psql + ["-f", str(SCRIPTS / "marina_flex_qa_db_preflight.sql")], db_env)
        for file in migration_paths(spec["migrations"]):
            run(psql + ["-f", str(file)], db_env)
        for fixture in spec["fixtures"]:
            run(psql + ["-f", str(SCRIPTS / f"marina_flex_{fixture}.sql")], db_env)
        role = spec["runtime"]
        role_list = ",".join(spec["roles"])
        # Role identifiers are constants from SUITES; generated passwords are hex.
        provision = (
            f"CREATE ROLE {role} LOGIN PASSWORD '{runtime_password}' "
            "NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;\n"
            f"GRANT {role_list} TO {role} WITH INHERIT FALSE, SET TRUE;\n"
            f"SELECT 1 / CASE WHEN NOT pg_has_role('{role}','flex_platform_admin_reader','USAGE') THEN 1 ELSE 0 END;\n"
        )
        run(psql, db_env, input_text=provision, capture=True)
        test_env = dict(clean, FLEX_DISPOSABLE_HTTP_TESTS="1", FLEX_ENVIRONMENT="qa",
            FLEX_ENABLE_QA_CATALOG_DRAFTS="true" if name == "catalog_admin" else "false",
            FLEX_DATABASE_URL=f"postgresql://{role}:{runtime_password}@127.0.0.1:{port}/flex_ci",
            FLEX_TEST_DB_OWNER_URL=f"postgresql://flex_ci:{owner_password}@127.0.0.1:{port}/flex_ci")
        run([sys.executable, "-m", "pytest", "-q", str(TESTS / f"test_{name}.py")], test_env, timeout=180)
        print(f"PASS local disposable HTTP: {name}", flush=True)
    finally:
        # Never prune Docker or remove existing containers; target our returned ID only.
        if container_id and len(container_id) == 64 and all(c in "0123456789abcdef" for c in container_id):
            cleanup = subprocess.run(DOCKER + ["rm", "-f", container_id], cwd=ROOT, env=clean,
                                     capture_output=True, text=True, timeout=30)
            if cleanup.returncode:
                print("WARNING: local fixture cleanup failed; inspect container " + container_name, file=sys.stderr)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--suite", choices=["all", *SUITES], default="all")
    args = parser.parse_args()
    for command in ("docker", "psql"):
        if not shutil.which(command):
            parser.error(f"Required local command unavailable: {command}")
    clean = isolated_env()
    try:
        run(DOCKER + ["info", "--format", "{{.ServerVersion}}"], clean, capture=True, timeout=15)
    except (subprocess.SubprocessError, OSError):
        parser.error("Local Docker is unavailable to this user. Do not change system permissions or use a remote context.")
    try:
        run([sys.executable, "-c", "import pytest, asyncpg, fastapi, jwt, httpx, cryptography"], clean, capture=True)
    except subprocess.CalledProcessError:
        parser.error("Use a dedicated venv with requirements-flex-control.txt and pytest==8.3.5.")
    names = list(SUITES) if args.suite == "all" else [args.suite]
    for name in names:
        exercise(name, clean)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
