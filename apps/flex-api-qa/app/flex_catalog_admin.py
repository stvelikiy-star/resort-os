"""Isolated MARINA FLEX SUPER_ADMIN catalog and subscription draft service.

Only adds PLANNED SKUs, immutable future price versions and OFF-only subscription
configuration proposals. It never modifies existing flex_subscriptions, payments,
invoices, hotel staff, entitlements or operational PMS.
Run with a dedicated NOINHERIT flex_catalog_draft_writer role on FLEX QA DB only.
"""
from __future__ import annotations

from contextlib import asynccontextmanager
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo
from decimal import Decimal, ROUND_HALF_UP
import json
from calendar import monthrange
import os
import re
import uuid

import asyncpg
from fastapi import Depends, FastAPI, HTTPException, Query, Request
from pydantic import BaseModel, ConfigDict, Field, field_validator

from .flex_control_plane import (
    lifespan as core_lifespan,
    resolve_platform_principal,
    qa_password_reads,
    _switch_to_reader,
)
from .flex_foundation import PlatformPrincipal, platform_action_allowed

SKU_RE = re.compile(r"^[A-Z][A-Z0-9_]{1,79}$")
CAPABILITY_RE = re.compile(r"^[a-z][a-z0-9_.:-]{2,119}$")
DECIMAL_RE = re.compile(r"^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$")
WRITER_ROLE = "flex_catalog_draft_writer"


@asynccontextmanager
async def lifespan(app: FastAPI):
    if os.environ.get("FLEX_ENVIRONMENT") != "qa" or os.environ.get(
        "FLEX_ENABLE_QA_CATALOG_DRAFTS"
    ) != "true":
        raise RuntimeError("FLEX catalog admin API may run only in explicitly approved QA")
    async with core_lifespan(app):
        async with app.state.flex_pool.acquire() as conn:
            elevated = await conn.fetchval(
                "SELECT rolsuper OR rolbypassrls FROM pg_roles WHERE rolname=current_user"
            )
            member = await conn.fetchval(
                "SELECT pg_has_role(current_user,$1,'MEMBER')", WRITER_ROLE
            )
            inherited = await conn.fetchval(
                "SELECT pg_has_role(current_user,$1,'USAGE')", WRITER_ROLE
            )
            if elevated or not member or inherited:
                raise RuntimeError("FLEX catalog writer requires non-elevated NOINHERIT membership")
            roster_member=await conn.fetchval("SELECT pg_has_role(current_user,'flex_super_admin_identity_reader','MEMBER')")
            roster_inherited=await conn.fetchval("SELECT pg_has_role(current_user,'flex_super_admin_identity_reader','USAGE')")
            if not roster_member or roster_inherited:
                raise RuntimeError("FLEX SUPER_ADMIN roster reader must be a NOINHERIT membership")
            access_member=await conn.fetchval("SELECT pg_has_role(current_user,'flex_super_admin_access_writer','MEMBER')")
            access_inherited=await conn.fetchval("SELECT pg_has_role(current_user,'flex_super_admin_access_writer','USAGE')")
            access_elevated=await conn.fetchval("SELECT rolsuper OR rolbypassrls FROM pg_roles WHERE rolname='flex_super_admin_access_writer'")
            if not access_member or access_inherited or access_elevated:
                raise RuntimeError("FLEX SUPER_ADMIN access writer must be a non-elevated NOINHERIT membership")
        yield


app = FastAPI(
    title="MARINA FLEX Catalog & Subscription Configuration QA",
    version="0.1.0",
    lifespan=lifespan,
    docs_url=None, redoc_url=None, openapi_url=None,
)


def require_admin(principal: PlatformPrincipal) -> None:
    allow_qa_password = qa_password_reads() and os.environ.get("FLEX_ENABLE_QA_CATALOG_DRAFTS") == "true"
    if principal.role != "SUPER_ADMIN" or not (principal.mfa_verified or allow_qa_password):
        raise HTTPException(403, detail="Verified FLEX SUPER_ADMIN with MFA required")


def require_catalog_reader(principal: PlatformPrincipal) -> None:
    if principal.role != "SUPER_ADMIN" or not (principal.mfa_verified or qa_password_reads()):
        raise HTTPException(403, detail="Verified FLEX SUPER_ADMIN required")


async def as_catalog_reader(conn, principal: PlatformPrincipal) -> None:
    require_catalog_reader(principal)
    await _switch_to_reader(conn, "flex_platform_admin_reader", "flex.unused", "1")


async def as_writer(conn, principal: PlatformPrincipal) -> None:
    require_admin(principal)
    await conn.execute(
        "SELECT set_config('flex.actor_subject_id',$1,true)", principal.subject_id
    )
    await conn.execute("SET LOCAL ROLE " + WRITER_ROLE)


