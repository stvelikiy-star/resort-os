"""Disposable Compose demo: edit inventory, then prove restart preserves data."""
import asyncio
import hashlib
import http.cookiejar
import json
import os
import sys
import urllib.request
from unittest.mock import patch

import asyncpg
from marina_demo_seed import demo_database_url

BASE = "http://127.0.0.1:8000"
TABLES = ("properties", "tenants", "rooms", "room_types", "reservations",
          "reservation_requests", "guests", "staff_users")


def owner_client():
    cookies = http.cookiejar.CookieJar()
    client = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cookies))
    response = client.open(urllib.request.Request(
        BASE + "/api/v1/auth/login",
        data=json.dumps({"username": os.environ["BOOTSTRAP_OWNER_USERNAME"],
                         "password": os.environ["BOOTSTRAP_OWNER_PASSWORD"]}).encode(),
        headers={"Content-Type": "application/json"}, method="POST"), timeout=15)
    assert response.status == 200
    response.close()
    return client


def create(client, path, body):
    with client.open(urllib.request.Request(
            BASE + "/api/v1/admin/hotel-setup" + path,
            data=json.dumps(body).encode(), headers={"Content-Type": "application/json"},
            method="POST"), timeout=15) as response:
        assert response.status == 201
        return json.load(response)


async def snapshot():
    conn = await asyncpg.connect(demo_database_url(os.environ["DATABASE_URL"]))
    try:
        result = {}
        async with conn.transaction(isolation="repeatable_read", readonly=True):
            for table in TABLES:
                rows = await conn.fetch(f'SELECT row_to_json(t)::text AS row FROM "{table}" t')
                data = sorted(json.dumps(json.loads(row["row"]), sort_keys=True,
                                         separators=(",", ":")) for row in rows)
                result[table] = {"count": len(data),
                                "sha256": hashlib.sha256("\n".join(data).encode()).hexdigest()}
        return result
    finally:
        await conn.close()


async def intent_count(dsn):
    conn = await asyncpg.connect(dsn)
    try:
        return await conn.fetchval("SELECT count(*) FROM service_point_payment_intents")
    finally:
        await conn.close()


def verify_payments_disabled():
    if (os.environ.get("APP_ENV") != "staging"
            or os.environ.get("PROPERTY_CODE") != "MARINA_DEMO"
            or os.environ.get("MARINA_DEMO_CONFIRM") != "EMPTY_SYNTHETIC_DB_ONLY"):
        raise RuntimeError("Disposable MARINA DEMO only")
    dsn = demo_database_url(os.environ["DATABASE_URL"])
    for name in ("ENABLE_PAYMENT_OPERATIONS", "ENABLE_MKASSA", "ENABLE_SERVICE_POINT_QR"):
        assert os.environ.get(name) == "false", f"{name} must be disabled"

    from fastapi.testclient import TestClient
    from app.app_entry import app
    from app import service_point_payments

    paid_route = "/api/v1/service-point-payments/points/{token}/intents"
    assert paid_route not in app.openapi()["paths"]
    with patch.object(
        service_point_payments, "_create_bridge_checkout",
        side_effect=AssertionError("DEMO reached checkout"),
    ) as bridge:
        with TestClient(app, base_url="https://localhost") as client:
            login = client.post("/api/v1/auth/login", json={
                "username": os.environ["BOOTSTRAP_OWNER_USERNAME"],
                "password": os.environ["BOOTSTRAP_OWNER_PASSWORD"],
            })
            assert login.status_code == 200, login.status_code
            assert login.json()["property_code"] == "MARINA_DEMO"
            assert login.json()["role"] == "OWNER"
            point = client.post("/api/v1/admin/service-points", json={
                "code": "DEMO_PAYMENT_CI_RETRY",
                "name": "Synthetic DEMO service point",
                "category": "RESTROOM",
                "zone_label": "DEMO test",
                "request_options": [{
                    "code": "CLEANLINESS",
                    "label": "Нужна уборка",
                    "task_type": "HOUSEKEEPING",
                    "priority": "NORMAL",
                }],
            })
            assert point.status_code == 201, point.status_code
            point_id = point.json()["id"]
            qr = client.post(f"/api/v1/admin/service-points/{point_id}/qr/issue")
            assert qr.status_code == 201, qr.status_code
            token = qr.json()["token"]
            assert token
            before = asyncio.run(intent_count(dsn))
            response = client.post(
                f"/api/v1/service-point-payments/points/{token}/intents",
                json={"client_request_id": "demo-payment-disabled-ci"},
            )
            assert response.status_code == 404, response.status_code
            assert asyncio.run(intent_count(dsn)) == before
        bridge.assert_not_called()
    print("MARINA_DEMO_PAYMENTS_DISABLED_PASS")



def main():
    if (os.environ.get("APP_ENV") != "staging"
            or os.environ.get("PROPERTY_CODE") != "MARINA_DEMO"
            or os.environ.get("MARINA_DEMO_CONFIRM") != "EMPTY_SYNTHETIC_DB_ONLY"):
        raise RuntimeError("Disposable MARINA demo only")
    demo_database_url(os.environ["DATABASE_URL"])
    if sys.argv[1] == "prepare":
        client = owner_client()
        category = create(client, "/room-types", {
            "code": "RESTART_CI", "name": "Synthetic restart category", "capacity_adults": 2})
        create(client, "/rooms", {
            "room_type_id": category["id"], "code": "RESTART-CI",
            "name": "Synthetic restart room"})
        state = asyncio.run(snapshot())
        assert state["rooms"]["count"] == 13
        assert state["room_types"]["count"] == 4
        assert state["reservations"]["count"] > 0, "Booking test must run first"
        print(json.dumps(state, sort_keys=True))
    elif sys.argv[1] == "verify":
        expected = json.load(sys.stdin)
        actual = asyncio.run(snapshot())
        assert actual == expected, "Restart changed inventory, booking, guest or owner data"
        owner_client()  # same configured credentials still sign in
        print("MARINA_DEMO_RESTART_PASS: edited 13-room/4-category inventory, bookings, guests and owner preserved")
    elif sys.argv[1] == "verify-payments-disabled":
        verify_payments_disabled()
    else:
        raise ValueError("Expected prepare, verify or verify-payments-disabled")


if __name__ == "__main__":
    main()
