"""Exercise the guest chain through the isolated DEMO Caddy and Next services."""
import asyncio
from collections import Counter
from datetime import datetime, timedelta, timezone
from html import unescape
import json
import os
import secrets
from urllib.parse import urlencode

import asyncpg
import httpx
from websockets.asyncio.client import connect


class CheckFailed(Exception):
    pass


def require(condition, message):
    if not condition:
        raise CheckFailed(message)


def payload(response, status, step):
    require(response.status_code == status, f"{step}: expected HTTP {status}, got {response.status_code}")
    return response.json()


def client(host, base_path=""):
    return httpx.AsyncClient(
        base_url=f"http://{host}{base_path}",
        trust_env=False, timeout=40,
    )


async def blocked_routes(db):
    paths = (
        "/rooms", "/rooms/synthetic", "/guest", "/rules", "/privacy", "/marketing-consent",
        "/p", "/p/synthetic", "/robots.txt", "/sitemap.xml", "/legacy.png",
        "/docs", "/redoc", "/openapi.json", "/docs/oauth2-redirect", "/core/docs", "/core/redoc",
        "/core/openapi.json", "/core/docs/oauth2-redirect", "/api/v1/auth/me",
        "/core/api/v1/admin/finance/owner/revenue-evidence",
        "/core/api/v1/admin/finance/owner/revenue-evidence/synthetic/content",
        "/core/api/v1/admin/inbox/conversations", "/core/api/v1/admin/channels",
        "/core/api/v1/admin/marketing/summary", "/core/api/v1/admin/guest-offers",
        "/core/api/v1/admin/growth/engagements", "/core/api/v1/site/content",
        "/core/api/v1/admin/service-points", "/core/api/v1/assistant/chat",
    )
    booking = ("/api/v1/booking/requests", "/core/api/v1/booking/requests")
    query = """
        SELECT (SELECT count(*) FROM reservation_requests),
               (SELECT count(*) FROM marketing_consents),
               (SELECT count(*) FROM audit_logs),
               (SELECT count(*) FROM service_point_payment_intents)
    """
    before = await db.fetchrow(query)
    count = 0
    for host in ("web.demo.invalid", "admin.demo.invalid", "staff.demo.invalid"):
        async with client(host) as http:
            for method, route in [
                *(("GET", path) for path in paths),
                *(("POST", path) for path in booking),
                ("POST", "/core/api/v1/admin/finance/owner/revenue-evidence"),
            ]:
                encoded = f"/%{ord(route[1]):02x}{route[2:]}"
                for path in (route, f"{route}/", f"{route}?synthetic=1", f"{encoded}/?synthetic=1"):
                    response = await http.request(method, path)
                    require(response.status_code in (403, 404),
                            f"{host} {method} {path}: expected 403/404, got {response.status_code}")
                    count += 1
            response = await http.get("/_next/image", params={"url": "/legacy.png", "w": 64, "q": 75})
            require(response.status_code in (403, 404), f"{host}: Next image optimizer is reachable")
            count += 1
            if host == "web.demo.invalid":
                for query_string in (
                    "url=%2Fmarina-smart-approved.png&url=%2Flegacy.png&w=96&q=75",
                    "url=%2Flegacy.png&url=%2Fmarina-smart-approved.png&w=96&q=75",
                    "url=%2Fmarina-smart-approved.png%3Furl%3D%2Flegacy.png&w=96&q=75",
                    "url=%2Fmarina-smart-approved.png&w=96&q=75&q=75",
                    "url=%2Fmarina-smart-approved.png&w=96&w=96&q=75",
                    "url=%2Fmarina-smart-approved.png&w=96&q=75&extra=1",
                ):
                    response = await http.get("/_next/image?" + query_string)
                    require(response.status_code in (403, 404), "WEB accepted an ambiguous image query")
                    count += 1
                response = await http.get("/marina-smart-approved.png")
                require(response.status_code in (403, 404), "WEB exposed the direct logo asset")
                count += 1
    require(before == await db.fetchrow(query), "Denied routes changed booking, consent, audit or payment counts")
    print(f"PASS: {count} denied ingress requests, no booking, consent, audit or payment writes")