class NewSku(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    sku: str = Field(min_length=2, max_length=80)
    title: str = Field(min_length=2, max_length=160)
    capability_key: str = Field(min_length=3, max_length=120)

    @field_validator("sku")
    @classmethod
    def validate_sku(cls, value: str) -> str:
        if not SKU_RE.fullmatch(value):
            raise ValueError("SKU must be uppercase stable identifier")
        return value

    @field_validator("capability_key")
    @classmethod
    def validate_capability(cls, value: str) -> str:
        if not CAPABILITY_RE.fullmatch(value):
            raise ValueError("Invalid capability key")
        return value


class FuturePrice(BaseModel):
    model_config = ConfigDict(extra="forbid")
    monthly_price: str
    currency: str = "KGS"
    valid_from: datetime

    @field_validator("monthly_price")
    @classmethod
    def decimal_amount(cls, value: str) -> str:
        if not isinstance(value, str) or not DECIMAL_RE.fullmatch(value):
            raise ValueError("Use a non-negative KGS decimal string with up to 2 decimals")
        return value

    @field_validator("currency")
    @classmethod
    def only_kgs(cls, value: str) -> str:
        if value != "KGS":
            raise ValueError("Only KGS catalog prices are supported")
        return value

    @field_validator("valid_from")
    @classmethod
    def future_date(cls, value: datetime) -> datetime:
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("Price activation needs timezone-aware timestamp")
        now = datetime.now(timezone.utc)
        if not (now + timedelta(days=1) < value <= now + timedelta(days=366)):
            raise ValueError("Price activation must be more than a day in the future")
        return value.astimezone(timezone.utc)


class NewConfigurationDraft(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    hotel_id: uuid.UUID
    title: str = Field(min_length=2, max_length=120)
    period_start: date
    period_end: date
    skus: list[str] = Field(min_length=1, max_length=50)

    @field_validator("skus")
    @classmethod
    def unique_skus(cls, value: list[str]) -> list[str]:
        if len(set(value)) != len(value) or any(not SKU_RE.fullmatch(s) for s in value):
            raise ValueError("Stable SKU identifiers must be unique")
        return value


class NewTariffPackageProposal(BaseModel):
    # Commercial offer only; NEVER a live tariff, subscription or module grant.
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    hotel_id: uuid.UUID
    package_kind: str
    title: str = Field(min_length=2, max_length=120)
    period_start: date
    skus: list[str] = Field(max_length=50)
    commercial_policy_version: int | None = Field(default=None, strict=True, ge=1)
    term_months: int | None = Field(default=None, strict=True)
    include_implementation: bool = Field(default=False, strict=True)
    standard_term_discount: bool = Field(default=False, strict=True)
    launch_offer: bool = Field(default=False, strict=True)
    discount_pct: str = "0"
    trial_days: int = Field(default=0, ge=0, le=90)
    source_template_id: uuid.UUID | None = None
    custom_monthly_price: str | None = None

    @field_validator("package_kind")
    @classmethod
    def package_kind_allowed(cls, value: str) -> str:
        if value not in {"BASE", "BUSINESS", "PREMIUM", "CUSTOM"}:
            raise ValueError("Unknown tariff proposal kind")
        return value

    @field_validator("skus")
    @classmethod
    def package_skus(cls, value: list[str]) -> list[str]:
        if len(set(value)) != len(value) or any(not SKU_RE.fullmatch(s) for s in value):
            raise ValueError("Non-unique or invalid SKU identifier")
        return value

    @field_validator("discount_pct")
    @classmethod
    def valid_discount(cls, value: str) -> str:
        if not isinstance(value, str) or not DECIMAL_RE.fullmatch(value):
            raise ValueError("Discount must be a decimal percentage string")
        if Decimal(value)>100:
            raise ValueError("Discount cannot exceed 100%")
        return value

    @field_validator("custom_monthly_price")
    @classmethod
    def valid_custom(cls, value: str | None) -> str | None:
        if value is not None and (not isinstance(value, str) or not DECIMAL_RE.fullmatch(value)):
            raise ValueError("Custom KGS price must be a non-negative decimal string")
        return value


def ensure_package_proposal(payload: NewTariffPackageProposal) -> None:
    if payload.launch_offer and (payload.commercial_policy_version is None or payload.package_kind == 'CUSTOM' or payload.term_months != 12 or payload.standard_term_discount or Decimal(payload.discount_pct) != 0 or payload.custom_monthly_price is not None or payload.source_template_id is not None):
        raise HTTPException(422, detail='Launch offer requires a standard annual package without combined discounts')
    if payload.term_months is not None and payload.term_months not in {1,3,6,12}:
        raise HTTPException(422, detail="Unsupported subscription term")
    if payload.commercial_policy_version is None and (payload.term_months is not None or payload.include_implementation or payload.standard_term_discount):
        raise HTTPException(422, detail="Commercial policy required")
    if payload.standard_term_discount and (Decimal(payload.discount_pct)!=0 or payload.custom_monthly_price is not None):
        raise HTTPException(422, detail="Choose standard term discount or individual terms")
    if payload.commercial_policy_version is None and not payload.skus:
        raise HTTPException(422, detail="Select at least one legacy SKU")
    if payload.commercial_policy_version is not None and payload.source_template_id is not None:
        raise HTTPException(422, detail="Legacy template cannot override commercial package")
    today = datetime.now(ZoneInfo("Asia/Bishkek")).date()
    if not (today-timedelta(days=1) <= payload.period_start <= today+timedelta(days=366)):
        raise HTTPException(422, detail="Package start date out of range")
    if payload.custom_monthly_price is not None and (
        payload.package_kind!="CUSTOM" or Decimal(payload.discount_pct)!=0
    ):
        raise HTTPException(422, detail="Only CUSTOM without discount can override price")


def ensure_draft_period(payload: NewConfigurationDraft) -> None:
    today = datetime.now(ZoneInfo('Asia/Bishkek')).date()
    if (
        payload.period_end < payload.period_start
        or (payload.period_end - payload.period_start).days > 366
        or payload.period_start < today - timedelta(days=1)
        or payload.period_start > today + timedelta(days=366)
    ):
        raise HTTPException(422, detail="Draft dates must be current or future, at most 366 days")


def _price_row(row) -> dict:
    return {
        "version": row["version"],
        "monthly_price": str(row["monthly_price"]),
        "currency": row["currency"].strip(),
        "valid_from": row["valid_from"].isoformat(),
        "valid_to": row["valid_to"].isoformat() if row["valid_to"] else None,
    }


@app.get("/health")
async def health():
    return {
        "status": "ok", "mode": "QA_CATALOG_CONFIGURATION",
        "payments_enabled": False, "subscriptions_activated": False,
    }


@app.get("/v1/platform/launch-offer")
async def launch_offer_status(
    request: Request,
    principal: PlatformPrincipal = Depends(resolve_platform_principal),
):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_writer(conn, principal)
            rows = await conn.fetch(
                "SELECT r.hotel_id,r.slot,r.offer_id,r.created_at,h.display_name,"
                "p.package_kind,p.subscription_term_total,p.implementation_total "
                "FROM flex_launch_offer_reservations r JOIN flex_hotels h ON h.id=r.hotel_id "
                "JOIN flex_tariff_package_versions p ON p.id=r.offer_id ORDER BY r.slot"
            )
            return {"capacity":50,"reserved":len(rows),"available":50-len(rows),
                    "reservations":[dict(r) for r in rows],"payments_enabled":False}


@app.get("/v1/platform/commercial-policy")
async def commercial_policy(
    request: Request,
    principal: PlatformPrincipal = Depends(resolve_platform_principal),
):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_writer(conn, principal)
            row = await conn.fetchrow(
                "SELECT version,policy,created_at FROM flex_commercial_policy_versions "
                "ORDER BY version DESC LIMIT 1"
            )
            if row is None:
                raise HTTPException(404, detail="Commercial policy unavailable")
            policy = json.loads(row["policy"]) if isinstance(row["policy"], str) else row["policy"]
            return {"version": row["version"], "policy": policy,
                    "created_at": row["created_at"].isoformat()}



class CommercialPriceChange(BaseModel):
    model_config = ConfigDict(extra="forbid")
    expected_version: int = Field(strict=True, ge=1, le=2147483646)
    price_kind: str
    code: str
    monthly_price: str

    @field_validator("monthly_price")
    @classmethod
    def validate_amount(cls, value: str) -> str:
        if not DECIMAL_RE.fullmatch(value) or Decimal(value) <= 0:
            raise ValueError("Positive KGS amount required")
        return value


@app.post("/v1/platform/commercial-policy", status_code=201)
async def change_commercial_price(
    payload: CommercialPriceChange, request: Request,
    principal: PlatformPrincipal = Depends(resolve_platform_principal),
):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn, principal)
            await conn.execute("SELECT pg_advisory_xact_lock(hashtext('flex_commercial_policy_revision'))")
            row = await conn.fetchrow(
                "SELECT version,policy FROM flex_commercial_policy_versions ORDER BY version DESC LIMIT 1"
            )
            if row is None or row["version"] != payload.expected_version:
                raise HTTPException(409, detail="Commercial policy version changed; reload")
            policy = json.loads(row["policy"]) if isinstance(row["policy"], str) else row["policy"]
            amount = format(Decimal(payload.monthly_price), ".2f")
            if payload.price_kind == "PACKAGE" and payload.code in {"BASE","BUSINESS","PREMIUM"}:
                policy["monthly_packages"][payload.code]["price"] = amount
                if payload.code == "BASE":
                    policy["monthly_packages"]["CUSTOM"]["minimum"] = amount
                    policy["monthly_packages"]["CUSTOM"]["base_price"] = amount
            elif payload.price_kind == "MODULE" and payload.code in policy["module_monthly_prices"]:
                policy["module_monthly_prices"][payload.code] = amount
            else:
                raise HTTPException(422, detail="Unknown commercial price code")
            version = row["version"] + 1
            await conn.execute(
                "INSERT INTO flex_commercial_policy_versions(version,policy,created_by) VALUES($1,$2::jsonb,$3)",
                version, json.dumps(policy), principal.subject_id
            )
            return {"version": version, "policy": policy, "entitlement_changed": False,
                    "payment_collected": False}


class InstallationConfirmation(BaseModel):
    model_config = ConfigDict(extra="forbid")
    hotel_id: uuid.UUID


@app.get("/v1/platform/installation-trial")
async def installation_trial(request: Request, hotel_id: uuid.UUID = Query(...),
    principal: PlatformPrincipal = Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_writer(conn, principal)
            row = await conn.fetchrow(
                "SELECT hotel_id,completed_at,trial_start,trial_end_exclusive FROM flex_installation_completions WHERE hotel_id=$1",hotel_id)
            return dict(row) if row else None


@app.post("/v1/platform/installation-trial", status_code=201)
async def confirm_installation(payload: InstallationConfirmation, request: Request,
    principal: PlatformPrincipal = Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn, principal)
            await conn.execute("SELECT pg_advisory_xact_lock(hashtextextended($1,0))","FLEX_INSTALL_"+str(payload.hotel_id))
            hotel=await conn.fetchval("SELECT status FROM flex_hotels WHERE id=$1",payload.hotel_id)
            if hotel not in {"PENDING","ACTIVE"}:
                raise HTTPException(404,detail="Commercial hotel unavailable")
            await conn.execute(
                "INSERT INTO flex_installation_completions(hotel_id,completed_by,trial_start,trial_end_exclusive) "
                "VALUES($1,$2,(now() AT TIME ZONE 'Asia/Bishkek')::date,(now() AT TIME ZONE 'Asia/Bishkek')::date+5) "
                "ON CONFLICT(hotel_id) DO NOTHING",payload.hotel_id,principal.subject_id)
            row=await conn.fetchrow(
                "SELECT hotel_id,completed_at,trial_start,trial_end_exclusive FROM flex_installation_completions WHERE hotel_id=$1",payload.hotel_id)
            return {**dict(row),"entitlement_changed":False,"payment_collected":False}

@app.get("/v1/platform/catalog")
async def catalog(
    request: Request,
    principal: PlatformPrincipal = Depends(resolve_platform_principal),
):
    require_catalog_reader(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            await as_catalog_reader(conn, principal)
            rows = await conn.fetch(
                "SELECT s.sku,s.title,s.capability_key,s.product_status,s.is_core,"
                " p.version,p.monthly_price,p.currency,p.valid_from,p.valid_to "
                "FROM flex_skus s LEFT JOIN LATERAL ( "
                "SELECT version,monthly_price,currency,valid_from,valid_to "
                "FROM flex_price_versions "
                "WHERE sku=s.sku ORDER BY version DESC LIMIT 1 "
                ") p ON true ORDER BY s.created_at DESC,s.sku LIMIT 200"
            )
            # Include every price version that can be effective during the
            # existing draft date window; a scheduled version must not hide the current one.
            versions=await conn.fetch("""SELECT sku,version,monthly_price,currency,valid_from,valid_to,
                valid_from<=now() AND (valid_to IS NULL OR valid_to>now()) AS effective_now
                FROM flex_price_versions
                WHERE sku=ANY($1::text[]) AND valid_from<=now()+interval '367 days'
                  AND (valid_to IS NULL OR valid_to>now()-interval '2 days')
                ORDER BY sku,valid_from DESC,version DESC""",[r["sku"] for r in rows])
            options={}
            current={}
            for v in versions:
                options.setdefault(v["sku"],[]).append(_price_row(v))
                if v["effective_now"]:
                    current.setdefault(v["sku"],_price_row(v))
            return [
                {
                    "sku": r["sku"], "name": r["title"],
                    "capability": r["capability_key"], "status": r["product_status"],
                    "is_core": r["is_core"],
                    "latest_price": _price_row(r) if r["version"] is not None else None,
                    "current_price":current.get(r["sku"]),
                    "price_options":options.get(r["sku"],[]),
                }
                for r in rows
            ]


@app.get("/v1/platform/catalog/skus/{sku}/versions")
async def price_versions(
    sku: str, request: Request,
    principal: PlatformPrincipal = Depends(resolve_platform_principal),
):
    require_catalog_reader(principal)
    if not SKU_RE.fullmatch(sku):
        raise HTTPException(404, detail="Unknown SKU")
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_catalog_reader(conn, principal)
            found = await conn.fetchval("SELECT true FROM flex_skus WHERE sku=$1", sku)
            if not found:
                raise HTTPException(404, detail="Unknown SKU")
            rows = await conn.fetch(
                "SELECT version,monthly_price,currency,valid_from,valid_to "
                "FROM flex_price_versions WHERE sku=$1 ORDER BY version DESC LIMIT 100",
                sku,
            )
            return {"sku": sku, "versions": [_price_row(r) for r in rows]}


@app.post("/v1/platform/catalog/skus", status_code=201)
async def create_planned_sku(
    payload: NewSku, request: Request,
    principal: PlatformPrincipal = Depends(resolve_platform_principal),
):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        try:
            async with conn.transaction():
                await as_writer(conn, principal)
                await conn.execute(
                    "INSERT INTO flex_skus(sku,title,capability_key,product_status,is_core) "
                    "VALUES($1,$2,$3,'PLANNED',false)",
                    payload.sku, payload.title, payload.capability_key,
                )
                return {
                    "sku": payload.sku, "status": "PLANNED",
                    "capability": payload.capability_key,
                    "published": False, "entitlement_changed": False,
                }
        except asyncpg.UniqueViolationError:
            raise HTTPException(409, detail="SKU already exists") from None


@app.post("/v1/platform/catalog/skus/{sku}/prices", status_code=201)
async def add_future_price(
    sku: str, payload: FuturePrice, request: Request,
    principal: PlatformPrincipal = Depends(resolve_platform_principal),
):
    require_admin(principal)
    if not SKU_RE.fullmatch(sku):
        raise HTTPException(404, detail="Invalid SKU")
    async with request.app.state.flex_pool.acquire() as conn:
        try:
            async with conn.transaction():
                await as_writer(conn, principal)
                await conn.fetchval(
                    "SELECT pg_advisory_xact_lock(hashtextextended($1,0))",
                    "FLEX_PRICE_" + sku,
                )
                sku_row = await conn.fetchrow(
                    "SELECT product_status,is_core FROM flex_skus WHERE sku=$1", sku
                )
                if sku_row is None:
                    raise HTTPException(404, detail="SKU not found")
                if sku_row["is_core"] or sku_row["product_status"] not in {"PLANNED","AVAILABLE"}:
                    raise HTTPException(409, detail="Core or unavailable SKU cannot receive new price")
                row = await conn.fetchrow(
                    "SELECT version,valid_from FROM flex_price_versions "
                    "WHERE sku=$1 ORDER BY version DESC LIMIT 1",
                    sku,
                )
                if row and payload.valid_from <= row["valid_from"]:
                    raise HTTPException(409, detail="New price must start after prior version")
                next_version = (row["version"] if row else 0) + 1
                await conn.execute(
                    "INSERT INTO flex_price_versions(sku,version,currency,monthly_price,valid_from) "
                    "VALUES($1,$2,'KGS',$3,$4)",
                    sku, next_version, Decimal(payload.monthly_price), payload.valid_from,
                )
                return {
                    "sku": sku, "version": next_version,
                    "monthly_price": payload.monthly_price, "currency": "KGS",
                    "valid_from": payload.valid_from.isoformat(),
                    "payment_collected": False, "entitlement_changed": False,
                }
        except (asyncpg.UniqueViolationError, asyncpg.CheckViolationError):
            raise HTTPException(409, detail="Price version conflict") from None


class PublishTemplate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    package_id: uuid.UUID


# Extract only module identifiers from the immutable source. The catalog never
# projects the source hotel's title, discount, trial or negotiated price.
TEMPLATE_SELECT = """
    SELECT t.id, t.package_kind, t.revision,
           ARRAY(SELECT item->>'sku' FROM jsonb_array_elements(p.sku_snapshot) item
                 ORDER BY item->>'sku') AS skus
    FROM flex_tariff_templates t JOIN flex_tariff_package_versions p ON p.id=t.id
"""


@app.get("/v1/platform/tariff-templates")
async def list_tariff_templates(
    request: Request, principal: PlatformPrincipal = Depends(resolve_platform_principal),
):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_writer(conn, principal)
            rows = await conn.fetch(
                "SELECT DISTINCT ON (package_kind) * FROM (" + TEMPLATE_SELECT +
                ") versions ORDER BY package_kind, revision DESC"
            )
            return [dict(row) for row in rows]


@app.post("/v1/platform/tariff-templates", status_code=201)
async def publish_tariff_template(
    payload: PublishTemplate, request: Request,
    principal: PlatformPrincipal = Depends(resolve_platform_principal),
):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn, principal)
            kind = await conn.fetchval(
                "SELECT package_kind FROM flex_tariff_package_versions WHERE id=$1", payload.package_id
            )
            if kind is None:
                raise HTTPException(404, detail="Package version unavailable")
            if kind == "CUSTOM":
                raise HTTPException(422, detail="Choose a standard package")
            await conn.execute("SELECT pg_advisory_xact_lock(hashtextextended($1,0))",
                               "FLEX_TEMPLATE_" + kind)
            await conn.execute(
                "INSERT INTO flex_tariff_templates (id, package_kind, revision, created_by) "
                "SELECT $1, $2, coalesce(max(revision), 0) + 1, $3 "
                "FROM flex_tariff_templates WHERE package_kind=$2 ON CONFLICT (id) DO NOTHING",
                payload.package_id, kind, principal.subject_id,
            )
            return dict(await conn.fetchrow(TEMPLATE_SELECT + " WHERE t.id=$1", payload.package_id))


@app.get("/v1/platform/tariff-packages")
async def tariff_packages(
    request: Request,
    hotel_id: uuid.UUID = Query(...),
    principal: PlatformPrincipal = Depends(resolve_platform_principal),
):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_writer(conn, principal)
            rows = await conn.fetch(
                "SELECT id,hotel_id,package_kind,version,title,sku_snapshot,source_template_id,"
                "list_monthly_total,discount_pct,trial_days,custom_monthly_price,"
                "proposed_monthly_total,state,enforcement,currency,created_at,commercial_policy_version,term_months,period_start,period_end_exclusive,subscription_term_total,implementation_total "
                "FROM flex_tariff_package_versions WHERE hotel_id=$1 "
                "ORDER BY created_at DESC,id DESC LIMIT 100",
                hotel_id,
            )
            return [
                {
                    "id":str(r["id"]), "hotel_id":str(r["hotel_id"]),
                    "package_kind":r["package_kind"], "version":r["version"],
                    "source_template_id":r["source_template_id"],
                    "title":r["title"],
                    "commercial_policy_version":r["commercial_policy_version"],"term_months":r["term_months"],
                    "period_start":r["period_start"],"period_end_exclusive":r["period_end_exclusive"],
                    "subscription_term_total":str(r["subscription_term_total"]) if r["subscription_term_total"] is not None else None,
                    "implementation_total":str(r["implementation_total"]) if r["implementation_total"] is not None else None,
                    "items":json.loads(r["sku_snapshot"]) if isinstance(r["sku_snapshot"],str) else r["sku_snapshot"],
                    "list_monthly_total":str(r["list_monthly_total"]),
                    "discount_pct":str(r["discount_pct"]),
                    "trial_days":r["trial_days"],
                    "custom_monthly_price":str(r["custom_monthly_price"]) if r["custom_monthly_price"] is not None else None,
                    "proposed_monthly_total":str(r["proposed_monthly_total"]),
                    "state":r["state"], "enforcement":r["enforcement"],
                    "currency":r["currency"].strip(),
                    "created_at":r["created_at"].isoformat(),
                } for r in rows
            ]


@app.post("/v1/platform/tariff-packages", status_code=201)
async def create_tariff_package_proposal(
    payload: NewTariffPackageProposal,
    request: Request,
    principal: PlatformPrincipal = Depends(resolve_platform_principal),
):
    require_admin(principal)
    ensure_package_proposal(payload)
    async with request.app.state.flex_pool.acquire() as conn:
        try:
            async with conn.transaction():
                await as_writer(conn, principal)
                await conn.fetchval(
                    "SELECT pg_advisory_xact_lock(hashtextextended($1,0))",
                    "FLEX_PACKAGE_"+str(payload.hotel_id)+"_"+payload.package_kind,
                )
                if payload.source_template_id is not None:
                    template = await conn.fetchrow(TEMPLATE_SELECT + " WHERE t.id=$1", payload.source_template_id)
                    if (not template or template["package_kind"] != payload.package_kind or
                            set(template["skus"]) != set(payload.skus)):
                        raise HTTPException(422, detail="Template and selected modules do not match")
                hotel = await conn.fetchval(
                    "SELECT status FROM flex_hotels WHERE id=$1",payload.hotel_id
                )
                if hotel not in {"PENDING","ACTIVE"}:
                    raise HTTPException(404, detail="Commercial hotel unavailable")
                if payload.commercial_policy_version is not None:
                    policy_row = await conn.fetchrow(
                        "SELECT version,policy FROM flex_commercial_policy_versions ORDER BY version DESC LIMIT 1"
                    )
                    if not policy_row or policy_row["version"] != payload.commercial_policy_version:
                        raise HTTPException(409, detail="Commercial policy version changed; reload")
                    policy = json.loads(policy_row["policy"]) if isinstance(policy_row["policy"],str) else policy_row["policy"]
                    package = policy["monthly_packages"][payload.package_kind]
                    prices = policy["module_monthly_prices"]
                    included = set(package["modules"])
                    selected = set(payload.skus)
                    if not selected.issubset(prices):
                        raise HTTPException(422, detail="Unknown commercial module")
                    base = Decimal(str(package.get("price",package.get("base_price"))))
                    extra = selected - included
                    if payload.launch_offer:
                        if extra or policy['launch_offer'] != {'discount_pct':40,'months':12,'first_hotels':50,'first_year_only':True,'prepayment_required':True}:
                            raise HTTPException(422, detail='Launch offer policy or add-ons not eligible')
                        await conn.fetchval("SELECT pg_advisory_xact_lock(hashtext('FLEX_LAUNCH_OFFER_50'))")
                        if await conn.fetchval('SELECT EXISTS(SELECT 1 FROM flex_launch_offer_reservations WHERE hotel_id=$1)', payload.hotel_id):
                            raise HTTPException(409, detail='Hotel already has a launch reservation')
                        launch_slot = await conn.fetchval('SELECT min(n) FROM generate_series(1,50) n WHERE NOT EXISTS(SELECT 1 FROM flex_launch_offer_reservations r WHERE r.slot=n)')
                        if launch_slot is None:
                            raise HTTPException(409, detail='Launch offer capacity exhausted')
                    list_total = base + sum((Decimal(str(prices[k])) for k in extra),Decimal("0"))
                    if payload.custom_monthly_price is not None and Decimal(payload.custom_monthly_price) < base:
                        raise HTTPException(422, detail="CUSTOM price below mandatory base")
                    items = [{"sku":"BASE_PMS","monthly_price":str(base),"currency":"KGS",
                              "commercial_policy_version":policy_row["version"],"pricing_source":"COMMERCIAL_PACKAGE"}]
                    items.extend({"sku":k,"monthly_price":str(Decimal("0") if k in included else Decimal(str(prices[k]))),
                                  "currency":"KGS","commercial_policy_version":policy_row["version"],
                                  "included_in_package":k in included} for k in sorted(included | selected))
                else:
                    rows = await conn.fetch(
                        "SELECT s.sku,p.id AS price_id,p.version,p.monthly_price,p.currency "
                        "FROM flex_skus s JOIN LATERAL ( "
                        "SELECT id,version,monthly_price,currency FROM flex_price_versions "
                        "WHERE sku=s.sku AND valid_from<=($2::date::timestamp AT TIME ZONE 'Asia/Bishkek') "
                        "AND (valid_to IS NULL OR valid_to>($2::date::timestamp AT TIME ZONE 'Asia/Bishkek')) "
                        "ORDER BY valid_from DESC,version DESC LIMIT 1 "
                        ") p ON true WHERE s.sku=ANY($1::text[]) "
                        "AND s.product_status='AVAILABLE' AND s.is_core=false AND p.currency='KGS' "
                        "ORDER BY s.sku",
                        payload.skus,payload.period_start,
                    )
                    if len(rows)!=len(payload.skus):
                        raise HTTPException(
                            422, detail="Only published non-core SKU prices effective on start date"
                        )
                    items=[
                        {"sku":r["sku"],"price_version_id":str(r["price_id"]),
                         "price_version":r["version"],"monthly_price":str(r["monthly_price"]),
                         "currency":"KGS"} for r in rows
                    ]
                    list_total=sum((r["monthly_price"] for r in rows),Decimal("0.00"))
                discount=Decimal(payload.discount_pct)
                months = start = end = term_total = implementation = None
                if payload.commercial_policy_version is not None:
                    months = payload.term_months or 1
                    start = payload.period_start
                    year, month = divmod(start.year*12+start.month-1+months,12)
                    end = date(year,month+1,min(start.day,monthrange(year,month+1)[1]))
                    if payload.standard_term_discount:
                        discount = Decimal(str(policy["term_discounts_pct"][str(months)]))
                    if payload.launch_offer:
                        discount = Decimal('40')
                    implementation = Decimal(str(policy["implementation_fee"])) if payload.include_implementation else Decimal("0")
                custom=(Decimal(payload.custom_monthly_price)
                        if payload.custom_monthly_price is not None else None)
                total=(custom if custom is not None else
                       list_total*(Decimal(100)-discount)/Decimal(100)).quantize(
                           Decimal("0.01"),rounding=ROUND_HALF_UP
                       )
                if months is not None:
                    term_total = ((custom if custom is not None else list_total*(Decimal(100)-discount)/Decimal(100))*months).quantize(Decimal("0.01"),rounding=ROUND_HALF_UP)
                previous=await conn.fetchval(
                    "SELECT coalesce(max(version),0) FROM flex_tariff_package_versions "
                    "WHERE hotel_id=$1 AND package_kind=$2",
                    payload.hotel_id,payload.package_kind,
                )
                version=previous+1
                row=await conn.fetchrow(
                    "INSERT INTO flex_tariff_package_versions("
                    "hotel_id,package_kind,version,title,sku_snapshot,"
                    "list_monthly_total,discount_pct,trial_days,custom_monthly_price,"
                     "proposed_monthly_total,created_by,source_template_id,commercial_policy_version,term_months,period_start,period_end_exclusive,subscription_term_total,implementation_total) "
                    "VALUES($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) "
                    "RETURNING id,created_at",
                    payload.hotel_id,payload.package_kind,version,payload.title,
                    json.dumps(items),list_total,discount,payload.trial_days,
                    custom,total,principal.subject_id,payload.source_template_id,payload.commercial_policy_version,months,start,end,term_total,implementation,
                )
                if payload.launch_offer:
                    await conn.execute('INSERT INTO flex_launch_offer_reservations(hotel_id,slot,offer_id,created_by) VALUES($1,$2,$3,$4)',payload.hotel_id,launch_slot,row['id'],principal.subject_id)
                return {
                    "launch_offer_reserved":payload.launch_offer,
                    "launch_offer_slot":launch_slot if payload.launch_offer else None,
                    "id":str(row["id"]),"hotel_id":str(payload.hotel_id),
                    "package_kind":payload.package_kind,"version":version,
                    "source_template_id":payload.source_template_id,
                    "items":items,"list_monthly_total":str(list_total),
                    "term_months":months,"period_start":start,"period_end_exclusive":end,
                    "subscription_term_total":str(term_total) if term_total is not None else None,
                    "implementation_total":str(implementation) if implementation is not None else None,
                    "discount_pct":str(discount),"trial_days":payload.trial_days,
                    "custom_monthly_price":str(custom) if custom is not None else None,
                    "proposed_monthly_total":str(total),"currency":"KGS",
                    "state":"DRAFT","enforcement":"OFF",
                    "subscription_activated":False,"payments_enabled":False,
                }
        except (asyncpg.UniqueViolationError,asyncpg.CheckViolationError):
            raise HTTPException(409,detail="Tariff proposal version conflict") from None


@app.get("/v1/platform/subscription-drafts")
async def drafts(
    request: Request,
    hotel_id: uuid.UUID | None = Query(None),
    principal: PlatformPrincipal = Depends(resolve_platform_principal),
):
    require_catalog_reader(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_catalog_reader(conn, principal)
            rows = await conn.fetch(
                "SELECT id,hotel_id,version,title,period_start,period_end,enforcement,state,"
                " currency,items,proposed_monthly_total,created_by,created_at "
                "FROM flex_subscription_configuration_drafts "
                "WHERE ($1::uuid IS NULL OR hotel_id=$1) "
                "ORDER BY created_at DESC,id DESC LIMIT 100",
                hotel_id,
            )
            return [
                {
                    "id": str(r["id"]), "hotel_id": str(r["hotel_id"]),
                    "version": r["version"], "title": r["title"],
                    "period_start": r["period_start"].isoformat(),
                    "period_end": r["period_end"].isoformat(),
                    "state": "DRAFT", "enforcement": "OFF",
                    "currency": "KGS", "items": json.loads(r['items']) if isinstance(r['items'], str) else r['items'],
                    "proposed_monthly_total": str(r["proposed_monthly_total"]),
                    "created_at": r["created_at"].isoformat(),
                }
                for r in rows
            ]


@app.post("/v1/platform/subscription-drafts", status_code=201)
async def create_configuration_draft(
    payload: NewConfigurationDraft, request: Request,
    principal: PlatformPrincipal = Depends(resolve_platform_principal),
):
    require_admin(principal)
    ensure_draft_period(payload)
    async with request.app.state.flex_pool.acquire() as conn:
        try:
            async with conn.transaction():
                await as_writer(conn, principal)
                await conn.fetchval(
                    "SELECT pg_advisory_xact_lock(hashtextextended($1,0))",
                    "FLEX_DRAFT_" + str(payload.hotel_id),
                )
                hotel = await conn.fetchval(
                    "SELECT status FROM flex_hotels WHERE id=$1", payload.hotel_id
                )
                if hotel not in {"PENDING", "ACTIVE"}:
                    raise HTTPException(404, detail="Hotel is not available for a draft")
                rows = await conn.fetch(
                    "SELECT s.sku, p.id AS price_id,p.version,p.monthly_price,p.currency "
                    "FROM flex_skus s JOIN LATERAL ( "
                    "SELECT id,version,monthly_price,currency FROM flex_price_versions "
                    "WHERE sku=s.sku AND valid_from <= ($2::date::timestamp AT TIME ZONE 'Asia/Bishkek') "
                    "AND (valid_to IS NULL OR valid_to > ($2::date::timestamp AT TIME ZONE 'Asia/Bishkek')) "
                    "ORDER BY valid_from DESC,version DESC LIMIT 1 "
                    ") p ON true WHERE s.sku = ANY($1::text[]) AND s.product_status='AVAILABLE' "
                    "AND s.is_core=false ORDER BY s.sku",
                    payload.skus, payload.period_start,
                )
                if len(rows) != len(payload.skus):
                    raise HTTPException(
                        422, detail="Only published non-core SKU prices effective on period start"
                    )
                snapshots = [
                    {
                        "sku": r["sku"], "price_version_id": str(r["price_id"]),
                        "price_version": r["version"],
                        "monthly_price": str(r["monthly_price"]),
                        "currency": "KGS",
                    }
                    for r in rows
                ]
                total = sum((r["monthly_price"] for r in rows), Decimal("0.00"))
                previous = await conn.fetchval(
                    "SELECT coalesce(max(version),0) FROM flex_subscription_configuration_drafts "
                    "WHERE hotel_id=$1", payload.hotel_id,
                )
                version = previous + 1
                record = await conn.fetchrow(
                    "INSERT INTO flex_subscription_configuration_drafts("
                    "hotel_id,version,title,period_start,period_end,enforcement,state,"
                    "currency,items,proposed_monthly_total,created_by) "
                    "VALUES($1,$2,$3,$4,$5,'OFF','DRAFT','KGS',$6::jsonb,$7,$8) "
                    "RETURNING id,created_at",
                    payload.hotel_id, version, payload.title,
                    payload.period_start, payload.period_end,
                    json.dumps(snapshots, ensure_ascii=False),
                    total, principal.subject_id,
                )
                return {
                    "id": str(record["id"]), "hotel_id": str(payload.hotel_id),
                    "version": version, "state": "DRAFT", "enforcement": "OFF",
                    "items": snapshots, "currency": "KGS",
                    "proposed_monthly_total": str(total),
                    "subscription_activated": False, "payments_enabled": False,
                }
        except (asyncpg.UniqueViolationError, asyncpg.CheckViolationError):
            raise HTTPException(409, detail="Concurrent draft or invalid constraints") from None


class CustomerProfileRevision(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    hotel_id: uuid.UUID
    expected_version: int = Field(strict=True, ge=0)
    contact_name: str = Field(max_length=180)
    contact_email: str = Field(max_length=254)
    contact_phone: str = Field(max_length=40)
    responsible_name: str = Field(max_length=180)

    @field_validator("contact_email")
    @classmethod
    def validate_email(cls, value):
        if value and not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value):
            raise ValueError("Invalid contact email")
        return value


class AgreementDraftRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    hotel_id: uuid.UUID
    offer_id: uuid.UUID


class InvoicePreviewRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    hotel_id: uuid.UUID
    agreement_id: uuid.UUID


async def commercial_hotel_lock(conn, hotel_id):
    await conn.execute("SELECT pg_advisory_xact_lock(hashtext($1))", "FLEX_CUSTOMER:"+str(hotel_id))
    if not await conn.fetchval("SELECT EXISTS(SELECT 1 FROM flex_hotels WHERE id=$1 AND status IN ('PENDING','ACTIVE'))",hotel_id):
        raise HTTPException(404,detail="Commercial hotel unavailable")


@app.get("/v1/platform/customer-profile")
async def customer_profile(request: Request, hotel_id: uuid.UUID=Query(...),
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_writer(conn,principal)
            rows=await conn.fetch("SELECT * FROM flex_hotel_profile_versions WHERE hotel_id=$1 ORDER BY version DESC",hotel_id)
            return {"current":dict(rows[0]) if rows else None,"history":[dict(r) for r in rows]}


@app.post("/v1/platform/customer-profile",status_code=201)
async def save_customer_profile(payload: CustomerProfileRevision,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn,principal)
            await commercial_hotel_lock(conn,payload.hotel_id)
            version=await conn.fetchval("SELECT coalesce(max(version),0) FROM flex_hotel_profile_versions WHERE hotel_id=$1",payload.hotel_id)
            if version!=payload.expected_version:
                raise HTTPException(409,detail="Customer profile revision changed")
            row=await conn.fetchrow("INSERT INTO flex_hotel_profile_versions(hotel_id,version,contact_name,contact_email,contact_phone,responsible_name,created_by) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *",
                payload.hotel_id,version+1,payload.contact_name,payload.contact_email,payload.contact_phone,payload.responsible_name,principal.subject_id)
            return dict(row)


def draft_agreement_response(row):
    data=dict(row)
    if isinstance(data["terms"],str):
        data["terms"]=json.loads(data["terms"])
    return data


@app.get("/v1/platform/agreement-drafts")
async def agreement_drafts(request: Request,hotel_id: uuid.UUID=Query(...),
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_writer(conn,principal)
            rows=await conn.fetch("SELECT * FROM flex_commercial_agreement_versions WHERE hotel_id=$1 ORDER BY version DESC",hotel_id)
            previews=await conn.fetch("SELECT * FROM flex_non_issuable_invoice_previews WHERE hotel_id=$1 ORDER BY created_at DESC",hotel_id)
            approvals=await conn.fetch("SELECT * FROM flex_agreement_internal_approvals WHERE hotel_id=$1 ORDER BY approved_at DESC",hotel_id)
            acceptances=await conn.fetch("SELECT * FROM flex_customer_agreement_acceptances WHERE hotel_id=$1 ORDER BY accepted_at DESC",hotel_id)
            return {"agreements":[draft_agreement_response(r) for r in rows],"previews":[dict(r) for r in previews],"approvals":[dict(r) for r in approvals],"acceptances":[dict(r) for r in acceptances]}


@app.post("/v1/platform/agreement-drafts",status_code=201)
async def create_agreement_draft(payload: AgreementDraftRequest,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    import hashlib
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn,principal)
            await commercial_hotel_lock(conn,payload.hotel_id)
            offer=await conn.fetchrow("SELECT * FROM flex_tariff_package_versions WHERE id=$1 AND hotel_id=$2 AND commercial_policy_version IS NOT NULL AND term_months IS NOT NULL",payload.offer_id,payload.hotel_id)
            if offer is None:
                raise HTTPException(404,detail="Versioned commercial offer unavailable for hotel")
            existing=await conn.fetchrow("SELECT * FROM flex_commercial_agreement_versions WHERE source_offer_id=$1",payload.offer_id)
            if existing:
                return draft_agreement_response(existing)
            version=await conn.fetchval("SELECT coalesce(max(version),0)+1 FROM flex_commercial_agreement_versions WHERE hotel_id=$1",payload.hotel_id)
            items=offer["sku_snapshot"]
            if isinstance(items,str):
                items=json.loads(items)
            terms={"source_offer_id":str(offer["id"]),"hotel_id":str(payload.hotel_id),
                "package_kind":offer["package_kind"],"policy_version":offer["commercial_policy_version"],
                "items":items,"currency":"KGS","term_months":offer["term_months"],
                "period_start":offer["period_start"].isoformat(),
                "period_end_exclusive":offer["period_end_exclusive"].isoformat(),
                "subscription_term_total":str(offer["subscription_term_total"]),
                "implementation_total":str(offer["implementation_total"]),
                "discount_pct":str(offer["discount_pct"]),"tax_status":"NOT_CALCULATED"}
            encoded=json.dumps(terms,sort_keys=True,separators=(",",":"),ensure_ascii=False)
            digest=hashlib.sha256(encoded.encode()).hexdigest()
            row=await conn.fetchrow("INSERT INTO flex_commercial_agreement_versions(hotel_id,version,state,terms,terms_digest,effective_from,source_offer_id,draft_created_by) VALUES($1,$2,'DRAFT',$3::jsonb,$4,$5,$6,$7) RETURNING *",
                payload.hotel_id,version,encoded,digest,offer["period_start"],payload.offer_id,principal.subject_id)
            return draft_agreement_response(row)


@app.post("/v1/platform/invoice-previews",status_code=201)
async def create_invoice_preview(payload: InvoicePreviewRequest,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    import hashlib
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn,principal)
            await commercial_hotel_lock(conn,payload.hotel_id)
            row=await conn.fetchrow("SELECT a.terms_digest,p.period_start,p.period_end_exclusive,p.subscription_term_total,p.implementation_total FROM flex_commercial_agreement_versions a JOIN flex_tariff_package_versions p ON p.id=a.source_offer_id WHERE a.id=$1 AND a.hotel_id=$2 AND a.state='DRAFT'",payload.agreement_id,payload.hotel_id)
            if row is None:
                raise HTTPException(404,detail="Draft agreement unavailable for hotel")
            amount=row["subscription_term_total"]+row["implementation_total"]
            if amount>=Decimal("10000000000000000"):
                raise HTTPException(422,detail="Preview amount exceeds storage limit")
            digest=hashlib.sha256(("FLEX_NON_ISSUABLE:"+str(payload.agreement_id)+":"+row["terms_digest"]).encode()).hexdigest()
            existing=await conn.fetchrow("SELECT * FROM flex_non_issuable_invoice_previews WHERE hotel_id=$1 AND agreement_version_id=$2 AND preview_sha256=$3",payload.hotel_id,payload.agreement_id,digest)
            if existing:
                return dict(existing)
            saved=await conn.fetchrow("INSERT INTO flex_non_issuable_invoice_previews(hotel_id,agreement_version_id,preview_sha256,quote_sha256,period_start,period_end,amount_before_unresolved_taxes) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *",
                payload.hotel_id,payload.agreement_id,digest,row["terms_digest"],row["period_start"],row["period_end_exclusive"]-timedelta(days=1),amount)
            return dict(saved)


def issued_invoice_balance_status(row):
    """Derived display status, never mutate the immutable invoice/receipt ledger."""
    fields=("amount_due","net_confirmed_cash","net_applied_to_lines","outstanding","unapplied_cash_credit")
    if (any(row[k]<0 for k in fields)
        or row["amount_due"]!=row["net_applied_to_lines"]+row["outstanding"]
        or row["net_confirmed_cash"]!=row["net_applied_to_lines"]+row["unapplied_cash_credit"]):
        return "RECONCILIATION_ERROR"
    if row["outstanding"]==0:
        return "PAID"
    return "PARTIALLY_PAID" if row["net_applied_to_lines"]>0 else "ISSUED"


@app.get("/v1/platform/financial-reconciliation")
async def financial_reconciliation(request: Request,hotel_id: uuid.UUID=Query(...),
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    return await _read_financial_reconciliation(request,hotel_id)


@app.get("/v1/platform/billing-review")
async def billing_review(request: Request,hotel_id: uuid.UUID|None=Query(None),
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    """Read-only reconciliation for MFA-verified BILLING and explicitly granted hotels."""
    if principal.role!="BILLING" or not platform_action_allowed(principal,action="RECONCILE_PAYMENTS"):
        raise HTTPException(403,detail="BILLING with MFA required")
    if hotel_id is not None:
        if str(hotel_id) not in principal.hotel_ids:
            raise HTTPException(404,detail="Commercial hotel unavailable")
        report=await _read_financial_reconciliation(request,hotel_id)
        return {"role":"BILLING","mode":"QA_READ_ONLY","data_provenance":"QA_ONLY_NOT_BANK_RECONCILED",**report}
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await _switch_to_reader(conn,"flex_platform_admin_reader","flex.unused","1")
            hotels=await conn.fetch("SELECT id,display_name,status FROM flex_hotels WHERE id=ANY($1::uuid[]) ORDER BY display_name,id",
                [uuid.UUID(h) for h in principal.hotel_ids])
            return {"role":"BILLING","mode":"QA_READ_ONLY","hotels":[dict(h) for h in hotels],
                "data_provenance":"QA_ONLY_NOT_BANK_RECONCILED","payments_enabled":False,"payouts_enabled":False}


@app.get("/v1/platform/access-roster")
async def platform_access_roster(request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    """Minimum read-only account-role directory; every request requires SUPER_ADMIN MFA."""
    if principal.role!="SUPER_ADMIN" or not principal.mfa_verified:
        raise HTTPException(403,detail="SUPER_ADMIN with verified MFA required")
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await _switch_to_reader(conn,"flex_super_admin_identity_reader",
                                    "flex.super_admin_mfa_verified","true")
            rows=await conn.fetch("""SELECT m.subject_id,m.role,m.active,m.created_at,m.updated_at,
                g.hotel_id,h.display_name AS hotel_name
                FROM flex_platform_memberships m
                LEFT JOIN flex_platform_hotel_grants g ON g.subject_id=m.subject_id
                LEFT JOIN flex_hotels h ON h.id=g.hotel_id
                ORDER BY m.role,m.subject_id,h.display_name,h.id""")
            available_hotels=await conn.fetch("SELECT id,display_name FROM flex_hotels ORDER BY display_name,id")
            members_by_subject={}
            for row in rows:
                member=members_by_subject.get(row["subject_id"])
                if member is None:
                    member={"subject_id":row["subject_id"],"role":row["role"],
                        "active":row["active"],"created_at":row["created_at"],
                        "updated_at":row["updated_at"],"hotels":[]}
                    members_by_subject[row["subject_id"]]=member
                if row["hotel_id"] is not None:
                    member["hotels"].append({"hotel_id":str(row["hotel_id"]),
                        "hotel_name":row["hotel_name"]})
            members=list(members_by_subject.values())
            return {"mode":"QA_READ_ONLY","members":members,
                "available_hotels":[{"hotel_id":str(row["id"]),"hotel_name":row["display_name"]} for row in available_hotels],
                "payments_enabled":False,"payouts_enabled":False}


class OwnerHotelGrantReplacement(BaseModel):
    model_config = ConfigDict(extra="forbid")
    hotel_ids: list[uuid.UUID] = Field(min_length=1, max_length=50)

    @field_validator("hotel_ids")
    @classmethod
    def unique_hotels(cls, value):
        if len(set(value)) != len(value):
            raise ValueError("Hotel IDs must be unique")
        return value


@app.put("/v1/platform/access-roster/{subject_id}/hotel-grants")
async def replace_owner_hotel_grants(subject_id: str, payload: OwnerHotelGrantReplacement,
    request: Request, principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    """Replace hotel grants for an existing active HOTEL_OWNER; no identity or role changes."""
    if principal.role!="SUPER_ADMIN" or not principal.mfa_verified:
        raise HTTPException(403,detail="SUPER_ADMIN with verified MFA required")
    if subject_id==principal.subject_id:
        raise HTTPException(409,detail="Self-service access changes are not allowed")
    requested=sorted(payload.hotel_ids,key=str)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(isolation="serializable"):
            await conn.execute("SELECT set_config('flex.actor_subject_id',$1,true)",principal.subject_id)
            await conn.execute("SELECT set_config('flex.super_admin_mfa_verified','true',true)")
            await conn.execute("SET LOCAL ROLE flex_super_admin_access_writer")
            await conn.execute("SELECT pg_advisory_xact_lock(hashtext($1))",subject_id)
            member=await conn.fetchrow(
                "SELECT role,active FROM flex_platform_memberships WHERE subject_id=$1",subject_id)
            if member is None or member["role"]!="HOTEL_OWNER" or not member["active"]:
                raise HTTPException(404,detail="Active hotel owner not found")
            hotels=await conn.fetch("SELECT id,display_name FROM flex_hotels WHERE id=ANY($1::uuid[])",requested)
            if len(hotels)!=len(requested):
                raise HTTPException(422,detail="Every selected hotel must exist")
            existing=sorted(await conn.fetchval(
                "SELECT coalesce(array_agg(hotel_id ORDER BY hotel_id),ARRAY[]::uuid[]) "
                "FROM flex_platform_hotel_grants WHERE subject_id=$1",subject_id),key=str)
            if existing!=requested:
                removed=sorted(set(existing)-set(requested),key=str)
                if removed:
                    await conn.execute(
                        "DELETE FROM flex_platform_hotel_grants WHERE subject_id=$1 AND hotel_id=ANY($2::uuid[])",
                        subject_id,removed)
                added=sorted(set(requested)-set(existing),key=str)
                if added:
                    await conn.executemany(
                        "INSERT INTO flex_platform_hotel_grants(subject_id,hotel_id,granted_by) VALUES($1,$2,$3)",
                        [(subject_id,hotel_id,principal.subject_id) for hotel_id in added])
                await conn.execute(
                    "INSERT INTO flex_audit_events(platform_subject_id,action,resource_type,resource_id,metadata) "
                    "VALUES($1,'HOTEL_OWNER_GRANTS_REPLACED','platform_membership',$2,$3::jsonb)",
                    principal.subject_id,subject_id,json.dumps({
                        "before":[str(value) for value in existing],
                        "after":[str(value) for value in requested]}))
            return {"mode":"QA_ACCESS_UPDATED","subject_id":subject_id,
                "hotels":[{"hotel_id":str(row["id"]),"hotel_name":row["display_name"]} for row in sorted(hotels,key=lambda x:x["id"])],
                "payments_enabled":False,"payouts_enabled":False}


async def _read_financial_reconciliation(request,hotel_id):
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            await conn.execute("SELECT set_config('flex.authorized_hotel_id',$1,true)",str(hotel_id))
            await conn.execute("SET LOCAL ROLE flex_platform_admin_reader")
            if not await conn.fetchval("SELECT EXISTS(SELECT 1 FROM flex_hotels WHERE id=$1)",hotel_id):
                raise HTTPException(404,detail="Commercial hotel unavailable")
            # Issued invoices only; NON_ISSUABLE previews are never receivables.
            rows=await conn.fetch("SELECT b.*,i.invoice_number,i.status,i.due_at,e.issued_at,e.agreement_version_id,e.period_start,e.period_end,e.net_amount,e.tax_amount,e.total_amount FROM flex_refund_adjusted_invoice_balances b JOIN flex_issued_invoice_records e ON e.invoice_id=b.invoice_id AND e.hotel_id=b.hotel_id JOIN flex_invoices i ON i.id=b.invoice_id AND i.hotel_id=b.hotel_id WHERE b.hotel_id=$1 AND i.status IN ('ISSUED','PARTIALLY_PAID','PAID') ORDER BY e.issued_at DESC,b.invoice_id",hotel_id)
            fields=("amount_due","net_confirmed_cash","net_applied_to_lines","outstanding","unapplied_cash_credit")
            totals={key:sum((r[key] for r in rows),Decimal("0.00")) for key in fields}
            def reconciled(r):
                return (r["amount_due"]==r["net_applied_to_lines"]+r["outstanding"]
                    and r["net_confirmed_cash"]==r["net_applied_to_lines"]+r["unapplied_cash_credit"]
                    and all(r[key]>=0 for key in fields))
            return {"hotel_id":str(hotel_id),"currency":"KGS","invoice_count":len(rows),
                    "totals":{k:str(v) for k,v in totals.items()},
                    "reconciled":all(reconciled(r) for r in rows),
                    "invoices":[{**dict(r),"balance_status":issued_invoice_balance_status(r),
                        **{k:str(r[k]) for k in (*fields,"net_amount","tax_amount","total_amount")}} for r in rows],
                    "payments_enabled":False,"payouts_enabled":False}


class AgreementInternalApproval(BaseModel):
    model_config = ConfigDict(extra="forbid")
    hotel_id: uuid.UUID
    agreement_id: uuid.UUID
    terms_digest: str = Field(pattern=r"^[a-f0-9]{64}$")
    acknowledged: bool = Field(strict=True)


@app.post("/v1/platform/agreement-internal-approvals",status_code=201)
async def approve_agreement_internally(payload: AgreementInternalApproval,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    if payload.acknowledged is not True:
        raise HTTPException(422,detail="Internal review acknowledgement required")
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn,principal)
            await commercial_hotel_lock(conn,payload.hotel_id)
            row=await conn.fetchrow("SELECT id,terms_digest FROM flex_commercial_agreement_versions WHERE id=$1 AND hotel_id=$2 AND state='DRAFT' AND source_offer_id IS NOT NULL",payload.agreement_id,payload.hotel_id)
            if row is None:
                raise HTTPException(404,detail="Draft agreement unavailable for hotel")
            if row["terms_digest"]!=payload.terms_digest:
                raise HTTPException(409,detail="Agreement terms digest mismatch")
            await conn.execute("INSERT INTO flex_agreement_internal_approvals(agreement_id,hotel_id,terms_digest,approved_by) VALUES($1,$2,$3,$4) ON CONFLICT(agreement_id) DO NOTHING",payload.agreement_id,payload.hotel_id,payload.terms_digest,principal.subject_id)
            saved=await conn.fetchrow("SELECT * FROM flex_agreement_internal_approvals WHERE agreement_id=$1",payload.agreement_id)
            return {**dict(saved),"state":"INTERNALLY_APPROVED","client_signed":False,"subscription_activated":False,"payments_enabled":False}


class AgreementVersionKey(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    hotel_id: uuid.UUID
    agreement_id: uuid.UUID
    terms_digest: str = Field(pattern=r"^[a-f0-9]{64}$")


class DocumentedAcceptance(AgreementVersionKey):
    signed_on: date
    document_ref: str = Field(min_length=1, max_length=180)


@app.post("/v1/platform/documented-acceptances", status_code=201)
async def record_documented_acceptance(payload: DocumentedAcceptance, request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    if payload.signed_on > datetime.now(ZoneInfo("Asia/Bishkek")).date():
        raise HTTPException(422, detail="Document date is in the future")
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn, principal)
            await commercial_hotel_lock(conn, payload.hotel_id)
            version = (payload.agreement_id, payload.hotel_id, payload.terms_digest)
            approved = await conn.fetchval("""SELECT 1 FROM flex_agreement_internal_approvals
                WHERE agreement_id=$1 AND hotel_id=$2 AND terms_digest=$3""", *version)
            if not approved:
                raise HTTPException(409, detail="Approved agreement version required")
            await conn.execute("""INSERT INTO flex_customer_agreement_acceptances
                (agreement_id,hotel_id,terms_digest,accepted_by,signed_on,document_ref)
                VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(agreement_id) DO NOTHING""",
                *version, principal.subject_id, payload.signed_on, payload.document_ref)
            row = await conn.fetchrow("""SELECT agreement_id,hotel_id,terms_digest,signed_on,document_ref
                FROM flex_customer_agreement_acceptances WHERE agreement_id=$1""", payload.agreement_id)
            if not row or row["signed_on"] != payload.signed_on or row["document_ref"] != payload.document_ref:
                raise HTTPException(409, detail="Agreement already has different acceptance evidence")
            return {**dict(row), "payments_enabled": False}


@app.post("/v1/platform/synthetic-activations", status_code=201)
async def activate_synthetic_subscription(payload: AgreementVersionKey, request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn, principal)
            await commercial_hotel_lock(conn, payload.hotel_id)
            version = (payload.agreement_id, payload.hotel_id, payload.terms_digest)
            accepted = await conn.fetchval("""SELECT 1 FROM flex_customer_agreement_acceptances
                WHERE agreement_id=$1 AND hotel_id=$2 AND terms_digest=$3""", *version)
            if not accepted:
                raise HTTPException(409, detail="Accepted agreement version required")
            existing = await conn.fetchrow("""SELECT agreement_id,hotel_id,terms_digest,activated_at
                FROM flex_qa_subscription_activations
                WHERE agreement_id=$1 AND hotel_id=$2 AND terms_digest=$3""", *version)
            if existing:
                return {**dict(existing), "state": "ACTIVE_SYNTHETIC", "payments_enabled": False}
            # A renewal can start at the exclusive end of the preceding term.
            # Until a supersession/cancellation is recorded, do not activate overlapping terms.
            overlapping = await conn.fetchval("""SELECT EXISTS (
                SELECT 1 FROM flex_qa_subscription_activations q
                JOIN flex_commercial_agreement_versions prior ON prior.id=q.agreement_id AND prior.hotel_id=q.hotel_id
                JOIN flex_tariff_package_versions pp ON pp.id=prior.source_offer_id AND pp.hotel_id=prior.hotel_id
                JOIN flex_commercial_agreement_versions candidate ON candidate.id=$1 AND candidate.hotel_id=$2
                JOIN flex_tariff_package_versions cp ON cp.id=candidate.source_offer_id AND cp.hotel_id=candidate.hotel_id
                WHERE q.hotel_id=$2 AND q.agreement_id<>$1
                  AND pp.period_start<cp.period_end_exclusive
                  AND cp.period_start<pp.period_end_exclusive
                )""", payload.agreement_id, payload.hotel_id)
            if overlapping:
                raise HTTPException(409, detail="Subscription term overlaps an existing activation; use the next available period")
            await conn.execute("""INSERT INTO flex_qa_subscription_activations
                (agreement_id,hotel_id,terms_digest,activated_by) VALUES($1,$2,$3,$4)
                ON CONFLICT(agreement_id) DO NOTHING""", *version, principal.subject_id)
            row = await conn.fetchrow("""SELECT agreement_id,hotel_id,terms_digest,activated_at
                FROM flex_qa_subscription_activations WHERE agreement_id=$1""", payload.agreement_id)
            return {**dict(row), "state": "ACTIVE_SYNTHETIC", "payments_enabled": False}


class QASubscriptionLifecycleAction(BaseModel):
    model_config=ConfigDict(extra="forbid",str_strip_whitespace=True)
    hotel_id: uuid.UUID
    agreement_id: uuid.UUID
    expected_revision: int = Field(strict=True,ge=0,le=2147483646)
    action: str = Field(pattern=r"^(GRACE|SUSPEND|RESUME|CANCEL)$")
    reason: str = Field(min_length=1,max_length=500)
    grace_end_exclusive: date | None = None


@app.post("/v1/platform/qa-subscription-lifecycle",status_code=201)
async def qa_subscription_lifecycle(payload: QASubscriptionLifecycleAction,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn,principal)
            await commercial_hotel_lock(conn,payload.hotel_id)
            active=await conn.fetchval("""SELECT 1 FROM flex_qa_subscription_activations
                WHERE agreement_id=$1 AND hotel_id=$2""",payload.agreement_id,payload.hotel_id)
            if not active:
                raise HTTPException(404,detail="Activated QA subscription not found")
            rows=await conn.fetch("""SELECT agreement_id,hotel_id,revision,action,grace_end_exclusive,reason,created_at,created_by
                FROM flex_qa_subscription_lifecycle WHERE agreement_id=$1 AND hotel_id=$2
                ORDER BY revision DESC LIMIT 1""",payload.agreement_id,payload.hotel_id)
            last=rows[0] if rows else None
            revision=last["revision"] if last else 0
            if last and revision==payload.expected_revision+1 and all(last[k]==getattr(payload,k) for k in ("action","reason","grace_end_exclusive")):
                return {**dict(last),"enforcement":"OFF","payments_enabled":False}
            if revision!=payload.expected_revision:
                raise HTTPException(409,detail="Subscription state changed; reload")
            prior=last["action"] if last else "RESUME"
            allowed={"RESUME":{"GRACE","SUSPEND","CANCEL"},"GRACE":{"GRACE","SUSPEND","RESUME","CANCEL"},
                     "SUSPEND":{"RESUME","CANCEL"},"CANCEL":set()}
            if payload.action not in allowed[prior]:
                raise HTTPException(409,detail="Subscription transition not allowed")
            today=datetime.now(ZoneInfo("Asia/Bishkek")).date()
            if payload.action=="GRACE":
                if payload.grace_end_exclusive is None or payload.grace_end_exclusive<=today:
                    raise HTTPException(422,detail="Specify a future exclusive grace end date")
            elif payload.grace_end_exclusive is not None:
                raise HTTPException(422,detail="Grace end date is only valid for a grace action")
            saved=await conn.fetchrow("""INSERT INTO flex_qa_subscription_lifecycle
                (agreement_id,hotel_id,revision,action,grace_end_exclusive,reason,created_by)
                VALUES($1,$2,$3,$4,$5,$6,$7)
                RETURNING agreement_id,hotel_id,revision,action,grace_end_exclusive,reason,created_at,created_by""",
                payload.agreement_id,payload.hotel_id,revision+1,payload.action,payload.grace_end_exclusive,payload.reason,principal.subject_id)
            return {**dict(saved),"enforcement":"OFF","payments_enabled":False}


@app.get("/v1/platform/subscription-notices")
async def subscription_notices(request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    today=datetime.now(ZoneInfo("Asia/Bishkek")).date()
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_writer(conn,principal)
            rows=await conn.fetch("""WITH activated AS (
                SELECT q.hotel_id,q.agreement_id,h.display_name,p.period_start,p.period_end_exclusive,
                    p.package_kind,l.action,l.grace_end_exclusive
                FROM flex_qa_subscription_activations q
                JOIN flex_hotels h ON h.id=q.hotel_id
                JOIN flex_commercial_agreement_versions a ON a.id=q.agreement_id AND a.hotel_id=q.hotel_id
                JOIN flex_tariff_package_versions p ON p.id=a.source_offer_id AND p.hotel_id=a.hotel_id
                LEFT JOIN LATERAL (
                    SELECT action,grace_end_exclusive FROM flex_qa_subscription_lifecycle
                    WHERE agreement_id=q.agreement_id AND hotel_id=q.hotel_id ORDER BY revision DESC LIMIT 1
                ) l ON true
                WHERE h.status IN ('ACTIVE','PENDING') AND a.state='DRAFT'
            ), notices AS (
                SELECT a.hotel_id,a.agreement_id,a.display_name,a.package_kind,a.period_end_exclusive AS due_on,
                    CASE WHEN a.period_end_exclusive <= $1::date THEN 'TERM_EXPIRED' ELSE 'TERM_END' END AS kind
                FROM activated a WHERE a.action IS DISTINCT FROM 'CANCEL'
                    AND a.period_end_exclusive <= $1::date+30
                    AND NOT EXISTS (
                        SELECT 1 FROM activated n WHERE n.hotel_id=a.hotel_id AND n.agreement_id<>a.agreement_id
                        AND n.action IS DISTINCT FROM 'CANCEL'
                        AND n.period_start<=GREATEST(a.period_end_exclusive,$1::date)
                        AND n.period_end_exclusive>GREATEST(a.period_end_exclusive,$1::date)
                    )
                UNION ALL
                SELECT hotel_id,agreement_id,display_name,package_kind,grace_end_exclusive,
                    CASE WHEN grace_end_exclusive <= $1::date THEN 'GRACE_EXPIRED' ELSE 'GRACE_END' END
                FROM activated WHERE action='GRACE' AND grace_end_exclusive <= $1::date+30
            )
            SELECT *,count(*) OVER() AS total_count FROM notices
            ORDER BY due_on,hotel_id,agreement_id,kind LIMIT 100""",today)
            return {"as_of":today,"window_days":30,"total":rows[0]["total_count"] if rows else 0,
                "notices":[{**{k:v for k,v in dict(r).items() if k!="total_count"},
                    "days_remaining":(r["due_on"]-today).days} for r in rows],
                "delivery":"IN_APP_ONLY","enforcement":"OFF","payments_enabled":False}


@app.get("/v1/platform/subscription-plans")
async def subscription_plans(request: Request,hotel_id: uuid.UUID=Query(...),
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            await as_writer(conn,principal)
            rows=await conn.fetch("""SELECT a.id AS agreement_id,a.hotel_id,a.version,a.terms_digest,
                p.id AS offer_id,p.package_kind,p.commercial_policy_version,p.term_months,p.period_start,
                p.period_end_exclusive,p.sku_snapshot,p.subscription_term_total,p.implementation_total,
                r.approved_at,c.accepted_at,q.activated_at,
                i.trial_start,i.trial_end_exclusive
                FROM flex_agreement_internal_approvals r
                JOIN flex_commercial_agreement_versions a ON a.id=r.agreement_id AND a.hotel_id=r.hotel_id AND a.terms_digest=r.terms_digest
                JOIN flex_tariff_package_versions p ON p.id=a.source_offer_id AND p.hotel_id=a.hotel_id
                LEFT JOIN flex_customer_agreement_acceptances c ON c.agreement_id=a.id AND c.hotel_id=a.hotel_id AND c.terms_digest=a.terms_digest
                LEFT JOIN flex_qa_subscription_activations q ON q.agreement_id=a.id
                LEFT JOIN flex_installation_completions i ON i.hotel_id=a.hotel_id
                WHERE a.hotel_id=$1 AND a.state='DRAFT' ORDER BY a.version DESC""",hotel_id)
            from .flex_finance_simulation import simulate_cash
            events=await conn.fetch("""SELECT agreement_id,kind,event_id,amount,payment_id
                FROM flex_qa_cash_events WHERE hotel_id=$1 ORDER BY agreement_id,sequence""",hotel_id)
            by_agreement={}
            for event in events:
                by_agreement.setdefault(event["agreement_id"],[]).append(synthetic_cash_event(event))
            lifecycle=await conn.fetch("""SELECT agreement_id,revision,action,grace_end_exclusive,reason,created_at,created_by
                FROM flex_qa_subscription_lifecycle WHERE hotel_id=$1 ORDER BY agreement_id,revision""",hotel_id)
            history={}
            for event in lifecycle:
                history.setdefault(event["agreement_id"],[]).append(dict(event))
            result=[]
            today=datetime.now(ZoneInfo("Asia/Bishkek")).date()
            for row in rows:
                data=dict(row)
                if isinstance(data["sku_snapshot"],str):
                    data["sku_snapshot"]=json.loads(data["sku_snapshot"])
                for k in ("subscription_term_total","implementation_total"):
                    data[k]=str(data[k])
                start,end=data["trial_start"],data["trial_end_exclusive"]
                trial_state=("NOT_STARTED" if start is None or today<start else
                             "ACTIVE" if today<end else "EXPIRED")
                # Activation is recorded separately from the effective contractual term.
                # The end date is exclusive; no PMS access or billing enforcement is enabled.
                term_state = (
                    "NOT_ACTIVATED" if not data["activated_at"] else
                    "SCHEDULED" if today < data["period_start"] else
                    "EXPIRED" if today >= data["period_end_exclusive"] else
                    "CURRENT"
                )
                data.update(state="ACTIVE_SYNTHETIC" if data["activated_at"] else "PLAN_ONLY",enforcement="OFF",client_signed=False,
                    term_state=term_state,
                    term_days_remaining=max(0, (data["period_end_exclusive"]-today).days) if term_state=="CURRENT" else 0,
                    customer_acceptance_state="ACCEPTED" if data["accepted_at"] else "AWAITING_CUSTOMER",
                    trial_state=trial_state,
                    trial_days_remaining=max(0,(end-today).days) if trial_state=="ACTIVE" else 0,
                    subscription_activated=False,payments_enabled=False)
                lifecycle_history=history.get(data["agreement_id"],[])
                latest=lifecycle_history[-1] if lifecycle_history else None
                lifecycle_state="NOT_ACTIVATED" if not data["activated_at"] else "NORMAL"
                if latest:
                    if latest["action"] == "GRACE":
                        deadline = latest["grace_end_exclusive"]
                        lifecycle_state = "GRACE" if deadline is not None and deadline > today else "GRACE_EXPIRED"
                    else:
                        lifecycle_state = {"RESUME":"NORMAL","SUSPEND":"SUSPENDED","CANCEL":"CANCELLED"}[latest["action"]]
                data.update(lifecycle_state=lifecycle_state,lifecycle_revision=latest["revision"] if latest else 0,
                    lifecycle_history=lifecycle_history,
                    grace_end_exclusive=latest["grace_end_exclusive"] if latest else None)
                data.update(test_finance=None,renewal_preview=None)
                if data["accepted_at"]:
                    events_for_plan=by_agreement.get(data["agreement_id"],[])
                    total=Decimal(data["subscription_term_total"])+Decimal(data["implementation_total"])
                    if total==0 and not events_for_plan:
                        balance={"outstanding":"0.00","credit":"0.00","net_simulated_cash":"0.00","subscription_outstanding":"0.00"}
                    else:
                        balance=simulate_cash(data["subscription_term_total"],data["implementation_total"],events_for_plan)
                    outstanding=Decimal(balance["outstanding"])
                    credit=Decimal(balance["credit"])
                    data["test_finance"]={k:balance[k] for k in ("outstanding","credit","net_simulated_cash","subscription_outstanding")}
                    data["test_finance"].update(mode="SYNTHETIC_ONLY",
                        state="TEST_SETTLED" if outstanding==0 else "TEST_OUTSTANDING",
                        unapplied_credit_with_debt=outstanding>0 and credit>0)
                    # Do not backdate a renewed term after a lapse.
                    previous_end=data["period_end_exclusive"]
                    next_start=max(previous_end,today)
                    year,month0=divmod(next_start.year*12+next_start.month-1+data["term_months"],12)
                    if year<=9999:
                        next_end=date(year,month0+1,min(next_start.day,monthrange(year,month0+1)[1]))
                        conflicts=[other for other in rows if other["activated_at"]
                            and other["agreement_id"]!=data["agreement_id"]
                            and other["period_start"]<next_end
                            and next_start<other["period_end_exclusive"]]
                        renewal_state=("TERM_ALREADY_RESERVED" if conflicts else
                            "TOO_EARLY" if next_start>today+timedelta(days=366) else "PROPOSAL_ONLY")
                        data["renewal_preview"]={"period_start":next_start,"period_end_exclusive":next_end,
                            "previous_end_exclusive":previous_end,
                            "gap_days":(next_start-previous_end).days,
                            "term_months":data["term_months"],"state":renewal_state,
                            "requires_new_offer":renewal_state=="PROPOSAL_ONLY","bank_authorized":False,
                            "conflicting_agreement_ids":[str(other["agreement_id"]) for other in conflicts]}
                result.append(data)
            return result


CUSTOMER_ACCEPTANCE_ROLE="flex_customer_acceptance_writer"


async def as_customer_acceptance(conn,principal,hotel_id):
    if principal.role!="HOTEL_OWNER" or str(hotel_id) not in principal.hotel_ids:
        raise HTTPException(404,detail="Hotel not found")
    # resolve_platform_principal has already verified the signed token and live membership.
    # A non-MFA token is accepted here only under the existing QA Preview password gate.
    allow_qa_password = qa_password_reads() and os.environ.get("FLEX_ENABLE_QA_CATALOG_DRAFTS") == "true"
    if not (principal.mfa_verified or allow_qa_password):
        raise HTTPException(403,detail="Verified customer session required")
    if not await conn.fetchval("SELECT pg_has_role(current_user,$1,'MEMBER') AND NOT pg_has_role(current_user,$1,'USAGE')",CUSTOMER_ACCEPTANCE_ROLE):
        raise HTTPException(503,detail="Customer acceptance is not enabled for this runtime")
    await conn.execute("SELECT set_config('flex.authorized_subject_id',$1,true)",principal.subject_id)
    await conn.execute("SET LOCAL ROLE "+CUSTOMER_ACCEPTANCE_ROLE)


@app.get("/v1/platform/customer-agreement-acceptances")
async def customer_agreement_acceptances(request: Request,hotel_id: uuid.UUID=Query(...),
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_customer_acceptance(conn,principal,hotel_id)
            rows=await conn.fetch("""SELECT a.id AS agreement_id,a.hotel_id,a.version,a.terms,a.terms_digest,
                c.accepted_at FROM flex_commercial_agreement_versions a
                LEFT JOIN flex_customer_agreement_acceptances c ON c.agreement_id=a.id
                WHERE a.hotel_id=$1 AND a.state='DRAFT' ORDER BY a.version DESC""",hotel_id)
            return [{**draft_agreement_response(row),"state":"CUSTOMER_ACCEPTED" if row["accepted_at"] else "AWAITING_CUSTOMER",
                "client_signed":False,"subscription_activated":False,"payments_enabled":False} for row in rows]


@app.get("/v1/platform/customer-invoice-previews")
async def customer_invoice_previews(request: Request,hotel_id: uuid.UUID=Query(...),
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    """Accepted own terms only; never issue a bill or change the ledger."""
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_customer_acceptance(conn,principal,hotel_id)
            rows=await conn.fetch("""SELECT p.id,p.hotel_id,p.agreement_version_id,p.quote_sha256,
                p.period_start,p.period_end,p.amount_before_unresolved_taxes,p.currency,
                p.status,p.tax_status,p.created_at,a.version,a.terms
                FROM flex_non_issuable_invoice_previews p
                JOIN flex_commercial_agreement_versions a ON a.id=p.agreement_version_id
                  AND a.hotel_id=p.hotel_id AND a.terms_digest=p.quote_sha256
                JOIN flex_customer_agreement_acceptances c ON c.agreement_id=a.id
                  AND c.hotel_id=a.hotel_id AND c.terms_digest=a.terms_digest
                WHERE p.hotel_id=$1 AND a.state='DRAFT' AND p.status='NON_ISSUABLE'
                  AND p.tax_status='NOT_CALCULATED' AND p.currency='KGS'
                ORDER BY p.created_at DESC""",hotel_id)
            previews=[]
            agreements={}
            for row in rows:
                data=dict(row)
                terms=data.pop("terms")
                if isinstance(terms,str):
                    terms=json.loads(terms)
                version=data.pop("version")
                agreements[data["agreement_version_id"]]={"id":data["agreement_version_id"],
                    "hotel_id":data["hotel_id"],"terms_digest":data["quote_sha256"],"version":version,"terms":terms}
                previews.append(data)
            return {"hotel_id":hotel_id,"agreements":list(agreements.values()),"previews":previews,
                "payments_enabled":False,"invoice_issuance_enabled":False}


@app.post("/v1/platform/customer-agreement-acceptances",status_code=201)
async def accept_customer_agreement(payload: AgreementInternalApproval,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    if payload.acknowledged is not True:
        raise HTTPException(422,detail="Explicit acceptance required")
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_customer_acceptance(conn,principal,payload.hotel_id)
            row=await conn.fetchrow("SELECT id,terms_digest FROM flex_commercial_agreement_versions WHERE id=$1 AND hotel_id=$2 AND state='DRAFT'",payload.agreement_id,payload.hotel_id)
            if row is None:
                raise HTTPException(404,detail="Approved customer terms not found")
            if row["terms_digest"]!=payload.terms_digest:
                raise HTTPException(409,detail="Agreement terms digest mismatch")
            await conn.execute("INSERT INTO flex_customer_agreement_acceptances(agreement_id,hotel_id,terms_digest,accepted_by) VALUES($1,$2,$3,$4) ON CONFLICT(agreement_id) DO NOTHING",payload.agreement_id,payload.hotel_id,payload.terms_digest,principal.subject_id)
            saved=await conn.fetchrow("SELECT agreement_id,hotel_id,terms_digest,accepted_at FROM flex_customer_agreement_acceptances WHERE agreement_id=$1",payload.agreement_id)
            if saved is None:
                raise HTTPException(409,detail="Customer acceptance unavailable")
            return {**dict(saved),"state":"CUSTOMER_ACCEPTED","client_signed":False,"subscription_activated":False,"payments_enabled":False}


class SimulationEvent(BaseModel):
    model_config=ConfigDict(extra="forbid")
    kind: str = Field(pattern=r"^(PAYMENT|REFUND|CREDIT_APPLY)$")
    event_id: str = Field(pattern=r"^[a-zA-Z0-9_-]{1,64}$")
    amount: str = Field(pattern=r"^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$")
    payment_id: str | None = Field(default=None,pattern=r"^[a-zA-Z0-9_-]{1,64}$")


class FinanceSimulationRequest(BaseModel):
    model_config=ConfigDict(extra="forbid")
    hotel_id: uuid.UUID
    agreement_id: uuid.UUID
    events: list[SimulationEvent] = Field(max_length=100)


@app.post("/v1/platform/finance-simulation",status_code=201)
async def finance_simulation(payload: FinanceSimulationRequest,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    from .flex_finance_simulation import simulate_cash
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_writer(conn,principal)
            row=await conn.fetchrow("""SELECT p.subscription_term_total,p.implementation_total
                FROM flex_commercial_agreement_versions a
                JOIN flex_customer_agreement_acceptances c ON c.agreement_id=a.id AND c.hotel_id=a.hotel_id AND c.terms_digest=a.terms_digest
                JOIN flex_tariff_package_versions p ON p.id=a.source_offer_id AND p.hotel_id=a.hotel_id
                WHERE a.id=$1 AND a.hotel_id=$2 AND a.state='DRAFT'""",payload.agreement_id,payload.hotel_id)
            if row is None:
                raise HTTPException(404,detail="Customer-accepted commercial terms not found")
            try:
                result=simulate_cash(row["subscription_term_total"],row["implementation_total"],
                    [e.model_dump() for e in payload.events])
            except (ValueError,ArithmeticError) as exc:
                raise HTTPException(422,detail=str(exc)) from None
            return {**result,"hotel_id":str(payload.hotel_id),"agreement_id":str(payload.agreement_id),
                    "persisted":False,"tax_status":"NOT_CALCULATED"}


class SyntheticCashAppend(BaseModel):
    model_config=ConfigDict(extra="forbid")
    hotel_id: uuid.UUID
    agreement_id: uuid.UUID
    expected_sequence: int = Field(strict=True,ge=0,le=100)
    event: SimulationEvent


async def synthetic_cash_context(conn,hotel_id,agreement_id):
    row=await conn.fetchrow("""SELECT p.subscription_term_total,p.implementation_total,
        p.period_start,p.period_end_exclusive,p.package_kind,p.term_months
        FROM flex_commercial_agreement_versions a
        JOIN flex_customer_agreement_acceptances c ON c.agreement_id=a.id AND c.hotel_id=a.hotel_id AND c.terms_digest=a.terms_digest
        JOIN flex_tariff_package_versions p ON p.id=a.source_offer_id AND p.hotel_id=a.hotel_id
        WHERE a.id=$1 AND a.hotel_id=$2 AND a.state='DRAFT'""",agreement_id,hotel_id)
    if row is None:
        raise HTTPException(404,detail="Customer-accepted commercial terms not found")
    rows=await conn.fetch("SELECT * FROM flex_qa_cash_events WHERE agreement_id=$1 AND hotel_id=$2 ORDER BY sequence",agreement_id,hotel_id)
    return row,rows


def synthetic_cash_event(row):
    return {"kind":row["kind"],"event_id":row["event_id"],"amount":str(row["amount"]),"payment_id":row["payment_id"]}


def synthetic_cash_snapshot(row,rows,hotel_id,agreement_id):
    from .flex_finance_simulation import simulate_cash
    events=[synthetic_cash_event(r) for r in rows]
    result=simulate_cash(row["subscription_term_total"],row["implementation_total"],events)
    return {**result,"hotel_id":str(hotel_id),"agreement_id":str(agreement_id),
        "persisted":True,"journal":"SYNTHETIC_QA_ONLY","sequence":len(rows),
        "test_balance_state":"TEST_SETTLED" if Decimal(result["outstanding"])==0 else "TEST_OUTSTANDING",
        "period_start":row["period_start"],"period_end_exclusive":row["period_end_exclusive"],
        "package_kind":row["package_kind"],"term_months":row["term_months"],
        "events":[{**synthetic_cash_event(r),"sequence":r["sequence"],"created_at":r["created_at"],"created_by":r["created_by"]} for r in rows]}


@app.get("/v1/platform/synthetic-cash-journal")
async def read_synthetic_cash_journal(request: Request,hotel_id: uuid.UUID=Query(...),agreement_id: uuid.UUID=Query(...),
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_writer(conn,principal)
            row,rows=await synthetic_cash_context(conn,hotel_id,agreement_id)
            return synthetic_cash_snapshot(row,rows,hotel_id,agreement_id)


@app.post("/v1/platform/synthetic-cash-journal",status_code=201)
async def append_synthetic_cash_journal(payload: SyntheticCashAppend,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    from .flex_finance_simulation import simulate_cash
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn,principal)
            await commercial_hotel_lock(conn,payload.hotel_id)
            row,rows=await synthetic_cash_context(conn,payload.hotel_id,payload.agreement_id)
            event=payload.event.model_dump()
            for old in rows:
                if old["event_id"]==event["event_id"]:
                    if (old["kind"]!=event["kind"] or old["amount"]!=Decimal(event["amount"]) or old["payment_id"]!=event["payment_id"]):
                        raise HTTPException(409,detail="Synthetic event ID already used")
                    return synthetic_cash_snapshot(row,rows,payload.hotel_id,payload.agreement_id)
            if payload.expected_sequence!=len(rows) or len(rows)>=100:
                raise HTTPException(409,detail="Synthetic journal sequence changed or limit reached")
            try:
                simulate_cash(row["subscription_term_total"],row["implementation_total"],
                    [synthetic_cash_event(r) for r in rows]+[event])
            except (ValueError,ArithmeticError) as exc:
                raise HTTPException(422,detail=str(exc)) from None
            saved=await conn.fetchrow("""INSERT INTO flex_qa_cash_events(agreement_id,hotel_id,sequence,event_id,kind,amount,payment_id,created_by)
                VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *""",payload.agreement_id,payload.hotel_id,len(rows)+1,
                event["event_id"],event["kind"],Decimal(event["amount"]),event["payment_id"],principal.subject_id)
            return synthetic_cash_snapshot(row,[*rows,saved],payload.hotel_id,payload.agreement_id)


# Assignment administration: immutable QA events, one current assignment per hotel.
class AgentAssignmentRequest(BaseModel):
    model_config=ConfigDict(extra="forbid")
    hotel_id: uuid.UUID
    agent_id: uuid.UUID
    expected_revision: int = Field(strict=True,ge=0,le=2147483646)
    action: str = Field(pattern=r"^(ASSIGN|RELEASE)$")


def commission_settlement_history(subscription_total, records, history):
    """Preserve the original settlement even if a later refund reopens the debt."""
    first=None
    current=None
    reopened=False
    if Decimal(subscription_total)>0:
        if len(records)!=len(history):
            raise RuntimeError("Commission review history mismatch")
        for event,step in zip(records,history):
            if Decimal(step["subscription_outstanding"])==0:
                if current is None:
                    current=event["created_at"]
                    if first is None:
                        first=current
            elif current is not None:
                reopened=True
                current=None
    return first,current,reopened


def first_connection_review(reviews):
    # Historical settlements reserve the first connection for review even after refund.
    candidates=[r for r in reviews if r["first_settled_at"] is not None]
    first=min(candidates,key=lambda r:(r["first_settled_at"],r["version"])) if candidates else None
    if first and first["state"]=="REVIEW_ONLY" and not first["settlement_reopened"]:
        return first["agreement_id"]
    return None


@app.get("/v1/platform/agent-commission-review")
async def agent_commission_review(request: Request,hotel_id: uuid.UUID=Query(...),
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    """Read-only QA evidence; never generates an earned commission or payout."""
    from .flex_finance_simulation import simulate_cash
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            await as_writer(conn,principal)
            if not await conn.fetchval("SELECT EXISTS(SELECT 1 FROM flex_hotels WHERE id=$1)",hotel_id):
                raise HTTPException(404,detail="Hotel unavailable")
            plans=await conn.fetch("""SELECT a.id AS agreement_id,a.version,p.package_kind,
                p.period_start,p.period_end_exclusive,p.term_months,p.sku_snapshot,
                p.subscription_term_total,p.implementation_total
                FROM flex_commercial_agreement_versions a
                JOIN flex_customer_agreement_acceptances c ON c.agreement_id=a.id AND c.hotel_id=a.hotel_id AND c.terms_digest=a.terms_digest
                JOIN flex_tariff_package_versions p ON p.id=a.source_offer_id AND p.hotel_id=a.hotel_id
                WHERE a.hotel_id=$1 AND a.state='DRAFT' ORDER BY a.version DESC""",hotel_id)
            assignments=await conn.fetch("""SELECT a.agent_id,a.action,a.created_at,a.revision,g.platform_subject_id
                FROM flex_qa_agent_assignments a JOIN flex_agents g ON g.id=a.agent_id
                WHERE a.hotel_id=$1 ORDER BY a.created_at,a.revision""",hotel_id)
            agent_ids=list({a["agent_id"] for a in assignments})
            employment=await conn.fetch("""SELECT agent_id,action,created_at,revision
                FROM flex_qa_agent_employment_events WHERE agent_id=ANY($1::uuid[])
                ORDER BY created_at,revision""",agent_ids)
            events=await conn.fetch("""SELECT * FROM flex_qa_cash_events WHERE hotel_id=$1
                ORDER BY agreement_id,sequence""",hotel_id)
            by_plan={}
            for e in events:
                by_plan.setdefault(e["agreement_id"],[]).append(e)
            def actor_at(at):
                assignment=next((a for a in reversed(assignments) if a["created_at"]<=at),None)
                if not assignment or assignment["action"]!="ASSIGN":
                    return None,None,"UNASSIGNED"
                work=next((e for e in reversed(employment) if e["agent_id"]==assignment["agent_id"] and e["created_at"]<=at),None)
                return assignment["agent_id"],assignment["platform_subject_id"],(
                    "WORKING" if work and work["action"]=="START" else "STOPPED" if work else "UNRECORDED")
            result=[]
            for plan in plans:
                records=by_plan.get(plan["agreement_id"],[])
                balance=simulate_cash(plan["subscription_term_total"],plan["implementation_total"],
                    [synthetic_cash_event(e) for e in records])
                # Full positive subscription settlement is a review scenario, not an approved trigger.
                first_settled_at,settled_at,reopened=commission_settlement_history(
                    plan["subscription_term_total"],records,balance["history"])
                agent_id,agent_name,work=actor_at(first_settled_at) if first_settled_at else (None,None,"UNRECORDED")
                items=plan["sku_snapshot"]
                if isinstance(items,str):
                    items=json.loads(items)
                extras=sorted({m["sku"] for m in items
                    if m["sku"]!="BASE_PMS" and m.get("included_in_package") is False
                    and Decimal(str(m["monthly_price"]))>0})
                review={"agreement_id":plan["agreement_id"],"version":plan["version"],
                    "package_kind":plan["package_kind"],"period_start":plan["period_start"],
                    "period_end_exclusive":plan["period_end_exclusive"],"term_months":plan["term_months"],
                    "subscription_total":str(plan["subscription_term_total"]),
                    "subscription_outstanding":balance["subscription_outstanding"],
                    "refunds":balance["total_simulated_refunds"],"settled_at":settled_at,
                    "first_settled_at":first_settled_at,"settlement_reopened":reopened,
                    "agent_id":agent_id,"agent_name":agent_name,"employment_at_settlement":work,
                    "additional_modules":extras,
                    "monthly_module_scenario_kg":str(Decimal(500)*len(extras)) if settled_at and work=="WORKING" and not reopened else None,
                    "state":"REVIEW_ONLY" if settled_at and work=="WORKING" and not reopened else "NOT_READY"}
                result.append(review)
            # Never reinterpret a renewal as the first connection after a refund.
            candidate=first_connection_review(result)
            return {"hotel_id":hotel_id,"agreements":result,
                "connection_candidate":candidate,
                "connection_scenario_kg":"7000.00" if candidate is not None else None,
                "mode":"SYNTHETIC_REVIEW_ONLY","commission_accrued":False,
                "payments_enabled":False,"payouts_enabled":False}


@app.get("/v1/platform/agent-assignments")
async def agent_assignments(request: Request,hotel_id: uuid.UUID=Query(...),
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            await as_writer(conn,principal)
            if not await conn.fetchval("SELECT EXISTS(SELECT 1 FROM flex_hotels WHERE id=$1)",hotel_id):
                raise HTTPException(404,detail="Hotel unavailable")
            rows=await conn.fetch("SELECT * FROM flex_qa_agent_assignments WHERE hotel_id=$1 ORDER BY revision DESC",hotel_id)
            agents=await conn.fetch("SELECT id,platform_subject_id,status FROM flex_agents WHERE status='ACTIVE' ORDER BY platform_subject_id,id")
            return {"hotel_id":str(hotel_id),"revision":rows[0]["revision"] if rows else 0,
                "current":dict(rows[0]) if rows and rows[0]["action"]=="ASSIGN" else None,
                "history":[dict(r) for r in rows],"agents":[dict(r) for r in agents],
                "payments_enabled":False,"payouts_enabled":False}


@app.post("/v1/platform/agent-assignments",status_code=201)
async def append_agent_assignment(payload: AgentAssignmentRequest,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn,principal)
            await commercial_hotel_lock(conn,payload.hotel_id)
            if not await conn.fetchval("SELECT EXISTS(SELECT 1 FROM flex_hotels WHERE id=$1 AND status IN ('PENDING','ACTIVE'))",payload.hotel_id):
                raise HTTPException(404,detail="Hotel unavailable")
            last=await conn.fetchrow("SELECT * FROM flex_qa_agent_assignments WHERE hotel_id=$1 ORDER BY revision DESC LIMIT 1",payload.hotel_id)
            revision=last["revision"] if last else 0
            if last and revision==payload.expected_revision+1 and last["agent_id"]==payload.agent_id and last["action"]==payload.action:
                return {**dict(last),"payments_enabled":False,"payouts_enabled":False}
            if revision!=payload.expected_revision:
                raise HTTPException(409,detail="Assignment revision changed")
            active=last is not None and last["action"]=="ASSIGN"
            if payload.action=="ASSIGN":
                await conn.fetchval("SELECT pg_advisory_xact_lock(hashtextextended($1,0))","FLEX_EMPLOYMENT_"+str(payload.agent_id))
                employment=await conn.fetchval("SELECT action FROM flex_qa_agent_employment_events WHERE agent_id=$1 ORDER BY revision DESC LIMIT 1",payload.agent_id)
                if employment=="STOP":
                    raise HTTPException(409,detail="Agent employment stopped")
                if active:
                    raise HTTPException(409,detail="Release current assignment first")
                if not await conn.fetchval("SELECT EXISTS(SELECT 1 FROM flex_agents WHERE id=$1 AND status='ACTIVE')",payload.agent_id):
                    raise HTTPException(404,detail="Active agent unavailable")
            elif not active or last["agent_id"]!=payload.agent_id:
                raise HTTPException(409,detail="No matching current assignment")
            row=await conn.fetchrow("""INSERT INTO flex_qa_agent_assignments(hotel_id,revision,agent_id,action,created_by)
                VALUES($1,$2,$3,$4,$5) RETURNING *""",payload.hotel_id,revision+1,payload.agent_id,payload.action,principal.subject_id)
            return {**dict(row),"payments_enabled":False,"payouts_enabled":False}


class AgentEmploymentRequest(BaseModel):
    model_config=ConfigDict(extra="forbid")
    agent_id: uuid.UUID
    expected_revision: int=Field(strict=True,ge=0,le=2147483646)
    action: str=Field(pattern=r"^(START|STOP)$")


@app.get("/v1/platform/agent-employment")
async def agent_employment(request: Request,principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_writer(conn,principal)
            rows=await conn.fetch("""SELECT a.id AS agent_id,a.platform_subject_id,a.status,
                coalesce(e.revision,0) AS revision,e.action,e.created_at
                FROM flex_agents a LEFT JOIN LATERAL
                (SELECT revision,action,created_at FROM flex_qa_agent_employment_events
                 WHERE agent_id=a.id ORDER BY revision DESC LIMIT 1) e ON true
                ORDER BY a.platform_subject_id,a.id""")
            return {"agents":[dict(r) for r in rows],"payouts_enabled":False}


@app.post("/v1/platform/agent-employment",status_code=201)
async def append_agent_employment(payload: AgentEmploymentRequest,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn,principal)
            await conn.fetchval("SELECT pg_advisory_xact_lock(hashtextextended($1,0))","FLEX_EMPLOYMENT_"+str(payload.agent_id))
            agent=await conn.fetchval("SELECT status FROM flex_agents WHERE id=$1",payload.agent_id)
            if agent is None or (payload.action=="START" and agent!="ACTIVE"):
                raise HTTPException(404,detail="Agent unavailable")
            last=await conn.fetchrow("SELECT * FROM flex_qa_agent_employment_events WHERE agent_id=$1 ORDER BY revision DESC LIMIT 1",payload.agent_id)
            revision=last["revision"] if last else 0
            if last and revision==payload.expected_revision+1 and last["action"]==payload.action:
                return {**dict(last),"payouts_enabled":False}
            if revision!=payload.expected_revision:
                raise HTTPException(409,detail="Employment revision changed")
            if (payload.action=="STOP" and (not last or last["action"]!="START")) or (payload.action=="START" and last and last["action"]=="START"):
                raise HTTPException(409,detail="Employment transition unavailable")
            row=await conn.fetchrow("""INSERT INTO flex_qa_agent_employment_events(agent_id,revision,action,created_by)
                VALUES($1,$2,$3,$4) RETURNING *""",payload.agent_id,revision+1,payload.action,principal.subject_id)
            return {**dict(row),"payouts_enabled":False}


INVESTOR_DRAFT_TIERS={150000:2500,250000:3500,400000:5000}


class InvestorPlanRequest(BaseModel):
    model_config=ConfigDict(extra="forbid")
    investor_id: uuid.UUID
    expected_revision: int=Field(strict=True,ge=0,le=2147483646)
    principal_kg: int=Field(strict=True)
    hotel_ids: list[uuid.UUID]=Field(min_length=1,max_length=50)


def investor_plan_response(row,hotels):
    return {**dict(row),"principal":str(row["principal"]),
        "hotels":[dict(h) for h in hotels],"payouts_enabled":False,
        "principal_received_kg":None,"principal_repaid_kg":None,"bonus_end":None}


@app.get("/v1/platform/investor-plans")
async def investor_plans(request: Request,principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            await as_writer(conn,principal)
            investors=await conn.fetch("SELECT id,platform_subject_id,status FROM flex_investors ORDER BY platform_subject_id,id")
            hotels=await conn.fetch("SELECT id,display_name,status FROM flex_hotels WHERE status IN ('PENDING','ACTIVE') ORDER BY display_name,id")
            plans=await conn.fetch("SELECT * FROM flex_qa_investor_plans ORDER BY investor_id,revision DESC")
            links=await conn.fetch("SELECT * FROM flex_qa_investor_plan_hotels ORDER BY plan_id,hotel_id")
            by_plan={}
            for h in links:
                by_plan.setdefault(h["plan_id"],[]).append(h)
            from .flex_partner_portal import investor_journal_snapshot
            journal=await conn.fetch("SELECT * FROM flex_qa_investor_financial_events ORDER BY plan_id,revision")
            by_journal={}
            for e in journal:
                by_journal.setdefault(e["plan_id"],[]).append(e)
            return {"investors":[dict(i) for i in investors],"hotels":[dict(h) for h in hotels],
                "plans":[{**investor_plan_response(p,by_plan.get(p["id"],[])),
                    "test_journal":investor_journal_snapshot(p,by_journal.get(p["id"],[]))} for p in plans],"payouts_enabled":False}


@app.post("/v1/platform/investor-plans",status_code=201)
async def create_investor_plan(payload: InvestorPlanRequest,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    if payload.principal_kg not in INVESTOR_DRAFT_TIERS or len(set(payload.hotel_ids))!=len(payload.hotel_ids):
        raise HTTPException(422,detail="Choose approved investment tier and distinct hotels")
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn,principal)
            # Serialize current draft assignments across investors, including concurrent revisions.
            await conn.fetchval("SELECT pg_advisory_xact_lock(hashtextextended($1,0))","FLEX_INVESTOR_CURRENT_PLAN_SCOPE")
            await conn.fetchval("SELECT pg_advisory_xact_lock(hashtextextended($1,0))","FLEX_INVESTOR_PLAN_"+str(payload.investor_id))
            last=await conn.fetchrow("SELECT * FROM flex_qa_investor_plans WHERE investor_id=$1 ORDER BY revision DESC LIMIT 1",payload.investor_id)
            revision=last["revision"] if last else 0
            if last and revision==payload.expected_revision+1 and last["principal"]==payload.principal_kg:
                old=await conn.fetch("SELECT * FROM flex_qa_investor_plan_hotels WHERE plan_id=$1 ORDER BY hotel_id",last["id"])
                if {h["hotel_id"] for h in old}==set(payload.hotel_ids):
                    return investor_plan_response(last,old)
            if revision!=payload.expected_revision:
                raise HTTPException(409,detail="Investor plan revision changed")
            if await conn.fetchval("SELECT EXISTS(SELECT 1 FROM flex_qa_investor_financial_events WHERE investor_id=$1 AND action='TEST_CONTRIBUTION')",payload.investor_id):
                raise HTTPException(409,detail="Funded test plan cannot be replaced; preserve its financial history")
            if not await conn.fetchval("SELECT EXISTS(SELECT 1 FROM flex_investors WHERE id=$1 AND status='ACTIVE')",payload.investor_id):
                raise HTTPException(404,detail="Active investor unavailable")
            hotels=await conn.fetch("SELECT id,display_name FROM flex_hotels WHERE id=ANY($1::uuid[]) AND status IN ('PENDING','ACTIVE') ORDER BY id",payload.hotel_ids)
            if len(hotels)!=len(payload.hotel_ids):
                raise HTTPException(404,detail="Commercial hotel unavailable")
            conflicts=await conn.fetch("""WITH latest AS (
                SELECT DISTINCT ON(investor_id) id,investor_id FROM flex_qa_investor_plans
                ORDER BY investor_id,revision DESC)
                SELECT h.hotel_id,h.hotel_name_snapshot FROM latest p
                JOIN flex_qa_investor_plan_hotels h ON h.plan_id=p.id
                WHERE p.investor_id<>$1 AND h.hotel_id=ANY($2::uuid[])
                ORDER BY h.hotel_id""",payload.investor_id,payload.hotel_ids)
            if conflicts:
                raise HTTPException(409,detail="Hotel already included in another investor's current proposal: "+", ".join(h["hotel_name_snapshot"] for h in conflicts))
            row=await conn.fetchrow("""INSERT INTO flex_qa_investor_plans(investor_id,revision,principal,share_bps,created_by)
                VALUES($1,$2,$3,$4,$5) RETURNING *""",payload.investor_id,revision+1,Decimal(payload.principal_kg),INVESTOR_DRAFT_TIERS[payload.principal_kg],principal.subject_id)
            await conn.executemany("""INSERT INTO flex_qa_investor_plan_hotels(plan_id,investor_id,hotel_id,hotel_name_snapshot)
                VALUES($1,$2,$3,$4)""",[(row["id"],payload.investor_id,h["id"],h["display_name"]) for h in hotels])
            links=await conn.fetch("SELECT * FROM flex_qa_investor_plan_hotels WHERE plan_id=$1 ORDER BY hotel_id",row["id"])
            return investor_plan_response(row,links)


class InvestorFinancialEventRequest(BaseModel):
    model_config=ConfigDict(extra="forbid",str_strip_whitespace=True)
    plan_id: uuid.UUID
    expected_revision: int=Field(strict=True,ge=0,le=999)
    action: str=Field(pattern=r"^(TEST_CONTRIBUTION|MONTHLY_REVENUE|TEST_PAYOUT)$")
    amount: str=Field(pattern=r"^(?:0|[1-9][0-9]{0,11})(?:[.][0-9]{1,2})?$")
    month_start: date|None=None
    reference: str=Field(min_length=1,max_length=500)


@app.post("/v1/platform/investor-financial-events",status_code=201)
async def append_investor_financial_event(payload: InvestorFinancialEventRequest,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    from .flex_partner_portal import investor_journal_snapshot
    require_admin(principal)
    amount=Decimal(payload.amount)
    month=payload.month_start
    if (payload.action=="TEST_CONTRIBUTION")!=(month is None) or (month and month.day!=1):
        raise HTTPException(422,detail="Use a calendar month for revenue and payout")
    if payload.action!="MONTHLY_REVENUE" and amount<=0:
        raise HTTPException(422,detail="Positive amount required")
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn,principal)
            await conn.fetchval("SELECT pg_advisory_xact_lock(hashtextextended($1,0))","FLEX_INVESTOR_CURRENT_PLAN_SCOPE")
            plan=await conn.fetchrow("SELECT * FROM flex_qa_investor_plans WHERE id=$1",payload.plan_id)
            if not plan:
                raise HTTPException(404,detail="Investment plan unavailable")
            events=await conn.fetch("SELECT * FROM flex_qa_investor_financial_events WHERE plan_id=$1 ORDER BY revision",payload.plan_id)
            last=events[-1] if events else None
            revision=last["revision"] if last else 0
            if last and revision==payload.expected_revision+1 and last["amount"]==amount and all(last[k]==getattr(payload,k) for k in ("action","month_start","reference")):
                return {**dict(last),"amount":str(last["amount"]),"payouts_enabled":False}
            if revision!=payload.expected_revision or revision>=1000:
                raise HTTPException(409,detail="Investment journal changed or limit reached")
            state=investor_journal_snapshot(plan,events)
            if payload.action=="TEST_CONTRIBUTION":
                if events or amount!=plan["principal"]:
                    raise HTTPException(422,detail="Record the full proposed contribution once")
                if not await conn.fetchval("SELECT EXISTS(SELECT 1 FROM flex_investors WHERE id=$1 AND status='ACTIVE')",plan["investor_id"]):
                    raise HTTPException(409,detail="Investor inactive")
                if await conn.fetchval("SELECT EXISTS(SELECT 1 FROM flex_qa_investor_financial_events WHERE investor_id=$1 AND plan_id<>$2 AND action='TEST_CONTRIBUTION')",plan["investor_id"],plan["id"]):
                    raise HTTPException(409,detail="Another funded test plan already exists for this investor")
                current=await conn.fetchval("SELECT id FROM flex_qa_investor_plans WHERE investor_id=$1 ORDER BY revision DESC LIMIT 1",plan["investor_id"])
                if current!=plan["id"]:
                    raise HTTPException(409,detail="Only current proposal may record a test contribution")
            else:
                if Decimal(state["received"])<=0:
                    raise HTTPException(409,detail="Record test contribution first")
                today=datetime.now(ZoneInfo("Asia/Bishkek")).date()
                if month>=today.replace(day=1) or month<events[0]["created_at"].astimezone(ZoneInfo("Asia/Bishkek")).date().replace(day=1):
                    raise HTTPException(422,detail="Use a completed month after test contribution")
                monthly=state["months"]
                current=monthly[-1] if monthly else None
                if payload.action=="MONTHLY_REVENUE":
                    if current and month<=current["month"]:
                        raise HTTPException(409,detail="Monthly revenue must be recorded in chronological order")
                    if current and Decimal(current["available"])>0:
                        raise HTTPException(409,detail="Settle prior monthly test payout first")
                    if state["bonus_end_exclusive"] and month>=state["bonus_end_exclusive"]:
                        raise HTTPException(409,detail="Test bonus term ended")
                elif not current or month!=current["month"] or amount>Decimal(current["available"]):
                    raise HTTPException(422,detail="Test payout exceeds current monthly limit")
            saved=await conn.fetchrow("""INSERT INTO flex_qa_investor_financial_events
                (plan_id,investor_id,revision,action,amount,month_start,reference,created_by)
                VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *""",payload.plan_id,plan["investor_id"],revision+1,
                payload.action,amount,month,payload.reference,principal.subject_id)
            return {**dict(saved),"amount":str(saved["amount"]),"payouts_enabled":False}


@app.get("/v1/platform/investment-projection")
async def admin_investment_projection(request: Request,plan_id: uuid.UUID=Query(...),
    monthly_revenue: str=Query(...,pattern=r"^(?:0|[1-9][0-9]{0,11})(?:\.[0-9]{1,2})?$"),
    start_month: date=Query(...),elapsed_months: int=Query(...,ge=0,le=120),
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    from .flex_partner_portal import investment_projection
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(readonly=True):
            await as_writer(conn,principal)
            row=await conn.fetchrow("SELECT principal,share_bps,bonus_months FROM flex_qa_investor_plans WHERE id=$1",plan_id)
            if row is None:
                raise HTTPException(404,detail="Investment proposal unavailable")
            try:
                return {"plan_id":str(plan_id),**investment_projection(row["principal"],row["share_bps"],row["bonus_months"],Decimal(monthly_revenue),start_month,elapsed_months)}
            except (ValueError,ArithmeticError):
                raise HTTPException(422,detail="Invalid forecast scenario") from None


class PartnerProposalRequest(BaseModel):
    model_config=ConfigDict(extra="forbid",str_strip_whitespace=True)
    partner_subject_id: str=Field(min_length=2,max_length=180)
    hotel_id: uuid.UUID
    expected_revision: int=Field(strict=True,ge=0,le=2147483646)
    title: str=Field(min_length=2,max_length=120)
    terms_text: str=Field(min_length=2,max_length=2000)


@app.get("/v1/platform/partner-proposals")
async def partner_proposals(request: Request,principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            await as_writer(conn,principal)
            partners=await conn.fetch("SELECT subject_id,active FROM flex_platform_memberships WHERE role='PARTNER' ORDER BY subject_id")
            hotels=await conn.fetch("SELECT id,display_name FROM flex_hotels WHERE status IN ('PENDING','ACTIVE') ORDER BY display_name,id")
            proposals=await conn.fetch("SELECT * FROM flex_qa_partner_proposals ORDER BY partner_subject_id,hotel_id,revision DESC")
            events=await conn.fetch("SELECT * FROM flex_qa_partner_contract_events ORDER BY proposal_id,revision")
            finance=await conn.fetch("SELECT * FROM flex_qa_partner_financial_events ORDER BY proposal_id,revision")
            return {"partners":[dict(p) for p in partners],"hotels":[dict(h) for h in hotels],
                "proposals":[dict(p) for p in proposals],"contract_events":[dict(e) for e in events],"financial_events":[{**dict(e),"amount":str(e["amount"])} for e in finance],"payouts_enabled":False}


@app.post("/v1/platform/partner-proposals",status_code=201)
async def create_partner_proposal(payload: PartnerProposalRequest,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn,principal)
            await commercial_hotel_lock(conn,payload.hotel_id)
            if not await conn.fetchval("SELECT EXISTS(SELECT 1 FROM flex_platform_memberships WHERE subject_id=$1 AND role='PARTNER' AND active)",payload.partner_subject_id):
                raise HTTPException(404,detail="Active partner unavailable")
            hotel=await conn.fetchval("SELECT display_name FROM flex_hotels WHERE id=$1 AND status IN ('PENDING','ACTIVE')",payload.hotel_id)
            if hotel is None:
                raise HTTPException(404,detail="Hotel unavailable")
            last=await conn.fetchrow("SELECT * FROM flex_qa_partner_proposals WHERE partner_subject_id=$1 AND hotel_id=$2 ORDER BY revision DESC LIMIT 1",payload.partner_subject_id,payload.hotel_id)
            revision=last["revision"] if last else 0
            if last and revision==payload.expected_revision+1 and last["title"]==payload.title and last["terms_text"]==payload.terms_text:
                return {**dict(last),"payouts_enabled":False}
            if revision!=payload.expected_revision:
                raise HTTPException(409,detail="Proposal revision changed")
            row=await conn.fetchrow("""INSERT INTO flex_qa_partner_proposals(partner_subject_id,hotel_id,revision,hotel_name_snapshot,title,terms_text,created_by)
                VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *""",payload.partner_subject_id,payload.hotel_id,revision+1,hotel,payload.title,payload.terms_text,principal.subject_id)
            return {**dict(row),"payouts_enabled":False}


class PartnerContractEventRequest(BaseModel):
    model_config=ConfigDict(extra="forbid",str_strip_whitespace=True)
    proposal_id: uuid.UUID
    hotel_id: uuid.UUID
    expected_revision: int=Field(strict=True,ge=0,le=2147483646)
    action: str=Field(pattern=r"^(RECORD_DOCUMENT|END)$")
    document_ref: str=Field(min_length=1,max_length=180)
    effective_on: date


@app.post("/v1/platform/partner-contract-events",status_code=201)
async def append_partner_contract_event(payload: PartnerContractEventRequest,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn,principal)
            await commercial_hotel_lock(conn,payload.hotel_id)
            proposal=await conn.fetchrow("""SELECT p.* FROM flex_qa_partner_proposals p
                JOIN flex_platform_memberships m ON m.subject_id=p.partner_subject_id
                WHERE p.id=$1 AND p.hotel_id=$2 AND m.role='PARTNER' AND m.active""",payload.proposal_id,payload.hotel_id)
            if not proposal:
                raise HTTPException(404,detail="Partner proposal unavailable")
            last=await conn.fetchrow("""SELECT * FROM flex_qa_partner_contract_events
                WHERE proposal_id=$1 ORDER BY revision DESC LIMIT 1""",payload.proposal_id)
            revision=last["revision"] if last else 0
            if last and revision==payload.expected_revision+1 and all(last[k]==getattr(payload,k) for k in ("action","document_ref","effective_on")):
                return {**dict(last),"hotel_id":payload.hotel_id,"payouts_enabled":False,"legal_signature_verified":False}
            if revision!=payload.expected_revision:
                raise HTTPException(409,detail="Contract history changed")
            today=datetime.now(ZoneInfo("Asia/Bishkek")).date()
            if payload.effective_on>today:
                raise HTTPException(422,detail="Future document dates are not recorded as effective")
            if payload.action=="RECORD_DOCUMENT":
                if last:
                    raise HTTPException(409,detail="Create a new proposal version for a new document")
                other=await conn.fetchval("""SELECT EXISTS(SELECT 1 FROM flex_qa_partner_proposals p
                    JOIN LATERAL (SELECT action FROM flex_qa_partner_contract_events
                    WHERE proposal_id=p.id ORDER BY revision DESC LIMIT 1) e ON true
                    WHERE p.hotel_id=$1 AND p.partner_subject_id=$2 AND e.action='RECORD_DOCUMENT')""",
                    payload.hotel_id,proposal["partner_subject_id"])
                if other:
                    raise HTTPException(409,detail="End existing documented version first")
            elif not last or last["action"]!="RECORD_DOCUMENT" or payload.effective_on<last["effective_on"]:
                raise HTTPException(409,detail="No matching current document or invalid end date")
            saved=await conn.fetchrow("""INSERT INTO flex_qa_partner_contract_events
                (proposal_id,revision,action,document_ref,effective_on,created_by)
                VALUES($1,$2,$3,$4,$5,$6) RETURNING *""",
                payload.proposal_id,revision+1,payload.action,payload.document_ref,payload.effective_on,principal.subject_id)
            return {**dict(saved),"hotel_id":payload.hotel_id,"payouts_enabled":False,"legal_signature_verified":False}


class PartnerFinancialEventRequest(BaseModel):
    model_config=ConfigDict(extra="forbid",str_strip_whitespace=True)
    proposal_id: uuid.UUID
    hotel_id: uuid.UUID
    expected_revision: int=Field(strict=True,ge=0,le=999)
    action: str=Field(pattern=r"^(ACCRUAL|REVERSAL|TEST_PAYOUT)$")
    amount: str=Field(pattern=r"^(?:0|[1-9][0-9]{0,11})(?:[.][0-9]{1,2})?$")
    basis: str=Field(min_length=1,max_length=500)
    source_revision: int|None=Field(default=None,strict=True,ge=1,le=1000)


@app.post("/v1/platform/partner-financial-events",status_code=201)
async def append_partner_financial_event(payload: PartnerFinancialEventRequest,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    amount=Decimal(payload.amount)
    if amount<=0 or (payload.action=="REVERSAL")!=(payload.source_revision is not None):
        raise HTTPException(422,detail="Invalid financial event")
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn,principal)
            await commercial_hotel_lock(conn,payload.hotel_id)
            proposal=await conn.fetchrow("SELECT * FROM flex_qa_partner_proposals WHERE id=$1 AND hotel_id=$2",payload.proposal_id,payload.hotel_id)
            if not proposal:
                raise HTTPException(404,detail="Partner proposal unavailable")
            records=await conn.fetch("SELECT * FROM flex_qa_partner_financial_events WHERE proposal_id=$1 ORDER BY revision",payload.proposal_id)
            last=records[-1] if records else None
            revision=last["revision"] if last else 0
            if last and revision==payload.expected_revision+1 and last["amount"]==amount and all(last[k]==getattr(payload,k) for k in ("action","basis","source_revision")):
                return {**dict(last),"amount":str(last["amount"]),"hotel_id":payload.hotel_id,"payouts_enabled":False}
            if revision!=payload.expected_revision or revision>=1000:
                raise HTTPException(409,detail="Partner journal changed or limit reached")
            document=await conn.fetchrow("SELECT action FROM flex_qa_partner_contract_events WHERE proposal_id=$1 ORDER BY revision DESC LIMIT 1",payload.proposal_id)
            if not document:
                raise HTTPException(409,detail="Record contract document first")
            if payload.action=="ACCRUAL":
                if document["action"]!="RECORD_DOCUMENT":
                    raise HTTPException(409,detail="No current documented contract")
                if not await conn.fetchval("SELECT EXISTS(SELECT 1 FROM flex_platform_memberships WHERE subject_id=$1 AND role='PARTNER' AND active)",proposal["partner_subject_id"]):
                    raise HTTPException(409,detail="Partner inactive")
            if payload.action=="REVERSAL":
                original=next((r for r in records if r["revision"]==payload.source_revision and r["action"]=="ACCRUAL"),None)
                used=sum((r["amount"] for r in records if r["action"]=="REVERSAL" and r["source_revision"]==payload.source_revision),Decimal(0))
                if not original or amount>original["amount"]-used:
                    raise HTTPException(422,detail="Reversal exceeds original accrual")
            if payload.action=="TEST_PAYOUT":
                available=sum((r["amount"] if r["action"]=="ACCRUAL" else -r["amount"] for r in records),Decimal(0))
                if amount>available:
                    raise HTTPException(422,detail="Test payout exceeds test balance")
            saved=await conn.fetchrow("""INSERT INTO flex_qa_partner_financial_events
                (proposal_id,revision,action,amount,basis,source_revision,created_by)
                VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *""",
                payload.proposal_id,revision+1,payload.action,amount,payload.basis,payload.source_revision,principal.subject_id)
            return {**dict(saved),"amount":str(saved["amount"]),"hotel_id":payload.hotel_id,"payouts_enabled":False}



class PlatformExpenseEvent(BaseModel):
    model_config=ConfigDict(extra="forbid",str_strip_whitespace=True)
    event_id: uuid.UUID
    kind: str=Field(pattern=r"^(EXPENSE|REVERSAL)$")
    amount: str=Field(pattern=r"^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$")
    description: str=Field(min_length=1,max_length=500)
    reverses_event_id: uuid.UUID | None=None


def expense_event_response(row):
    return {**dict(row),"amount":format(row["amount"],".2f")}


@app.get("/v1/platform/qa-platform-expenses")
async def platform_expenses(request: Request,period: str=Query("month",pattern="^(day|week|month)$"),
    offset: int=Query(0,ge=0,le=1000000),principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    """Synthetic platform cash only; not profit or an accounting ledger."""
    from .flex_partner_portal import _window
    require_admin(principal)
    start,end=_window(period)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            await as_writer(conn,principal)
            totals=await conn.fetchrow("""SELECT coalesce(sum(amount) FILTER (WHERE kind='EXPENSE'),0) AS expenses,
                coalesce(sum(amount) FILTER (WHERE kind='REVERSAL'),0) AS reversals,count(*) AS event_count
                FROM flex_qa_platform_expense_events WHERE created_at >= $1 AND created_at <= $2""",start,end)
            cash=await conn.fetchval("""SELECT coalesce(sum(CASE WHEN kind='PAYMENT' THEN amount WHEN kind='REFUND' THEN -amount ELSE 0 END),0)
                FROM flex_qa_cash_events WHERE created_at >= $1 AND created_at <= $2""",start,end)
            rows=await conn.fetch("""SELECT e.event_id,e.kind,e.amount,e.description,e.reverses_event_id,e.created_at,
                EXISTS(SELECT 1 FROM flex_qa_platform_expense_events rev WHERE rev.reverses_event_id=e.event_id) AS reversed
                FROM flex_qa_platform_expense_events e WHERE e.created_at >= $1 AND e.created_at <= $2
                ORDER BY e.created_at DESC,e.event_id DESC LIMIT 100 OFFSET $3""",start,end,offset)
            net=totals["expenses"]-totals["reversals"]
            return {"mode":"SYNTHETIC_QA_ONLY","currency":"KGS","period":period,"offset":offset,
                "period_start":start.astimezone(ZoneInfo("Asia/Bishkek")).date(),
                "period_end":end.astimezone(ZoneInfo("Asia/Bishkek")).date(),
                "event_count":totals["event_count"],"events":[expense_event_response(row) for row in rows],
                "expenses":format(totals["expenses"],".2f"),"reversals":format(totals["reversals"],".2f"),
                "net_expenses":format(net,".2f"),"net_simulated_cash":format(cash,".2f"),
                "simulated_cash_after_expenses":format(cash-net,".2f"),
                "actual_profit":None,"actual_expenses":None,"payments_enabled":False,"payouts_enabled":False}


@app.post("/v1/platform/qa-platform-expenses",status_code=201)
async def append_platform_expense(payload: PlatformExpenseEvent,request: Request,
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    require_admin(principal)
    amount=Decimal(payload.amount)
    if amount<=0 or ((payload.kind=="EXPENSE") != (payload.reverses_event_id is None)):
        raise HTTPException(422,detail="Invalid synthetic expense or reversal")
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction():
            await as_writer(conn,principal)
            await conn.execute("SELECT pg_advisory_xact_lock(hashtext('FLEX_QA_PLATFORM_EXPENSE'))")
            fields="event_id,kind,amount,description,reverses_event_id,created_at"
            row=await conn.fetchrow("SELECT "+fields+",created_by FROM flex_qa_platform_expense_events WHERE event_id=$1",payload.event_id)
            if row is not None:
                if (row["kind"]!=payload.kind or row["amount"]!=amount or row["description"]!=payload.description
                    or row["reverses_event_id"]!=payload.reverses_event_id or row["created_by"]!=principal.subject_id):
                    raise HTTPException(409,detail="Synthetic expense event ID already used")
                result=dict(row)
                result.pop("created_by")
            else:
                try:
                    row=await conn.fetchrow("""INSERT INTO flex_qa_platform_expense_events
                        (event_id,kind,amount,description,reverses_event_id,created_by)
                        VALUES($1,$2,$3,$4,$5,$6) RETURNING """+fields,
                        payload.event_id,payload.kind,amount,payload.description,payload.reverses_event_id,principal.subject_id)
                except (asyncpg.ForeignKeyViolationError,asyncpg.CheckViolationError):
                    raise HTTPException(422,detail="Reversal must reference an original expense of the same amount") from None
                except asyncpg.UniqueViolationError:
                    raise HTTPException(409,detail="Expense already reversed") from None
                result=dict(row)
            return {"mode":"SYNTHETIC_QA_ONLY","event":expense_event_response(result),
                "payments_enabled":False,"payouts_enabled":False}


@app.get("/v1/platform/pms-link-status")
async def pms_link_status(request: Request,hotel_id: uuid.UUID=Query(...),
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    """Stored attestation status only; never claim live PMS connectivity."""
    require_admin(principal)
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            await _switch_to_reader(conn,"flex_platform_admin_reader","flex.authorized_hotel_id",str(hotel_id))
            if not await conn.fetchval("SELECT EXISTS(SELECT 1 FROM flex_hotels WHERE id=$1)",hotel_id):
                raise HTTPException(404,detail="Commercial hotel unavailable")
            r=await conn.fetchrow("""SELECT count(*) AS recorded_links,
                count(*) FILTER (WHERE l.verified_at IS NOT NULL AND d.state='TRUSTED') AS trusted_links,
                max(l.verified_at) FILTER (WHERE l.verified_at IS NOT NULL AND d.state='TRUSTED') AS latest_verified_at
                FROM flex_hotel_links l LEFT JOIN flex_trusted_deployments d ON d.deployment_id=l.deployment_id
                WHERE l.hotel_id=$1""",hotel_id)
            state="NOT_LINKED" if r["recorded_links"]==0 else "VERIFIED_RECORD" if r["recorded_links"]==1 and r["trusted_links"]==1 else "REVIEW_REQUIRED"
            return {"hotel_id":str(hotel_id),"mode":"QA_READ_ONLY","link_status":state,**dict(r),
                "live_connectivity":None,"usage_available":False,"entitlements_enabled":False,
                "payments_enabled":False,"payouts_enabled":False}


@app.get("/v1/platform/commercial-analytics")
async def commercial_analytics(request: Request,period: str=Query("month",pattern="^(day|week|month)$"),
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    """All-hotel QA aggregates; never assert actual cash, MRR or profitability."""
    from .flex_partner_portal import _window
    require_admin(principal)
    start,end=_window(period)
    today=end.astimezone(ZoneInfo("Asia/Bishkek")).date()
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            await as_writer(conn,principal)
            hotels=await conn.fetchrow("""SELECT count(*) AS total,
                count(*) FILTER (WHERE status='ACTIVE') AS active,
                count(*) FILTER (WHERE status='PENDING') AS pending,
                count(*) FILTER (WHERE status='ARCHIVED') AS archived,
                count(*) FILTER (WHERE created_at>=$1 AND created_at<=$2) AS new_in_period
                FROM flex_hotels""",start,end)
            term_groups=await conn.fetch("""WITH terms AS (
                SELECT q.hotel_id,p.package_kind,p.subscription_term_total,p.term_months,p.period_start,p.period_end_exclusive,
                CASE WHEN l.action='CANCEL' THEN 'CANCELLED'
                WHEN l.action='SUSPEND' THEN 'SUSPENDED'
                WHEN l.action='GRACE' AND l.grace_end_exclusive>$1::date THEN 'GRACE'
                WHEN l.action='GRACE' THEN 'GRACE_EXPIRED'
                WHEN p.period_start>$1::date THEN 'SCHEDULED'
                WHEN p.period_end_exclusive<=$1::date THEN 'EXPIRED'
                ELSE 'CURRENT' END AS state
                FROM flex_qa_subscription_activations q
                JOIN flex_commercial_agreement_versions a ON a.id=q.agreement_id AND a.hotel_id=q.hotel_id
                JOIN flex_tariff_package_versions p ON p.id=a.source_offer_id AND p.hotel_id=a.hotel_id
                JOIN flex_hotels h ON h.id=q.hotel_id AND h.status IN ('ACTIVE','PENDING')
                LEFT JOIN LATERAL (SELECT action,grace_end_exclusive FROM flex_qa_subscription_lifecycle
                WHERE agreement_id=q.agreement_id ORDER BY revision DESC LIMIT 1) l ON true
                WHERE a.state='DRAFT'
            ) SELECT package_kind,count(*) FILTER (WHERE state='CURRENT') AS current_terms,
                count(*) FILTER (WHERE state='SCHEDULED') AS scheduled_terms,
                count(*) FILTER (WHERE state='EXPIRED') AS expired_terms,
                count(*) FILTER (WHERE state='GRACE') AS grace_terms,
                count(*) FILTER (WHERE state='GRACE_EXPIRED') AS expired_grace_terms,
                count(*) FILTER (WHERE state='SUSPENDED') AS suspended_terms,
                count(*) FILTER (WHERE state='CANCELLED') AS cancelled_terms,
                count(DISTINCT hotel_id) FILTER (WHERE state='CURRENT') AS current_hotels,
                coalesce(sum(round(subscription_term_total/nullif(term_months,0),2)) FILTER (WHERE state='CURRENT'),0) AS monthly_equivalent
                FROM terms GROUP BY GROUPING SETS ((),(package_kind))""",today)
            terms=next(dict(r) for r in term_groups if r["package_kind"] is None)
            terms.pop("package_kind")
            kinds=("BASE","BUSINESS","PREMIUM","CUSTOM")
            grouped={r["package_kind"]:dict(r) for r in term_groups if r["package_kind"] is not None}
            if not set(grouped)<=set(kinds):
                raise RuntimeError("Unknown tariff kind in QA subscription analytics")
            tariff_breakdown=[]
            for kind in kinds:
                row=grouped.get(kind,{"package_kind":kind,**{k:0 for k in terms}})
                row["monthly_equivalent"]=Decimal(row["monthly_equivalent"])
                row["annualized_equivalent"]=row["monthly_equivalent"]*12
                tariff_breakdown.append(row)
            trials=await conn.fetchval("""SELECT count(*) FROM flex_installation_completions i
                JOIN flex_hotels h ON h.id=i.hotel_id WHERE h.status IN ('ACTIVE','PENDING')
                AND i.trial_start<=$1 AND i.trial_end_exclusive>$1""",today)
            cash=await conn.fetchrow("""SELECT
                coalesce(sum(amount) FILTER (WHERE kind='PAYMENT'),0) AS receipts,
                coalesce(sum(amount) FILTER (WHERE kind='REFUND'),0) AS refunds,
                count(*) AS event_count FROM flex_qa_cash_events
                WHERE created_at>=$1 AND created_at<=$2""",start,end)
            first_day=start.astimezone(ZoneInfo("Asia/Bishkek")).date()
            trend=await conn.fetch("""WITH totals AS (
                SELECT (created_at AT TIME ZONE 'Asia/Bishkek')::date AS day,
                coalesce(sum(amount) FILTER (WHERE kind='PAYMENT'),0) AS receipts,
                coalesce(sum(amount) FILTER (WHERE kind='REFUND'),0) AS refunds,
                count(*) AS event_count
                FROM flex_qa_cash_events WHERE created_at>=$1 AND created_at<=$2 GROUP BY 1
                ), expense_days AS (
                SELECT (created_at AT TIME ZONE 'Asia/Bishkek')::date AS day,
                coalesce(sum(amount) FILTER (WHERE kind='EXPENSE'),0) AS expenses,
                coalesce(sum(amount) FILTER (WHERE kind='REVERSAL'),0) AS reversals,
                count(*) AS expense_event_count
                FROM flex_qa_platform_expense_events WHERE created_at>=$1 AND created_at<=$2 GROUP BY 1
                ) SELECT d.day,coalesce(t.receipts,0) AS receipts,coalesce(t.refunds,0) AS refunds,
                coalesce(t.receipts,0)-coalesce(t.refunds,0) AS net,
                coalesce(t.event_count,0) AS event_count,
                coalesce(e.expenses,0) AS expenses,coalesce(e.reversals,0) AS expense_reversals,
                coalesce(e.expenses,0)-coalesce(e.reversals,0) AS net_expenses,
                coalesce(t.receipts,0)-coalesce(t.refunds,0)-coalesce(e.expenses,0)+coalesce(e.reversals,0) AS simulated_cash_after_expenses,
                coalesce(e.expense_event_count,0) AS expense_event_count
                FROM (SELECT $3::date+n AS day FROM generate_series(0,$4::date-$3::date) AS g(n)) d
                LEFT JOIN totals t ON t.day=d.day LEFT JOIN expense_days e ON e.day=d.day ORDER BY d.day""",start,end,first_day,today)
            partner=await conn.fetchrow("""SELECT coalesce(sum(amount) FILTER (WHERE action='ACCRUAL'),0) AS accruals,
                coalesce(sum(amount) FILTER (WHERE action='REVERSAL'),0) AS reversals,
                coalesce(sum(amount) FILTER (WHERE action='TEST_PAYOUT'),0) AS payouts
                FROM flex_qa_partner_financial_events WHERE created_at>=$1 AND created_at<=$2""",start,end)
            investment=await conn.fetchrow("""SELECT coalesce(sum(amount) FILTER (WHERE action='TEST_CONTRIBUTION'),0) AS contributions,
                coalesce(sum(amount) FILTER (WHERE action='TEST_PAYOUT'),0) AS payouts
                FROM flex_qa_investor_financial_events WHERE created_at>=$1 AND created_at<=$2""",start,end)
            expenses=await conn.fetchrow("""SELECT
                coalesce(sum(amount) FILTER (WHERE kind='EXPENSE'),0) AS expenses,
                coalesce(sum(amount) FILTER (WHERE kind='REVERSAL'),0) AS reversals,
                count(*) AS event_count FROM flex_qa_platform_expense_events
                WHERE created_at>=$1 AND created_at<=$2""",start,end)
            from .flex_partner_portal import investor_journal_snapshot, investor_period_statement
            capital_keys=("opening","contribution","repaid","bonus","recorded_monthly_revenue","closing")
            capital={k:Decimal("0.00") for k in capital_keys}
            plans=await conn.fetch("""SELECT id,principal,share_bps FROM flex_qa_investor_plans
                WHERE EXISTS (SELECT 1 FROM flex_qa_investor_financial_events e WHERE e.plan_id=flex_qa_investor_plans.id AND e.created_at<=$1)""",end)
            investment_events=await conn.fetch("""SELECT plan_id,revision,action,amount,month_start,created_at
                FROM flex_qa_investor_financial_events WHERE created_at<=$1 ORDER BY plan_id,revision""",end)
            by_plan={}
            for event in investment_events:
                by_plan.setdefault(event["plan_id"],[]).append(event)
            for plan in plans:
                statement=investor_period_statement(investor_journal_snapshot(plan,by_plan[plan["id"]]),start,end)
                for key in capital_keys:
                    capital[key]+=Decimal(statement[key])
            if capital["contribution"]!=investment["contributions"] or capital["repaid"]+capital["bonus"]!=investment["payouts"]:
                raise RuntimeError("Investor period reconciliation failed")
            partner_balances=await conn.fetchrow("""WITH balances AS (
                SELECT proposal_id,
                    coalesce(sum(CASE WHEN action='ACCRUAL' THEN amount ELSE -amount END) FILTER (WHERE created_at<$1),0) AS opening,
                    sum(CASE WHEN action='ACCRUAL' THEN amount ELSE -amount END) AS closing
                FROM flex_qa_partner_financial_events WHERE created_at<=$2 GROUP BY proposal_id
                ) SELECT coalesce(sum(opening),0) AS opening,coalesce(sum(closing),0) AS closing,
                coalesce(sum(greatest(closing,0)),0) AS payable,
                coalesce(sum(greatest(-closing,0)),0) AS recoverable FROM balances""",start,end)
            if partner_balances["opening"]+partner["accruals"]-partner["reversals"]-partner["payouts"]!=partner_balances["closing"]:
                raise RuntimeError("Partner period reconciliation failed")
            net_expenses=expenses["expenses"]-expenses["reversals"]
            net_cash=cash["receipts"]-cash["refunds"]
            def amounts(row):
                return {k:f"{v:.2f}" if isinstance(v,Decimal) else v for k,v in dict(row).items()}
            monthly=terms["monthly_equivalent"]
            return {"mode":"SYNTHETIC_QA_ONLY","period":period,"as_of":today,"period_start":first_day,"period_end":today,"hotel_counts":dict(hotels),
                "terms":amounts(terms),"tariff_breakdown":[amounts(r) for r in tariff_breakdown],"active_trials":trials,
                "monthly_equivalent":f"{monthly:.2f}","annualized_equivalent":f"{monthly*12:.2f}",
                "cash":{**amounts(cash),"net":f"{cash['receipts']-cash['refunds']:.2f}"},
                "daily_cash":[amounts(r) for r in trend],"partner_journal":amounts(partner),
                "expense_summary":{**amounts(expenses),"net_expenses":f"{net_expenses:.2f}",
                    "simulated_cash_after_expenses":f"{net_cash-net_expenses:.2f}"},
                "investor_journal":amounts(investment),"investor_capital":amounts(capital),
                "partner_balances":amounts(partner_balances),"actual_revenue":None,"actual_profit":None,
                "actual_payouts":None,"payments_enabled":False,"payouts_enabled":False}


@app.get("/v1/platform/commercial-center")
async def commercial_center(request: Request,offset: int=Query(0,ge=0,le=1000000),
    principal: PlatformPrincipal=Depends(resolve_platform_principal)):
    """Page-scoped, read-only financial center. Drafts and ledger never combined."""
    from .flex_finance_simulation import simulate_cash
    require_admin(principal)
    limit=25
    today=datetime.now(ZoneInfo("Asia/Bishkek")).date()
    fields=("amount_due","net_confirmed_cash","net_applied_to_lines","outstanding","unapplied_cash_credit")
    zero=Decimal("0.00")
    cash_fields=("gross_simulated_receipts","total_simulated_refunds","net_simulated_cash","outstanding","credit")
    draft_fields=("subscription","implementation",*cash_fields)
    def amounts(keys): return {k:zero for k in keys}
    def display(values): return {k:str(v) for k,v in values.items()}
    async with request.app.state.flex_pool.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            await as_writer(conn,principal)
            count=await conn.fetchval("SELECT count(*) FROM flex_hotels")
            hotels=await conn.fetch("SELECT id,display_name,status FROM flex_hotels ORDER BY display_name,id LIMIT $1 OFFSET $2",limit,offset)
            ids=[h["id"] for h in hotels]
            plans=await conn.fetch("""SELECT a.hotel_id,a.id AS agreement_id,a.version,
                p.package_kind,p.period_start,p.period_end_exclusive,p.subscription_term_total,p.implementation_total
                FROM flex_commercial_agreement_versions a
                JOIN flex_customer_agreement_acceptances c ON c.agreement_id=a.id AND c.hotel_id=a.hotel_id AND c.terms_digest=a.terms_digest
                JOIN flex_tariff_package_versions p ON p.id=a.source_offer_id AND p.hotel_id=a.hotel_id
                WHERE a.hotel_id=ANY($1::uuid[]) AND a.state='DRAFT'
                ORDER BY a.hotel_id,a.version DESC""",ids)
            by_hotel={}
            for plan in plans:
                by_hotel.setdefault(plan["hotel_id"],[]).append(plan)
            plan_ids=[p["agreement_id"] for p in plans]
            events=await conn.fetch("""SELECT agreement_id,kind,event_id,amount,payment_id
                FROM flex_qa_cash_events WHERE agreement_id=ANY($1::uuid[]) ORDER BY agreement_id,sequence""",plan_ids)
            by_plan={}
            for event in events:
                by_plan.setdefault(event["agreement_id"],[]).append(synthetic_cash_event(event))
            previews=await conn.fetch("""SELECT hotel_id,count(*) AS n FROM flex_non_issuable_invoice_previews
                WHERE hotel_id=ANY($1::uuid[]) GROUP BY hotel_id""",ids)
            preview_counts={r["hotel_id"]:r["n"] for r in previews}
            trials=await conn.fetch("SELECT hotel_id,trial_start,trial_end_exclusive FROM flex_installation_completions WHERE hotel_id=ANY($1::uuid[])",ids)
            trial_by_hotel={r["hotel_id"]:r for r in trials}
            roster=await conn.fetchrow("""SELECT
                (SELECT count(*) FROM flex_agents WHERE status='ACTIVE') AS active_agents,
                (SELECT count(*) FROM flex_investors WHERE status='ACTIVE') AS active_investors,
                (SELECT count(*) FROM flex_platform_memberships WHERE role='PARTNER' AND active) AS active_partners,
                (SELECT count(*) FROM flex_qa_investor_plans) AS investor_draft_versions,
                (SELECT count(*) FROM flex_qa_partner_proposals) AS partner_draft_versions""")
            result=[]
            draft_totals=amounts(draft_fields)
            journal_totals=amounts(draft_fields)
            journal_count=0
            for hotel in hotels:
                hid=hotel["id"]
                hotel_plans=by_hotel.get(hid,[])
                plan=hotel_plans[0] if hotel_plans else None
                trial=trial_by_hotel.get(hid)
                trial_state="NOT_STARTED" if not trial or today<trial["trial_start"] else "ACTIVE" if today<trial["trial_end_exclusive"] else "EXPIRED"
                item={**dict(hotel),"preview_count":preview_counts.get(hid,0),"trial_state":trial_state,"test_plan":None}
                if plan:
                    sub,setup=plan["subscription_term_total"],plan["implementation_total"]
                    journal=by_plan.get(plan["agreement_id"],[])
                    balance=simulate_cash(sub,setup,journal) if sub+setup>zero or journal else amounts(cash_fields)
                    values={"subscription":sub,"implementation":setup,**{k:Decimal(balance[k]) for k in cash_fields}}
                    for k,v in values.items(): draft_totals[k]+=v
                    item["test_plan"]={"agreement_id":plan["agreement_id"],"version":plan["version"],"package_kind":plan["package_kind"],
                        "period_start":plan["period_start"],"period_end_exclusive":plan["period_end_exclusive"],**display(values)}
                hotel_journal_totals=amounts(draft_fields)
                journal_count_for_hotel=0
                for historic in hotel_plans:
                    journal=by_plan.get(historic["agreement_id"],[])
                    if not journal:
                        continue
                    sub,setup=historic["subscription_term_total"],historic["implementation_total"]
                    balance=simulate_cash(sub,setup,journal)
                    values={"subscription":sub,"implementation":setup,**{k:Decimal(balance[k]) for k in cash_fields}}
                    for k,v in values.items():
                        hotel_journal_totals[k]+=v
                        journal_totals[k]+=v
                    journal_count_for_hotel+=1
                journal_count+=journal_count_for_hotel
                item["test_journal_totals"]={"agreement_count":journal_count_for_hotel,**display(hotel_journal_totals)}
                result.append(item)
            # Return to original runtime, then use the existing per-hotel ledger scope.
            await conn.execute("RESET ROLE")
            await conn.execute("SET LOCAL ROLE flex_platform_admin_reader")
            ledger_totals=amounts(fields)
            ledger_count=0
            reconciled=True
            for item in result:
                await conn.execute("SELECT set_config('flex.authorized_hotel_id',$1,true)",str(item["id"]))
                rows=await conn.fetch("""SELECT b.* FROM flex_refund_adjusted_invoice_balances b
                    JOIN flex_issued_invoice_records e ON e.invoice_id=b.invoice_id AND e.hotel_id=b.hotel_id
                    JOIN flex_invoices i ON i.id=b.invoice_id
                    WHERE b.hotel_id=$1 AND i.status IN ('ISSUED','PARTIALLY_PAID','PAID')""",item["id"])
                values={k:sum((r[k] for r in rows),zero) for k in fields}
                ok=all(r["amount_due"]==r["net_applied_to_lines"]+r["outstanding"] and
                    r["net_confirmed_cash"]==r["net_applied_to_lines"]+r["unapplied_cash_credit"]
                    and all(r[k]>=zero for k in fields) for r in rows)
                item["ledger"]={"invoice_count":len(rows),"reconciled":ok,**display(values)}
                for k,v in values.items(): ledger_totals[k]+=v
                ledger_count+=len(rows)
                reconciled=reconciled and ok
            return {"currency":"KGS","offset":offset,"limit":limit,"hotel_count":count,"page_count":len(result),
                "rows":result,"trial_active_on_page":sum(r["trial_state"]=="ACTIVE" for r in result),
                "preview_count_on_page":sum(r["preview_count"] for r in result),
                "test_plan_totals":display(draft_totals),"test_plan_basis":"LATEST_ACCEPTED_DRAFT_PER_HOTEL_ON_PAGE",
                "test_journal_totals":display(journal_totals),"test_journal_agreement_count":journal_count,
                "test_journal_basis":"ALL_ACCEPTED_AGREEMENTS_WITH_SYNTHETIC_EVENTS_ON_PAGE",
                "ledger_totals":display(ledger_totals),"ledger_invoice_count":ledger_count,"ledger_reconciled":reconciled,
                "ledger_basis":"ISSUED_INVOICE_LEDGER_ON_PAGE_NOT_BANK_VERIFIED",
                "participant_counts":dict(roster),"actual_revenue_kg":None,"actual_payouts_kg":None,
                "actual_partner_obligations_kg":None,"payments_enabled":False,"payouts_enabled":False}
