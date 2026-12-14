"""Existing FLEX API wiring and least-privilege fail-closed guards."""
import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from fastapi.testclient import TestClient
from index import app, qa_dsn, _CHECK_SQL


class NeonProbePolicy(unittest.TestCase):
    def test_deployed_flex_modules_match_single_source_of_truth(self):
        """No independent copy of commercial logic is allowed to drift."""
        root = Path(__file__).resolve().parents[3]
        names = (
            "flex_control_plane.py", "flex_foundation.py",
            "flex_partner_portal.py", "flex_onboarding.py",
            "flex_catalog_admin.py", "flex_finance_simulation.py",
        )
        for name in names:
            with self.subTest(name=name):
                original = root / "services" / "api" / "app" / name
                shipped = root / "apps" / "flex-api-qa" / "app" / name
                self.assertEqual(shipped.read_bytes(), original.read_bytes())

    def test_no_pms_package_import_in_deployed_control_plane(self):
        shipped = (Path(__file__).resolve().parents[1] / "app" /
                   "flex_control_plane.py").read_text()
        self.assertNotIn("from .db import", shipped)
        self.assertNotIn("from .pms", shipped)

    def test_missing_configuration_fails_closed(self):
        with patch.dict(os.environ, {"FLEX_ENVIRONMENT": "qa", "FLEX_DATABASE_URL": ""}):
            response = TestClient(app).get("/health")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json()["detail"], "FLEX_QA_NOT_CONFIGURED")

    def test_wrong_database_role_and_plaintext_fail_closed(self):
        for dsn in [
            "postgresql://flex_qa_owner:fake@db.example.org/flex_qa?sslmode=require",
            "postgresql://flex_qa_owner:fake@branch.neon.tech/flex_qa?sslmode=require",
            "postgresql://flex_qa_read_runtime:fake@branch.neon.tech/pms?sslmode=require",
            "postgresql://flex_qa_read_runtime:fake@branch.neon.tech/flex_qa",
            "postgresql://flex_qa_read_runtime:fake@branch.neon.tech/flex_qa?sslmode=disable",
        ]:
            with self.subTest(dsn=dsn.split('@')[-1]):
                with patch.dict(os.environ, {"FLEX_ENVIRONMENT":"qa", "FLEX_DATABASE_URL":dsn}):
                    with self.assertRaises(ValueError):
                        qa_dsn()

    def test_non_qa_fails_closed(self):
        with patch.dict(os.environ, {"FLEX_ENVIRONMENT":"production",
                                       "FLEX_DATABASE_URL":"postgresql://flex_qa_read_runtime:fake@c.neon.tech/flex_qa?sslmode=require"}):
            with self.assertRaises(ValueError):
                qa_dsn()

    def test_no_pms_or_payment_routes(self):
        client = TestClient(app)
        for path in ["/v1/payments", "/v1/payouts", "/v1/onboarding/hotels",
                     "/v1/platform/catalog/skus"]:
            with self.subTest(path=path):
                self.assertEqual(client.post(path).status_code, 404)

    def test_existing_business_read_routes_reused(self):
        methods = {
            (method, route.path)
            for route in app.routes
            for method in getattr(route, "methods", ())
        }
        for path in (
            "/v1/me", "/v1/hotels", "/v1/catalog",
            "/v1/hotels/{hotel_id}/subscription",
            "/v1/hotels/{hotel_id}/invoices",
            "/v1/partner/me/earnings",
            "/v1/platform/partner-earnings-summary",
        ):
            self.assertIn(("GET", path), methods)
        for method, path in methods:
            if path.startswith("/v1/"):
                self.assertEqual(method, "GET")
            self.assertNotIn("payment", path)
            self.assertNotIn("payout", path)
            self.assertNotIn("settlement", path)

    def test_catalog_methods_can_share_a_path_in_enabled_qa(self):
        import subprocess
        check = ("from index import app; "
                 "methods = {m for r in app.routes if r.path == '/v1/platform/tariff-templates' "
                 "for m in r.methods}; assert methods == {'GET', 'POST'}; "
                 "grant_methods = {m for r in app.routes if r.path == '/v1/platform/access-roster/{subject_id}/hotel-grants' "
                 "for m in r.methods}; assert grant_methods == {'PUT'}")
        subprocess.run([sys.executable, "-c", check], check=True,
                       cwd=Path(__file__).resolve().parents[1],
                       env={**os.environ, "FLEX_ENVIRONMENT": "qa",
                            "FLEX_ENABLE_QA_CATALOG_DRAFTS": "true"})

    def test_owner_grant_write_route_is_qa_flag_gated(self):
        import subprocess
        check = "from index import app; path='/v1/platform/access-roster/{subject_id}/hotel-grants'; methods={m for r in app.routes if r.path==path for m in r.methods}; expected={'PUT'} if EXPECTED else set(); assert methods==expected"
        for environment, flag in (("qa", "false"), ("production", "true"), ("qa", "true")):
            expected = environment == "qa" and flag == "true"
            with self.subTest(environment=environment, flag=flag):
                subprocess.run([sys.executable, "-c", "EXPECTED="+repr(expected)+"; "+check], check=True,
                               cwd=Path(__file__).resolve().parents[1],
                               env={**os.environ, "FLEX_ENVIRONMENT": environment,
                                    "FLEX_ENABLE_QA_CATALOG_DRAFTS": flag,
                                    "FLEX_ENABLE_QA_ONBOARDING": "false"})

    def test_synthetic_routes_are_only_registered_in_enabled_qa(self):
        import subprocess
        paths = ("/v1/platform/finance-simulation", "/v1/platform/synthetic-cash-journal",
                 "/v1/platform/customer-agreement-acceptances")
        for environment, flag in (("qa", "false"), ("production", "true"), ("qa", "true")):
            expected = environment == "qa" and flag == "true"
            check = f"""from index import app
routes = {{(m, r.path) for r in app.routes for m in getattr(r, 'methods', ())}}
paths = {paths!r}
expected = {expected!r}
assert (('POST', paths[0]) in routes) == expected
for path in paths[1:]:
    assert (('POST', path) in routes) == expected
    assert (('GET', path) in routes) == expected
assert not any(p.startswith(('/v1/payments', '/v1/payouts', '/v1/settlement')) for _, p in routes)
"""
            with self.subTest(environment=environment, flag=flag):
                subprocess.run([sys.executable, "-c", check], check=True,
                               cwd=Path(__file__).resolve().parents[1],
                               env={**os.environ, "FLEX_ENVIRONMENT": environment,
                                    "FLEX_ENABLE_QA_CATALOG_DRAFTS": flag,
                                    "FLEX_ENABLE_QA_ONBOARDING": "false"})

    def test_legacy_catalog_reads_survive_disabled_writer_gate(self):
        import subprocess
        check = """from index import app
from fastapi.testclient import TestClient
import os
client = TestClient(app)
paths = ("/v1/platform/catalog", "/v1/platform/catalog/skus/BASE/versions",
         "/v1/platform/subscription-drafts")
qa = os.environ["FLEX_ENVIRONMENT"] == "qa"
for path in paths:
    assert client.get(path).status_code == (401 if qa else 404)
    assert client.post(path, json={}).status_code == (405 if qa else 404)
for route in app.routes:
    if route.path.startswith("/v1/platform/"):
        assert "POST" not in getattr(route, "methods", ())
"""
        for environment in ("qa", "production"):
            subprocess.run([sys.executable, "-c", check], check=True,
                           cwd=Path(__file__).resolve().parents[1],
                           env={**os.environ, "FLEX_ENVIRONMENT": environment,
                                "FLEX_ENABLE_QA_CATALOG_DRAFTS": "false",
                                "FLEX_ENABLE_QA_ONBOARDING": "false"})

    def test_catalog_reader_never_assumes_writer_and_password_exception_is_preview_only(self):
        import asyncio
        from unittest.mock import AsyncMock
        from fastapi import HTTPException
        from app.flex_catalog_admin import as_catalog_reader, require_admin
        from app.flex_foundation import PlatformPrincipal

        admin = PlatformPrincipal("ci-admin", "SUPER_ADMIN", mfa_verified=False)
        owner = PlatformPrincipal("ci-owner", "HOTEL_OWNER", mfa_verified=True)
        preview = {"FLEX_ENVIRONMENT": "qa", "VERCEL_ENV": "preview",
                   "FLEX_QA_PASSWORD_LOGIN": "true", "FLEX_ENABLE_QA_CATALOG_DRAFTS": "false"}
        with patch.dict(os.environ, preview):
            conn = AsyncMock()
            asyncio.run(as_catalog_reader(conn, admin))
            self.assertEqual(conn.execute.await_count, 2)
            self.assertEqual(conn.execute.await_args_list[-1].args,
                             ("SET LOCAL ROLE flex_platform_admin_reader",))
            with self.assertRaises(HTTPException):
                require_admin(admin)
            with self.assertRaises(HTTPException):
                asyncio.run(as_catalog_reader(conn, owner))
            self.assertEqual(conn.execute.await_count, 2)
        for override in ({"FLEX_ENVIRONMENT": "production"},
                         {"VERCEL_ENV": "production"},
                         {"FLEX_QA_PASSWORD_LOGIN": "false"}):
            with patch.dict(os.environ, {**preview, **override}):
                with self.assertRaises(HTTPException):
                    asyncio.run(as_catalog_reader(AsyncMock(), admin))

    def test_core_identity_without_token_fails_closed(self):
        r = TestClient(app).get("/v1/me")
        self.assertEqual(r.status_code, 401)

    def test_sql_guard_checks_no_direct_privileges(self):
        self.assertIn("rolbypassrls", _CHECK_SQL)
        self.assertIn("direct_payment_write", _CHECK_SQL)
        self.assertIn("payment_simulator_absent", _CHECK_SQL)
        self.assertIn("direct_draft_write", _CHECK_SQL)



    def test_full_qa_flag_matrix_and_incomplete_startup(self):
        # Offline: reload only the isolated entrypoint, never open a DB socket.
        import subprocess
        check = r"""
import asyncio
import importlib
import itertools
import os
from unittest.mock import AsyncMock, patch
import index
from app.flex_control_plane import qa_password_reads
from fastapi import HTTPException
from fastapi.testclient import TestClient

names = ("FLEX_ENVIRONMENT", "VERCEL_ENV", "FLEX_QA_PASSWORD_LOGIN",
         "FLEX_ENABLE_QA_ONBOARDING", "FLEX_ENABLE_QA_LINKING",
         "FLEX_ENABLE_QA_CATALOG_DRAFTS", "FLEX_SETTLEMENT_MODE")
cases = itertools.product(("qa","production",""), ("preview","production",""),
                         ("false","true"), ("false","true"), ("false","true"),
                         ("false","true"), ("","CI_DISPOSABLE_ONLY"))
count = 0
for values in cases:
    with patch.dict(os.environ, dict(zip(names,values))):
        os.environ["FLEX_DATABASE_URL"] = ""
        module = importlib.reload(index)
        flex,vercel,password,onboard,link,catalog,settlement = values
        qa = flex == "qa" and vercel != "production"
        write_catalog = qa and catalog == "true"
        routes = {(m,r.path) for r in module.app.routes for m in getattr(r,"methods",())}
        assert (("POST","/v1/onboarding/hotels") in routes) == (qa and onboard=="true"), values
        for path in ("/v1/platform/finance-simulation","/v1/platform/synthetic-cash-journal",
                     "/v1/platform/synthetic-activations","/v1/platform/qa-subscription-lifecycle",
                     "/v1/platform/investor-financial-events","/v1/platform/partner-financial-events"):
            assert (("POST",path) in routes) == write_catalog, (values,path)
        assert (("GET","/v1/platform/catalog") in routes) == qa, values
        assert qa_password_reads() == (qa and vercel=="preview" and password=="true"), values
        assert not any(p.startswith(("/v1/payments","/v1/payouts","/v1/settlement")) for _,p in routes),values
        async def rejected():
            try:
                async with module._flex_lifespan(module.app):
                    raise AssertionError("Incomplete config started")
            except ValueError:
                pass
        with patch.object(module.asyncpg,"connect",new_callable=AsyncMock) as connect, patch.object(module.asyncpg,"create_pool",new_callable=AsyncMock) as pool:
            assert TestClient(module.app).get("/health").status_code == 503, values
            asyncio.run(rejected())
            connect.assert_not_called()
            pool.assert_not_called()
        if qa:
            # A fake row proves the returned flags, not cloud readiness.
            row = dict(db_role="flex_qa_read_runtime",rolsuper=False,rolbypassrls=False,
                       rolcreaterole=False,identity_member=True,hotel_member=True,
                       inherited_hotel_access=False,direct_hotel_read=False,
                       direct_payment_read=False,direct_payment_write=False,
                       direct_draft_write=False,payment_simulator_absent=True)
            class Transaction:
                async def __aenter__(self): return self
                async def __aexit__(self,*args): pass
            class Connection:
                def transaction(self,**kw): return Transaction()
                async def fetchrow(self,sql): return row
                async def close(self): pass
            with patch.object(module,"qa_dsn",return_value="postgresql://fixture@127.0.0.1/flex_qa"), patch.object(module.asyncpg,"connect",new_callable=AsyncMock,return_value=Connection()):
                health=asyncio.run(module.health())
                assert health["payments_enabled"] is False and health["payouts_enabled"] is False,values
        else:
            with patch.dict(os.environ,{"FLEX_DATABASE_URL":"postgresql://flex_qa_read_runtime:fixture@ci.neon.tech/flex_qa?sslmode=require"}):
                try: module.qa_dsn()
                except ValueError: pass
                else: raise AssertionError(("Production DSN allowed",values))
        count+=1
print(f"PASS {count} API flag combinations; no database connection")
"""
        subprocess.run([sys.executable, "-c", check], check=True,
                       cwd=Path(__file__).resolve().parents[1],
                       env={**os.environ, "FLEX_DATABASE_URL":""})

if __name__ == "__main__":
    unittest.main()