async def issue_guest(owner, guest, booking, pricing, public_origin, room_number):
    reservation = payload(await owner.post("admin/pms/reservations/new/commit", json={
        **booking, "guest_name": f"Synthetic QR {room_number}", "phone": f"+99655500090{room_number}",
        "expected_total_kgs": pricing["total_kgs"], "expected_pricing_source": pricing["source"],
    }), 201, "PMS commit")
    stay = payload(await owner.post(f"admin/stays/reservations/{reservation['reservation_id']}/check-in"),
                   200, "Check-in")
    qr = payload(await owner.post(f"admin/guest-os/room-qrs/{booking['room_id']}/issue"), 201, "QR issue")
    page = f"/g/{qr['token']}"
    require(qr["public_url"] == public_origin + page, "QR did not use the configured loopback origin")
    response = await guest.get(page)
    require(response.status_code == 200, "Guest page failed through WEB Caddy and Next")
    html = unescape(response.text).casefold()
    require(all(legacy not in html for legacy in ("3korony", "три короны", "три корон", "трёх корон", "трех корон")),
            "Guest HTML contains legacy hotel metadata")
    require(all(tag not in html for tag in ('rel="canonical"', 'property="og:', 'name="twitter:')),
            "Guest HTML contains inherited canonical or social metadata")
    route = f"/core/api/v1/guest-os/rooms/{qr['token']}"
    payload(await guest.post(f"{route}/verify", json={"pin": stay["guest_access_pin"]}), 200, "PIN verification")
    context = payload(await guest.get(route), 200, "Guest context")
    require(context["authenticated"], "Guest session did not persist after PIN")
    return f"{route}/requests", reservation["reservation_id"]


async def login(session, username, password, role):
    payload(await session.post("auth/login", json={"username": username, "password": password}),
            200, f"{role} login")
    account = payload(await session.get("auth/me"), 200, f"{role} session")
    require(account["role"] == role and account["property_code"] == "MARINA_DEMO",
            f"Expected synthetic DEMO {role} session")


async def provision_staff(owner, session, role):
    username = f"ci-{role.lower()}-{secrets.token_hex(5)}"
    password = secrets.token_urlsafe(24)
    payload(await owner.post("admin/staff", json={
        "username": username, "password": password, "role": role,
        "display_name": f"Synthetic {role}",
    }), 201, f"Create synthetic {role}")
    await login(session, username, password, role)


async def websocket_snapshot(session, host, path, message_type):
    cookie = session.build_request("GET", "auth/me").headers.get("cookie")
    require(cookie, f"{message_type}: signed-in session cookie missing")
    async with connect(f"ws://{host}{path}", origin=f"http://{host}",
                       additional_headers={"Cookie": cookie}, proxy=None,
                       open_timeout=10, close_timeout=2) as socket:
        message = json.loads(await asyncio.wait_for(socket.recv(), 10))
    require(message["type"] == message_type, f"{message_type}: unexpected first WebSocket frame")
    return message


def grid_has_reservation(grid, reservation_id):
    return grid["property"] == "MARINA_DEMO" and any(
        block["reservation_id"] == reservation_id
        for room in grid["rooms"] for block in room["blocks"]
    )


async def verify_grid(session, booking, reservation_id):
    params = {"start": booking["check_in"], "end": booking["check_out"]}
    grid = payload(await session.get("pms/grid", params=params), 200, "PMS grid through Next")
    require(grid_has_reservation(grid, reservation_id), "PMS grid missing the created reservation")
    snapshot = await websocket_snapshot(
        session, "admin.demo.invalid", f"/ws/pms/grid?{urlencode(params)}", "pms.grid.snapshot",
    )
    require(grid_has_reservation(snapshot["data"], reservation_id), "PMS WebSocket snapshot missing the reservation")


async def verify_owner_sections(owner, db, booking, reservation_id):
    guest_id = await db.fetchval('SELECT "primaryGuestId" FROM reservations WHERE id=$1::text::uuid', reservation_id)
    require(guest_id is not None, "Synthetic reservation has no guest")
    dates = {"from_date": booking["check_in"], "to_date": booking["check_out"]}
    sections = {
        "admin/intelligence/owner-brief": {},
        "admin/intelligence/operations-performance": dates,
        "admin/intelligence/guests": {},
        "admin/intelligence/guests/duplicate-candidates": {},
        f"admin/intelligence/guests/{guest_id}": {},
        "admin/growth/summary": {},
        "admin/pms/control-snapshot": {"start": booking["check_in"], "end": booking["check_out"]},
        "admin/pms/groups": {},
        "admin/agents-context/reservations": {},
        "admin/owner-corrections/room-blocks/context": dates,
        "admin/finance/summary": dates,
        "admin/reports/overview": dates,
        f"admin/folio/reservations/{reservation_id}": {},
        "admin/rates": {},
        "admin/booking/requests": {},
        "admin/hotel-rules": {},
        "admin/hotel-setup": {},
        "admin/guest-service-settings": {},
        "dining/stays": {},
        "dining/production": {},
    }
    for path, params in sections.items():
        response = await owner.get(path, params=params)
        require(response.status_code == 200, f"OWNER section {path}: expected HTTP 200, got {response.status_code}")
        response = await owner.post(path)
        require(response.status_code in (403, 404), f"OWNER section {path} permits writes at the gateway")


async def verify_logos():
    for host, paths in (
        ("admin.demo.invalid", ("/marina-smart-approved.png", "/icon.png", "/apple-icon.png")),
        ("staff.demo.invalid", ("/marina-smart-approved.png",)),
        ("web.demo.invalid", ("/_next/image?url=%2Fmarina-smart-approved.png&w=96&q=75",)),
    ):
        async with client(host) as http:
            for path in paths:
                response = await http.get(path)
                require(response.status_code == 200 and response.headers.get("content-type", "").startswith("image/"),
                        f"{host} {path}: expected HTTP 200 image")


