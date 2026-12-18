# FLEX local HTTP contracts (disposable only)

From the exact FLEX candidate checkout on a Linux workstation with an authorized local Docker daemon, PostgreSQL client, Python 3.12 and venv:

```sh
python3 -m venv /tmp/flex-http-contract-venv
/tmp/flex-http-contract-venv/bin/python -m pip install -r services/api/requirements-flex-control.txt pytest==8.3.5
/tmp/flex-http-contract-venv/bin/python scripts/marina_flex_local_http_tests.py --suite all
```

Or use `--suite control_plane`, `--suite onboarding`, `--suite catalog_admin`, `--suite partner_portal`.

The runner uses the same named migration subsets and fixture scripts as the four HTTP CI jobs, with PostgreSQL 16 and the existing pytest classes. Each suite starts its own new container on a random **loopback-only** port. It generates fixture-only credentials, checks the empty `flex_ci` database, provisions the existing non-inheriting reader/writer roles, then runs the bundled HTTP tests. It deletes only its own container. It never reads a supplied database URL or a cloud credential. Some historical CI fixtures include 0009 and simulated receipt records only inside disposable databases; this is not permission to apply 0009 to deployed QA or to enable real payments.

Prerequisites are explicit. If Docker is inaccessible or dependencies are missing, the runner refuses execution. Do not grant new permissions or reuse a live DB to work around the refusal. The runner has not yet been executed end-to-end on the current Ubuntu host. GitHub CI already verifies the underlying four HTTP suites, not the new local launcher itself.