async def two_room_test(db, public_origin):
    async with (
        client("admin.demo.invalid", "/core/api/v1/") as owner,
        client("admin.demo.invalid", "/core/api/v1/") as manager,
        client("staff.demo.invalid", "/core/api/v1/") as reception,
        client("staff.demo.invalid", "/core/api/v1/") as waiter,
        client("web.demo.invalid") as guest,
        client("web.demo.invalid") as second_guest,
    ):
        await login(owner, os.environ["BOOTSTRAP_OWNER_USERNAME"], os.environ["BOOTSTRAP_OWNER_PASSWORD"], "OWNER")
        await provision_staff(owner, manager, "MANAGER")
        await provision_staff(owner, reception, "RECEPTION")
        await provision_staff(owner, waiter, "WAITER")

        rooms = await db.fetch("SELECT id FROM rooms ORDER BY code")
        arrival = (datetime.now(timezone.utc) + timedelta(hours=6)).date()
        routes = []
        for room in rooms:
            booking = {
                "room_id": str(room["id"]), "check_in": str(arrival),
                "check_out": str(arrival + timedelta(days=2)), "adults": 1, "children": 0,
            }
            operator = (owner, manager)[len(routes)]
            preview = payload(await operator.post("admin/pms/reservations/new/preview", json=booking),
                              200, "PMS preview")
            if not preview["can_commit"]:
                continue
            session = (guest, second_guest)[len(routes)]
            route, reservation_id = await issue_guest(
                operator, session, booking, preview["pricing"], public_origin, len(routes),
            )
            await verify_grid(operator, booking, reservation_id)
            if not routes:
                await verify_owner_sections(owner, db, booking, reservation_id)
            routes.append(route)
            if len(routes) == 2:
                break
        require(len(routes) == 2, "PMS preview did not find two sellable rooms")

        body = {"request_code": "ADMIN"}
        first_request = payload(await guest.post(routes[0], json=body), 201, "First free request")
        queue = payload(await reception.get("ops/guest-requests"), 200, "STAFF reception queue")
        require(any(item["id"] == first_request["id"] and item["request_code"] == "ADMIN"
                    for item in queue["items"]), "STAFF queue missing the free guest request")
        ready = await websocket_snapshot(waiter, "staff.demo.invalid", "/ws/dining/ready", "dining.ready.snapshot")
        require(ready["scope"] == "ASSIGNED_TO_ME" and isinstance(ready["orders"], list),
                "STAFF WebSocket returned an unexpected waiter scope")
        statuses = Counter()
        for _ in range(29):
            statuses[(await guest.post(routes[0], json=body)).status_code] += 1
        require(statuses == {409: 29}, f"Expected 29 duplicate requests, got {dict(statuses)}")

        snapshot = """
            SELECT (SELECT count(*) FROM operational_tasks),
                   (SELECT count(*) FROM audit_logs),
                   (SELECT count(*) FROM guest_history_events),
                   (SELECT count(*) FROM guest_folio_charges),
                   ARRAY(SELECT to_jsonb(s)::text FROM guest_sessions s ORDER BY id)
        """
        before = await db.fetchrow(snapshot)
        limited = await guest.post(routes[0], json=body)
        limited_body = payload(limited, 429, "31st room request")
        retry_after = limited.headers.get("Retry-After", "")
        require(limited_body.get("detail", {}).get("code") == "RATE_LIMITED"
                and retry_after.isdecimal() and 1 <= int(retry_after) <= 600,
                "Missing room rate limit response or Retry-After")
        require(before == await db.fetchrow(snapshot), "Rate-limited request changed committed data")
        payload(await second_guest.post(routes[1], json=body), 201, "Second room free request")
        require(await db.fetchval("SELECT count(*) FROM guest_folio_charges") == 0,
                "Expected zero guest charges in the synthetic DEMO")
        print("PASS: QR 201, PIN 200, free requests 201, room request 31 returned 429, no committed changes or charges")
        print("PASS: OWNER and MANAGER bookings in the PMS grid and WebSocket snapshots, STAFF queue and dining WebSocket")


async def main():
    public_origin = os.environ["GUEST_OS_PUBLIC_BASE_URL"].rstrip("/")
    require(public_origin == "http://127.0.0.1:13000", "Expected CI loopback DEMO origin")
    db = await asyncpg.connect(os.environ["DATABASE_URL"].split("?")[0])
    try:
        await blocked_routes(db)
        await verify_logos()
        await two_room_test(db, public_origin)
    finally:
        await db.close()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except CheckFailed as exc:
        print(exc)
        raise SystemExit(1) from None
    except Exception as exc:
        # An HTTP transport exception may include a QR URL.
        print(f"DEMO guest test failed: {type(exc).__name__}")
        raise SystemExit(1) from None
