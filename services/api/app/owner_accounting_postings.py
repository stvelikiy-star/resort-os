"""Guarded immutable accounting posting and exact reversal for existing OWNER journal.

Only staging and independently reviewed complete sources. This is not a
period-close process: P&L stays NULL until complete-period reconciliation.
"""
import os
import json
import uuid

import asyncpg
from datetime import date, datetime, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, Field, field_validator

from .auth import require_roles, trusted_property_id
from .owner_revenue_source_journal import lock_keys
from .owner_ledger_policy import validate_posting, posted_totals

router=APIRouter(prefix="/api/v1/admin/finance/owner/accounting-journal",
                 tags=["owner-accounting-postings"])
owner_only=require_roles("OWNER",module_grant=False)


class PostingAction(BaseModel):
    id: uuid.UUID
    reason: str=Field(min_length=8,max_length=500)

    @field_validator("reason")
    @classmethod
    def reason_trim(cls,v):
        x=" ".join(v.split())
        if len(x)<8:
            raise ValueError("Detailed accounting justification is required")
        return x


def posting_enabled():
    return (os.getenv("APP_ENV")=="staging"
            and os.getenv("MARINA_SHARED_AUTH_PREVIEW_ENABLED","false").lower()!="true"
            and os.getenv("MARINA_ACCOUNTING_DECISION_EVIDENCE_ENABLED","false").lower()=="true"
            and os.getenv("MARINA_ACCOUNTING_POSTING_ENABLED","false").lower()=="true")


def posting_guard():
    if not posting_enabled():
        raise HTTPException(503,detail={"code":"OWNER_ACCOUNTING_POSTING_DISABLED"})


PACKAGE_POLICY="MARINA_PACKAGE_SAME_DAY_V1"


def package_lines(values):
    return [{"account_code":code,"side":side,"amount_kgs":str(Decimal(amount).quantize(Decimal("0.0001")))}
            for code,side,amount in (
                ("1100","DEBIT",values[3]),("4100","CREDIT",values[0]),
                ("4200","CREDIT",values[1]),("2100","CREDIT",values[2]))]


class RevenueSourceCertification(BaseModel):
    id: uuid.UUID
    source_event_id: uuid.UUID
    evidence_document_id: uuid.UUID
    tax_amount_kgs: Decimal=Field(ge=0,max_digits=20,decimal_places=4,allow_inf_nan=False)
    reduction_amount_kgs: Decimal=Field(default=Decimal(0),ge=0,max_digits=20,decimal_places=4,allow_inf_nan=False)
    reduction_basis: str|None=None
    correction_event_ids: list[uuid.UUID]|None=Field(default=None,max_length=128)
    policy_version: str=Field(min_length=3,max_length=80)
    reason: str=Field(min_length=8,max_length=500)

    @field_validator("reason","policy_version")
    @classmethod
    def normalize_text(cls,value):
        value=" ".join(value.split())
        if len(value)<3:
            raise ValueError("Policy / explanation is required")
        return value


@router.post("/revenue-certifications",status_code=201)
async def certify_revenue_source(body:RevenueSourceCertification,request:Request,
                                 user=Depends(owner_only)):
    """Independent review of stored source document; not final period close."""
    posting_guard()
    async with request.app.state.db.acquire() as conn:
        async with conn.transaction():
            pid=await trusted_property_id(conn,user)
            actor=uuid.UUID(str(user["id"]))
            await lock_keys(conn,"owner-revenue-certification:"+str(pid)+":"+
                            str(body.source_event_id))
            prior=await conn.fetchrow(
                """SELECT * FROM owner_revenue_accounting_certifications
                   WHERE "propertyId"=$1 AND "sourceEventId"=$2""",
                pid,body.source_event_id)
            if prior:
                if (prior["id"]!=body.id
                    or prior["reviewedById"]!=actor
                    or prior["evidenceDocumentId"]!=body.evidence_document_id
                    or prior["taxAmountKgs"]!=body.tax_amount_kgs
                    or prior["reductionAmountKgs"]!=body.reduction_amount_kgs
                    or prior["reductionBasis"]!=body.reduction_basis
                    or (body.correction_event_ids is not None and
                        list(prior["correctionEventIds"] or ([prior["taxCorrectionEventId"]]
                             if prior["taxCorrectionEventId"] else []))!=sorted(body.correction_event_ids))
                    or prior["policyVersion"]!=body.policy_version
                    or prior["reason"]!=body.reason):
                    raise HTTPException(409,detail={"code":"REVENUE_SOURCE_CERTIFICATION_CONFLICT"})
                return {"id":str(prior["id"]),"already_processed":True,
                        "accounting_posted":False,"recognized_profit_kgs":None}
            ev=await conn.fetchrow(
                """SELECT e."faceValueKgs",e."createdById",e."sourceType",e."sourceId",
                          e."serviceDate"
                   FROM owner_revenue_source_events e
                   WHERE e.id=$1 AND e."propertyId"=$2 AND e.action='APPROVE_SOURCE'
                   AND NOT EXISTS(SELECT 1 FROM owner_revenue_source_events r
                     WHERE r."propertyId"=$2 AND r."reversesId"=e.id)""",
                body.source_event_id,pid)
            doc=await conn.fetchrow(
                """SELECT "uploadedById","documentDate" FROM owner_revenue_evidence_documents
                   WHERE id=$1 AND "propertyId"=$2""",body.evidence_document_id,pid)
            property_day=await conn.fetchval("SELECT owner_finance_property_day($1)",pid)
            if (not ev or not doc or ev["sourceType"] not in ("ROOM_NIGHT","DINING_ORDER","OTHER_SERVICE")
                or ev["createdById"]==actor or doc["uploadedById"]==actor
                or property_day is None or doc["documentDate"]>property_day):
                raise HTTPException(409,detail={"code":"REVENUE_INDEPENDENT_DOCUMENT_REVIEW_REQUIRED"})
            await conn.execute("SELECT owner_lock_revenue_posting($1,$2)",pid,body.source_event_id)
            is_package=await conn.fetchval("SELECT owner_package_source_requires_split($1,$2)",pid,body.source_event_id)
            if is_package and (body.policy_version!=PACKAGE_POLICY or body.correction_event_ids is None):
                raise HTTPException(409,detail={"code":"PACKAGE_CERTIFICATION_POLICY_OR_CORRECTION_SET_REQUIRED"})
            if ((body.reduction_amount_kgs>0 and
                 (body.reduction_basis!="ADDITIONAL_TO_APPROVED_FACE" or body.correction_event_ids is None))
                or (body.reduction_amount_kgs==0 and body.reduction_basis is not None)):
                raise HTTPException(409,detail={"code":"REVENUE_REDUCTION_REVIEW_REQUIRED"})
            ids=await conn.fetchval("SELECT owner_active_revenue_correction_ids($1,$2)",pid,body.source_event_id)
            if body.correction_event_ids is None:
                if len(ids)>1:
                    raise HTTPException(409,detail={"code":"REVENUE_CORRECTION_SET_REVIEW_REQUIRED"})
            elif sorted(body.correction_event_ids)!=list(ids):
                raise HTTPException(409,detail={"code":"REVENUE_CORRECTION_SET_CHANGED"})
            if not await conn.fetchval(
                "SELECT owner_revenue_corrections_match_snapshot($1,$2,$3,$4,$5,$6,$7)",
                pid,body.source_event_id,body.evidence_document_id,actor,
                body.tax_amount_kgs,body.reduction_amount_kgs,ids):
                raise HTTPException(409,detail={"code":"REVENUE_CORRECTIONS_UNRECONCILED"})
            if ev["sourceType"]=="OTHER_SERVICE" and await conn.fetchval(
                "SELECT owner_guest_service_revenue_proof($1,$2,$3)",pid,ev["sourceId"],ev["serviceDate"])!=ev["faceValueKgs"]:
                raise HTTPException(409,detail={"code":"REVENUE_GUEST_SERVICE_NOT_QUALIFIED"})
            gross=Decimal(ev["faceValueKgs"])
            net=gross-body.tax_amount_kgs-body.reduction_amount_kgs
            if net<0 or (net==0 and body.tax_amount_kgs!=0):
                raise HTTPException(409,detail={"code":"REVENUE_TAX_COMPONENT_INVALID"})
            if net==0 and not await conn.fetchval(
                "SELECT owner_full_cancellation_proof($1,$2,$3,$4)",
                pid,body.source_event_id,gross,ids):
                raise HTTPException(409,detail={"code":"OWNER_FULL_CANCELLATION_PROOF_REQUIRED"})
            try:
                row=await conn.fetchrow(
                    """INSERT INTO owner_revenue_accounting_certifications
                       (id,"propertyId","sourceEventId","evidenceDocumentId",
                        "reviewedById","grossAmountKgs","taxAmountKgs",
                        "netRevenueKgs","policyVersion",reason,
                        "reductionAmountKgs","reductionBasis","correctionEventIds")
                       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
                       ON CONFLICT (id) DO NOTHING RETURNING id""",
                    body.id,pid,body.source_event_id,body.evidence_document_id,
                    actor,gross,body.tax_amount_kgs,net,body.policy_version,body.reason,
                    body.reduction_amount_kgs,body.reduction_basis,ids)
            except (asyncpg.CheckViolationError,asyncpg.UniqueViolationError,asyncpg.ForeignKeyViolationError) as exc:
                raise HTTPException(409,detail={"code":"REVENUE_SOURCE_CERTIFICATION_CONFLICT"}) from exc
            if row is None:
                raise HTTPException(409,detail={"code":"REVENUE_SOURCE_CERTIFICATION_CONFLICT"})
            await conn.execute(
                """INSERT INTO audit_logs
                   (id,"propertyId","actorType","actorId",action,resource,
                    "resourceId",source,result,"createdAt")
                   VALUES($1,$2,'STAFF',$3,'ACCOUNTING_REVENUE_CERTIFIED',
                          'OwnerRevenueSource',$4,'WEB_ADMIN','SUCCESS',now())""",
                uuid.uuid4(),pid,str(actor),str(body.source_event_id))
            return {"id":str(row["id"]),"already_processed":False,
                    "accounting_posted":False,"recognized_profit_kgs":None}


async def qualified_posting_source(conn,pid,proposal):
    """Only unmodified, verified delivered-source evidence; never client amounts."""
    if proposal["sourceType"]=="STOCK_CONSUMPTION":
        cost=await conn.fetchval(
            """SELECT owner_accounting_served_cogs_proof(
                  $1::uuid,$2::uuid,$3::date)""",
            pid,proposal["sourceId"],proposal["accountingDate"])
        if cost is None:
            raise HTTPException(409,detail={"code":"ACCOUNTING_SERVED_COGS_INCOMPLETE_OR_FOLIO_MISSING"})
        return {"faceValueKgs":cost,"sourceType":"STOCK_CONSUMPTION"}
    if proposal["sourceType"]=="OPERATING_EXPENSE":
        row=await conn.fetchrow(
            """SELECT e."amountKgs" AS "faceValueKgs",
                      'OPERATING_EXPENSE'::text AS "sourceType"
               FROM owner_expenses e
               WHERE e.id=$1 AND e."propertyId"=$2
                 AND e.status='POSTED' AND e."expenseDate"=$3
                 AND e.category IN
                   ('UTILITIES','PAYROLL','MAINTENANCE','RENT','MARKETING')
                 AND e."supplierName" IS NOT NULL
                 AND e."documentReference" IS NOT NULL
                 AND NOT EXISTS (SELECT 1 FROM kitchen_supplier_documents d
                   WHERE d."propertyId"=e."propertyId"
                     AND d."supplierName"=e."supplierName"
                     AND d."documentReference"=e."documentReference")""",
            proposal["sourceId"],pid,proposal["accountingDate"])
        if not row:
            raise HTTPException(409,detail={"code":"ACCOUNTING_EXPENSE_UNVERIFIED_OR_STOCK_OVERLAP"})
        return row
    if proposal["sourceType"]!="REVENUE_SOURCE":
        raise HTTPException(409,detail={"code":"ACCOUNTING_POSTING_SOURCE_TYPE_NOT_SUPPORTED"})
    await conn.execute("SELECT owner_lock_revenue_posting($1,$2)",pid,proposal["sourceId"])
    row=await conn.fetchrow(
        """SELECT e."faceValueKgs",e."sourceType",e."sourceSnapshot",e."serviceDate",e."sourceId"
           FROM owner_revenue_source_events e
           WHERE e.id=$1 AND e."propertyId"=$2 AND e.action='APPROVE_SOURCE'
             AND NOT EXISTS(SELECT 1 FROM owner_revenue_source_events rev
               WHERE rev."propertyId"=$2 AND rev."reversesId"=e.id)""",
        proposal["sourceId"],pid)
    if not row:
        raise HTTPException(409,detail={"code":"ACCOUNTING_SOURCE_UNVERIFIED_OR_REVERSED"})
    if row["serviceDate"]!=proposal["accountingDate"]:
        raise HTTPException(409,detail={"code":"ACCOUNTING_REVENUE_SERVICE_DATE_MISMATCH"})
    if row["sourceType"]=="OTHER_SERVICE" and await conn.fetchval(
        "SELECT owner_guest_service_revenue_proof($1,$2,$3)",pid,row["sourceId"],row["serviceDate"])!=row["faceValueKgs"]:
        raise HTTPException(409,detail={"code":"REVENUE_GUEST_SERVICE_NOT_QUALIFIED"})
    cert=await conn.fetchrow(
        """SELECT "grossAmountKgs","taxAmountKgs","netRevenueKgs",
                  "evidenceDocumentId","reviewedById","taxCorrectionEventId",
                  "reductionAmountKgs","correctionEventIds","packageDeliveryEventIds",
                  owner_revenue_certificate_current(c) AS current
           FROM owner_revenue_accounting_certifications c
           WHERE "propertyId"=$1 AND "sourceEventId"=$2
             AND "policyVersion"=$3""",
        pid,proposal["sourceId"],proposal["policyVersion"])
    if not cert or cert["grossAmountKgs"]!=row["faceValueKgs"]:
        raise HTTPException(409,detail={"code":"ACCOUNTING_CERTIFIED_SOURCE_DOCUMENT_REQUIRED"})
    if not cert["current"]:
        raise HTTPException(409,detail={"code":"ACCOUNTING_CORRECTIONS_NOT_RECONCILED"})
    if cert["packageDeliveryEventIds"] is not None:
        values=await conn.fetchval("SELECT owner_package_split_values($1,$2,$3,$4,$5)",
            pid,proposal["sourceId"],cert["evidenceDocumentId"],cert["reviewedById"],cert["correctionEventIds"])
        if values is None or proposal["policyVersion"]!=PACKAGE_POLICY:
            raise HTTPException(409,detail={"code":"PACKAGE_DELIVERY_AND_VALUE_ALLOCATION_UNVERIFIED"})
        return {**dict(row),**dict(cert),"package_lines":package_lines(values)}
    return {**dict(row),**dict(cert)}


def posting_view(row,replay=False):
    return {"id":str(row["id"]),"proposal_id":str(row["proposalId"]),
            "action":row["action"],"already_processed":replay,
            "accounting_posted":True,"period_completeness_verified":False,
            "recognized_profit_kgs":None}


@router.post("/proposals/{proposal_id}/post",status_code=201)
async def post_approved_proposal(proposal_id:uuid.UUID,body:PostingAction,
                                 request:Request,user=Depends(owner_only)):
    posting_guard()
    async with request.app.state.db.acquire() as conn:
        async with conn.transaction():
            pid=await trusted_property_id(conn,user)
            actor=uuid.UUID(str(user["id"]))
            await lock_keys(conn,"owner-ledger-post:"+str(pid)+":"+str(proposal_id))
            proposal=await conn.fetchrow(
                'SELECT * FROM owner_accounting_journal_proposals WHERE id=$1 AND "propertyId"=$2',
                proposal_id,pid)
            if not proposal:
                raise HTTPException(404,detail={"code":"ACCOUNTING_PROPOSAL_NOT_FOUND"})
            prior=await conn.fetchrow(
                """SELECT * FROM owner_accounting_postings WHERE "propertyId"=$1
                   AND "proposalId"=$2 AND action='POST'""",pid,proposal_id)
            if prior:
                if prior["id"]!=body.id or prior["postedById"]!=actor or prior["reason"]!=body.reason:
                    raise HTTPException(409,detail={"code":"ACCOUNTING_POSTING_ID_CONFLICT"})
                return posting_view(prior,True)
            approval=await conn.fetchrow(
                """SELECT * FROM owner_accounting_journal_decisions WHERE "propertyId"=$1
                   AND "proposalId"=$2 AND action='APPROVE'""",pid,proposal_id)
            if not approval or approval["actorId"]!=actor or proposal["createdById"]==actor:
                raise HTTPException(403,detail={"code":"ACCOUNTING_INDEPENDENT_APPROVAL_REQUIRED"})
            if await conn.fetchval(
                """SELECT EXISTS(SELECT 1 FROM owner_accounting_journal_decisions
                   WHERE "propertyId"=$1 AND "proposalId"=$2 AND action='REVERSE')""",
                pid,proposal_id):
                raise HTTPException(409,detail={"code":"ACCOUNTING_APPROVAL_REVERSED"})
            source=await qualified_posting_source(conn,pid,proposal)
            original=await conn.fetch(
                """SELECT "lineNo","accountCode",side,"amountKgs"
                   FROM owner_accounting_journal_proposal_lines
                   WHERE "propertyId"=$1 AND "proposalId"=$2 ORDER BY "lineNo" """,
                pid,proposal_id)
            lines=[{"account_code":r["accountCode"],"side":r["side"],
                    "amount_kgs":r["amountKgs"]} for r in original]
            try:
                if "package_lines" in source:
                    actual=sorted((r["account_code"],r["side"],Decimal(r["amount_kgs"])) for r in lines)
                    expected=sorted((r["account_code"],r["side"],Decimal(r["amount_kgs"])) for r in source["package_lines"])
                    if actual!=expected:
                        raise ValueError("PACKAGE_POSTING_SPLIT_MISMATCH")
                else:
                    validate_posting(lines,source_type=proposal["sourceType"],
                                     evidence_complete=True,
                                     source_amount=source["faceValueKgs"]-source.get("reductionAmountKgs",Decimal(0)),
                                     revenue_service_type=source["sourceType"])
                    if proposal["sourceType"]=="REVENUE_SOURCE":
                        rev_code={"ROOM_NIGHT":"4100","DINING_ORDER":"4200","OTHER_SERVICE":"4300"}[source["sourceType"]]
                        sums=lambda code,side:sum(
                            (Decimal(r["amount_kgs"]) for r in lines
                              if r["account_code"]==code and r["side"]==side),
                            Decimal(0))
                        if (sums("1100","DEBIT")!=source["grossAmountKgs"]-source["reductionAmountKgs"]
                            or sums(rev_code,"CREDIT")!=source["netRevenueKgs"]
                            or sums("2100","CREDIT")!=source["taxAmountKgs"]):
                            raise ValueError("REVENUE_DOCUMENT_SPLIT_MISMATCH")
            except ValueError as exc:
                raise HTTPException(409,detail={"code":"ACCOUNTING_POSTING_POLICY_REJECTED",
                                                "reason":str(exc)}) from exc
            row=await conn.fetchrow(
                """INSERT INTO owner_accounting_postings(
                   id,"propertyId","proposalId","decisionId",action,
                   "accountingDate","policyVersion","postedById",
                   "sourceCompletenessAttested",reason)
                   VALUES($1,$2,$3,$4,'POST',$5,$6,$7,true,$8)
                   ON CONFLICT (id) DO NOTHING RETURNING *""",
                body.id,pid,proposal_id,approval["id"],proposal["accountingDate"],
                proposal["policyVersion"],actor,body.reason)
            if row is None:
                raise HTTPException(409,detail={"code":"ACCOUNTING_POSTING_ID_CONFLICT"})
            for r in original:
                await conn.execute(
                    """INSERT INTO owner_accounting_posting_lines
                       ("postingId","propertyId","lineNo","accountCode",side,"amountKgs")
                       VALUES($1,$2,$3,$4,$5,$6)""",
                    body.id,pid,r["lineNo"],r["accountCode"],r["side"],r["amountKgs"])
            await conn.execute(
                """INSERT INTO audit_logs
                   (id,"propertyId","actorType","actorId",action,resource,"resourceId",
                    source,result,"createdAt")
                   VALUES($1,$2,'STAFF',$3,'ACCOUNTING_LEDGER_POST',
                          'OwnerAccountingPosting',$4,'WEB_ADMIN','SUCCESS',now())""",
                uuid.uuid4(),pid,str(actor),str(body.id))
            return posting_view(row)


@router.post("/postings/{posting_id}/reverse",status_code=201)
async def reverse_posting(posting_id:uuid.UUID,body:PostingAction,request:Request,
                          user=Depends(owner_only)):
    posting_guard()
    async with request.app.state.db.acquire() as conn:
        async with conn.transaction():
            pid=await trusted_property_id(conn,user)
            actor=uuid.UUID(str(user["id"]))
            await lock_keys(conn,"owner-ledger-reverse:"+str(pid)+":"+str(posting_id))
            original=await conn.fetchrow(
                """SELECT * FROM owner_accounting_postings
                   WHERE id=$1 AND "propertyId"=$2 AND action='POST'""",posting_id,pid)
            if not original:
                raise HTTPException(404,detail={"code":"ACCOUNTING_POSTING_NOT_FOUND"})
            prior=await conn.fetchrow(
                """SELECT * FROM owner_accounting_postings
                   WHERE "propertyId"=$1 AND "reversesId"=$2 AND action='REVERSE'""",
                pid,posting_id)
            if prior:
                if prior["id"]!=body.id or prior["postedById"]!=actor or prior["reason"]!=body.reason:
                    raise HTTPException(409,detail={"code":"ACCOUNTING_REVERSAL_ID_CONFLICT"})
                return posting_view(prior,True)
            decision=await conn.fetchrow(
                """SELECT * FROM owner_accounting_journal_decisions
                   WHERE "propertyId"=$1 AND "proposalId"=$2 AND action='REVERSE'""",
                pid,original["proposalId"])
            if not decision:
                raise HTTPException(409,detail={"code":"ACCOUNTING_REVERSAL_DECISION_REQUIRED"})
            # Match the table-then-property lock order used by period close.
            await conn.execute("LOCK TABLE owner_accounting_postings IN ROW EXCLUSIVE MODE")
            await conn.execute('SELECT id FROM properties WHERE id=$1 FOR UPDATE',pid)
            accounting_date=await conn.fetchval(
                "SELECT owner_documented_reversal_date($1,$2,$3)",
                pid,original["accountingDate"],decision["createdAt"])
            if accounting_date is None:
                raise HTTPException(409,detail={"code":"ACCOUNTING_REVERSAL_DATE_UNAVAILABLE"})
            if await conn.fetchval(
                """SELECT EXISTS(SELECT 1 FROM owner_accounting_period_closes
                   WHERE "propertyId"=$1 AND $2 BETWEEN "fromDate" AND "toDate")""",
                pid,accounting_date):
                raise HTTPException(409,detail={"code":"OWNER_LEDGER_PERIOD_CLOSED"})
            row=await conn.fetchrow(
                """INSERT INTO owner_accounting_postings
                   (id,"propertyId","proposalId","decisionId",action,"reversesId",
                    "accountingDate","policyVersion","postedById",
                    "sourceCompletenessAttested",reason)
                   VALUES($1,$2,$3,$4,'REVERSE',$5,$6,$7,$8,true,$9)
                   ON CONFLICT (id) DO NOTHING RETURNING *""",
                body.id,pid,original["proposalId"],decision["id"],posting_id,
                accounting_date,original["policyVersion"],actor,body.reason)
            if row is None:
                raise HTTPException(409,detail={"code":"ACCOUNTING_REVERSAL_ID_CONFLICT"})
            lines=await conn.fetch(
                """SELECT * FROM owner_accounting_posting_lines WHERE "propertyId"=$1
                   AND "postingId"=$2 ORDER BY "lineNo" """,pid,posting_id)
            for line in lines:
                opposite="CREDIT" if line["side"]=="DEBIT" else "DEBIT"
                await conn.execute(
                    """INSERT INTO owner_accounting_posting_lines(
                       "postingId","propertyId","lineNo","accountCode",side,"amountKgs")
                       VALUES($1,$2,$3,$4,$5,$6)""",
                    body.id,pid,line["lineNo"],line["accountCode"],opposite,line["amountKgs"])
            await conn.execute(
                """INSERT INTO audit_logs
                   (id,"propertyId","actorType","actorId",action,resource,"resourceId",
                    source,result,"createdAt")
                   VALUES($1,$2,'STAFF',$3,'ACCOUNTING_LEDGER_REVERSE',
                          'OwnerAccountingPosting',$4,'WEB_ADMIN','SUCCESS',now())""",
                uuid.uuid4(),pid,str(actor),str(body.id))
            return posting_view(row)


@router.get("/proposals/{proposal_id}/postings")
async def list_postings(proposal_id:uuid.UUID,request:Request,user=Depends(owner_only)):
    """Read back append-only POST + REVERSE events without declaring profit."""
    posting_guard()
    async with request.app.state.db.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            pid=await trusted_property_id(conn,user)
            exists=await conn.fetchval(
                'SELECT EXISTS(SELECT 1 FROM owner_accounting_journal_proposals '
                'WHERE id=$1 AND "propertyId"=$2)',proposal_id,pid)
            if not exists:
                raise HTTPException(404,detail={"code":"ACCOUNTING_PROPOSAL_NOT_FOUND"})
            headers=await conn.fetch(
                """SELECT * FROM owner_accounting_postings
                   WHERE "propertyId"=$1 AND "proposalId"=$2
                   ORDER BY "createdAt",id""",pid,proposal_id)
            out=[]
            for row in headers:
                lines=await conn.fetch(
                    """SELECT "lineNo","accountCode",side,"amountKgs"
                       FROM owner_accounting_posting_lines
                       WHERE "propertyId"=$1 AND "postingId"=$2
                       ORDER BY "lineNo" """,pid,row["id"])
                out.append({**posting_view(row),
                    "reverses_id":str(row["reversesId"]) if row["reversesId"] else None,
                    "lines":[{"line_no":l["lineNo"],"account_code":l["accountCode"],
                              "side":l["side"],"amount_kgs":str(l["amountKgs"])}
                             for l in lines]})
            return {"items":out,"recognized_profit_kgs":None,
                    "period_completeness_verified":False}


@router.get("/posted-subtotals")
async def posted_subtotals(request:Request,from_date:date=Query(),to_date:date=Query(),
                           user=Depends(owner_only)):
    """Operational ledger subtotals, expressly not closed-period P&L."""
    posting_guard()
    if from_date>to_date or (to_date-from_date).days>366:
        raise HTTPException(422,detail={"code":"ACCOUNTING_PERIOD_INVALID"})
    async with request.app.state.db.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            pid=await trusted_property_id(conn,user)
            rows=await conn.fetch(
                """SELECT l."accountCode" AS account_code,
                          SUM(CASE WHEN l.side='CREDIT' THEN l."amountKgs"
                                   ELSE -l."amountKgs" END) AS net_credit
                   FROM owner_accounting_postings p
                   JOIN owner_accounting_posting_lines l
                     ON p.id=l."postingId" AND p."propertyId"=l."propertyId"
                   WHERE p."propertyId"=$1 AND p."accountingDate" BETWEEN $2 AND $3
                   GROUP BY l."accountCode" ORDER BY l."accountCode" """,
                pid,from_date,to_date)
            entries={r["account_code"]:Decimal(r["net_credit"]) for r in rows}
            revenue=sum((entries.get(c,Decimal(0)) for c in ("4100","4200","4300")),Decimal(0))
            expenses=-sum((entries.get(c,Decimal(0)) for c in ("5100","5200")),Decimal(0))
            return {
                "scope":"POSTED_LEDGER_SUBTOTALS_NOT_FULL_PROFIT",
                "posted_revenue_subtotal_kgs":str(revenue.quantize(Decimal("0.0001"))),
                "posted_expense_cogs_subtotal_kgs":str(expenses.quantize(Decimal("0.0001"))),
                "posted_contribution_subtotal_kgs":str((revenue-expenses).quantize(Decimal("0.0001"))),
                "recognized_profit_kgs":None,"period_completeness_verified":False,
                "blockers":["SERVICE_TAX_REFUND_EXPENSE_COGS_PERIOD_CLOSE_UNVERIFIED"],
            }


@router.get("/posted-profit")
async def posted_profit(request:Request,from_date:date=Query(),to_date:date=Query(),
                        user=Depends(owner_only)):
    posting_guard()
    if from_date>to_date or (to_date-from_date).days>366:
        raise HTTPException(422,detail={"code":"ACCOUNTING_PERIOD_INVALID"})
    async with request.app.state.db.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            pid=await trusted_property_id(conn,user)
            rows=await conn.fetch(
                """SELECT l."accountCode" AS account_code,l.side,
                          l."amountKgs" AS amount_kgs
                   FROM owner_accounting_posting_lines l
                   JOIN owner_accounting_postings p
                     ON p.id=l."postingId" AND p."propertyId"=l."propertyId"
                   WHERE p."propertyId"=$1 AND p."accountingDate" BETWEEN $2 AND $3
                   ORDER BY p."createdAt",p.id,l."lineNo" """,pid,from_date,to_date)
            result=posted_totals(rows,completeness_verified=False)
            return {**result,"posting_line_count":len(rows),
                    "accounting_postings_exist":bool(rows),
                    "period_completeness_verified":False,
                    "blockers":["PERIOD_SOURCE_COVERAGE_NOT_VERIFIED",
                                "TAX_REFUNDS_STOCK_AND_EXPENSE_CLOSE_NOT_VERIFIED"],
                    "currency":"KGS"}

async def period_coverage(conn,pid,from_date,to_date,tz):
    """Read-only source-to-ledger coverage. A diagnostic, never a close approval."""
    from .owner_delivered_revenue import delivered_sources
    # Match each operational source by identity and service date, not totals.
    # Active POST means a POST without its exact REVERSE.
    rows=await conn.fetch(
        """WITH active_post AS (
             SELECT p.*,q."sourceType",q."sourceId"
             FROM owner_accounting_postings p
             JOIN owner_accounting_journal_proposals q
               ON q."propertyId"=p."propertyId" AND q.id=p."proposalId"
             WHERE p."propertyId"=$1 AND p.action='POST'
               AND NOT EXISTS(SELECT 1 FROM owner_accounting_postings r
                 WHERE r."propertyId"=$1 AND r."reversesId"=p.id AND r.action='REVERSE')
           ), sources AS (
             SELECT e.id,e."sourceType",e."sourceId",e."serviceDate",e."faceValueKgs"
             FROM owner_revenue_source_events e
             WHERE e."propertyId"=$1 AND e.action='APPROVE_SOURCE'
               AND e."serviceDate" BETWEEN $2 AND $3
               AND NOT EXISTS(SELECT 1 FROM owner_revenue_source_events r
                 WHERE r."propertyId"=$1 AND r."reversesId"=e.id AND r.action='REVERSE_SOURCE')
           )
           SELECT e.id,e."sourceType",e."sourceId",e."serviceDate",e."faceValueKgs",
                  p.id AS posting_id,
                  p."accountingDate" AS posting_date,
                  c.id AS certification_id,
                  c."grossAmountKgs" AS certified_gross,
                  owner_revenue_certificate_current(c) AS certificate_current,
                  owner_zero_revenue_certificate_current(c) AS zero_current
           FROM sources e
           LEFT JOIN active_post p ON p."sourceType"='REVENUE_SOURCE' AND p."sourceId"=e.id
           LEFT JOIN owner_revenue_accounting_certifications c
             ON c."propertyId"=$1 AND c."sourceEventId"=e.id
             AND (c."policyVersion"=p."policyVersion" OR
                  (p.id IS NULL AND c."netRevenueKgs"=0))
           ORDER BY e.id""",pid,from_date,to_date)
    # Never silently collapse multiple active approvals/postings into one
    # source key. A duplicate must not certify a period with inflated revenue.
    by_key={}
    duplicate_keys=set()
    for r in rows:
        key=(r["sourceType"],str(r["sourceId"]),r["serviceDate"].isoformat())
        if key in by_key:
            duplicate_keys.add(key)
        else:
            by_key[key]=r
    matched=set()
    counts={"lodging_verified":0,"dining_verified":0}
    def match(kind,identifier,day,gross):
        key=(kind,str(identifier),str(day))
        row=by_key.get(key)
        if row is None or key in duplicate_keys:
            return False
        matched.add(key)
        return (row["certification_id"] is not None
                and row["certificate_current"] is True
                and row["certified_gross"]==row["faceValueKgs"]==Decimal(str(gross))
                and ((row["posting_id"] is not None and row["posting_date"]==row["serviceDate"])
                     or (row["posting_id"] is None and row["zero_current"] is True)))
    def observe_night(reservation_id,service_date,gross):
        if match("ROOM_NIGHT",reservation_id,service_date,gross):
            counts["lodging_verified"]+=1
    delivery=await delivered_sources(conn,pid,from_date,to_date,tz,on_night=observe_night)
    lodging=delivery["accommodation"]
    dining=delivery["dining"]
    counts["lodging_expected"]=lodging["delivered_booked_nights_count"]
    counts["dining_expected"]=dining["served_orders_count"]
    orders=await conn.fetch(
        """SELECT o.id,o.status,o."totalKgs",
                  (o."completedAt" AT TIME ZONE $4)::date AS served_local_date,
                  f.id AS folio_id,f.status AS folio_status,
                  f."sourceType" AS source_type,f."sourceId" AS source_id,
                  f."amountKgs" AS folio_amount,f."serviceDate" AS service_date
           FROM kitchen_orders o LEFT JOIN guest_folio_charges f
             ON f.id=o."folioChargeId" AND f."propertyId"=o."propertyId"
           WHERE o."propertyId"=$1 AND o.status='SERVED'
             AND (o."completedAt" AT TIME ZONE $4)::date BETWEEN $2 AND $3""",
        pid,from_date,to_date,tz)
    from .owner_delivered_revenue import classify_served_order
    for order in orders:
        if classify_served_order(order) is None and match(
            "DINING_ORDER",order["id"],order["served_local_date"],order["totalKgs"]):
            counts["dining_verified"]+=1
    other=await conn.fetch(
        """SELECT f."sourceType",f."sourceId",f."serviceDate",f."amountKgs",
                  CASE WHEN f."sourceType"='GUEST_SERVICE' THEN
                    owner_guest_service_revenue_proof($1,f."sourceId",f."serviceDate")
                  END AS qualified_amount
           FROM guest_folio_charges f WHERE f."propertyId"=$1
             AND f."sourceType"<>'KITCHEN_ORDER' AND f.status IN ('OPEN','PAID')
             AND f."serviceDate" BETWEEN $2 AND $3""",pid,from_date,to_date)
    counts["other_service_expected"]=len(other)
    counts["other_service_verified"]=sum(
        1 for item in other if item["qualified_amount"] is not None and match(
            "OTHER_SERVICE",item["sourceId"],item["serviceDate"],item["qualified_amount"]))
    coverage=await conn.fetchrow(
        """WITH active_post AS (
             SELECT q."sourceType",q."sourceId",p."accountingDate",p."policyVersion",p.id
             FROM owner_accounting_postings p JOIN owner_accounting_journal_proposals q
               ON q."propertyId"=p."propertyId" AND q.id=p."proposalId"
             WHERE p."propertyId"=$1 AND p.action='POST'
               AND NOT EXISTS(SELECT 1 FROM owner_accounting_postings r
                 WHERE r."propertyId"=$1 AND r."reversesId"=p.id AND r.action='REVERSE')
           )
           SELECT
             (SELECT count(*) FROM owner_expenses e WHERE e."propertyId"=$1
               AND e.status='POSTED' AND e."expenseDate" BETWEEN $2 AND $3) AS expense_expected,
             (SELECT count(*) FROM owner_expenses e JOIN active_post p
               ON p."sourceType"='OPERATING_EXPENSE' AND p."sourceId"=e.id
               AND p."accountingDate"=e."expenseDate"
               WHERE e."propertyId"=$1 AND e.status='POSTED'
                 AND e."expenseDate" BETWEEN $2 AND $3
                 AND e.category IN ('UTILITIES','PAYROLL','MAINTENANCE','RENT','MARKETING')
                 AND e."supplierName" IS NOT NULL AND e."documentReference" IS NOT NULL
                 AND NOT EXISTS(SELECT 1 FROM kitchen_supplier_documents d
                   WHERE d."propertyId"=$1 AND d."supplierName"=e."supplierName"
                     AND d."documentReference"=e."documentReference")
                 AND e."amountKgs"=(SELECT COALESCE(sum(l."amountKgs"),0)
                   FROM owner_accounting_posting_lines l WHERE l."propertyId"=$1
                     AND l."postingId"=p.id AND l."accountCode"='5200' AND l.side='DEBIT')
             ) AS expense_verified,
             (SELECT count(*) FROM kitchen_orders o JOIN active_post p
               ON p."sourceType"='STOCK_CONSUMPTION' AND p."sourceId"=o.id
               AND p."accountingDate"=(o."completedAt" AT TIME ZONE $4)::date
               WHERE o."propertyId"=$1 AND o.status='SERVED'
                 AND p."accountingDate" BETWEEN $2 AND $3
                 AND owner_accounting_served_cogs_proof($1,o.id,p."accountingDate")=
                   (SELECT COALESCE(sum(l."amountKgs"),0) FROM owner_accounting_posting_lines l
                     WHERE l."propertyId"=$1 AND l."postingId"=p.id
                       AND l."accountCode"='5100' AND l.side='DEBIT')
             ) AS cogs_verified,
             (SELECT count(*) FROM owner_revenue_correction_events c
               JOIN owner_revenue_source_events e ON e."propertyId"=c."propertyId" AND e.id=c."approvalId"
               WHERE c."propertyId"=$1 AND c.action='RECORD'
                 AND (c."documentDate" BETWEEN $2 AND $3 OR e."serviceDate" BETWEEN $2 AND $3)
                 AND NOT EXISTS(SELECT 1 FROM owner_revenue_correction_events r
                   WHERE r."propertyId"=$1 AND r."reversesId"=c.id AND r.action='REVERSE')
                 AND NOT EXISTS(SELECT 1 FROM owner_revenue_accounting_certifications cert
                   LEFT JOIN active_post p ON p."sourceType"='REVENUE_SOURCE'
                     AND p."sourceId"=cert."sourceEventId"
                     AND p."accountingDate"=e."serviceDate"
                     AND p."policyVersion"=cert."policyVersion"
                   WHERE cert."propertyId"=$1 AND cert."sourceEventId"=e.id
                     AND (c.id=ANY(cert."correctionEventIds") OR
                       (cert."correctionEventIds" IS NULL AND cert."taxCorrectionEventId"=c.id))
                     AND owner_revenue_certificate_current(cert)
                     AND (p.id IS NOT NULL OR owner_zero_revenue_certificate_current(cert)))
             ) AS active_corrections""",pid,from_date,to_date,tz)
    counts.update(dict(coverage))
    # Entitlements are rights to meals, not proof of delivered paid value.
    # Do not let a period with unallocated package rights appear complete.
    # Departure breakfast and other rights can fall outside the accounting
    # interval even when a delivered night of that same booking is inside it.
    # Keep the original in-period counts; separately flag the related rights.
    package=await conn.fetchrow(
        """WITH related_rights AS (
             SELECT e."reservationId",e."serviceDate",
                    e."adultPortions",e."childPortions"
             FROM dining_entitlements e
             JOIN reservations r ON r.id=e."reservationId"
                AND r."propertyId"=e."propertyId"
             WHERE e."propertyId"=$1 AND e.status='ACTIVE'
               AND (e."serviceDate" BETWEEN $2 AND $3 OR
                    (r.status='CHECKED_OUT' AND r."checkIn"<=$3 AND r."checkOut">$2))
           )
           SELECT count(*) FILTER(WHERE "serviceDate" BETWEEN $2 AND $3)::int
                    AS package_entitlement_count,
                  COALESCE(sum("adultPortions"+"childPortions")
                    FILTER(WHERE "serviceDate" BETWEEN $2 AND $3),0)::bigint
                    AS package_portions_count,
                  count(*) FILTER(WHERE "serviceDate" NOT BETWEEN $2 AND $3)::int
                    AS package_entitlement_outside_period_count,
                  count(DISTINCT "reservationId")::int AS package_related_reservation_count
           FROM related_rights""",pid,from_date,to_date)
    counts.update(dict(package))
    # Missing review is unknown, not proof that no meal was delivered.
    # Only current, independently reviewed evidence can establish a shortfall.
    reviewed_delivery=await conn.fetchrow(
        """SELECT count(m.id)::int AS package_reviewed_delivery_count,
                  count(m.id) FILTER(WHERE m."servedAdults"=m."entitledAdults"
                      AND m."servedChildren"=m."entitledChildren")::int AS package_fully_reviewed_count,
                  count(m.id) FILTER(WHERE m."servedAdults"<m."entitledAdults"
                      OR m."servedChildren"<m."entitledChildren")::int AS package_partially_delivered_count,
                  count(*) FILTER(WHERE m.id IS NULL)::int AS package_unreviewed_entitlement_count,
                  COALESCE(sum(m."servedAdults"+m."servedChildren"),0)::bigint AS package_reviewed_portions_count,
                  COALESCE(sum(m."entitledAdults"-m."servedAdults"),0)::bigint AS package_reviewed_missing_adult_portions,
                  COALESCE(sum(m."entitledChildren"-m."servedChildren"),0)::bigint AS package_reviewed_missing_child_portions,
                  COALESCE(sum(d."adultPortions"+d."childPortions")
                      FILTER(WHERE m.id IS NULL),0)::bigint AS package_unreviewed_portions_count
           FROM dining_entitlements d
           LEFT JOIN owner_package_meal_delivery_current m
              ON m."propertyId"=d."propertyId" AND m."entitlementId"=d.id
           WHERE d."propertyId"=$1 AND d.status='ACTIVE'
             AND d."serviceDate" BETWEEN $2 AND $3""",pid,from_date,to_date)
    counts.update(dict(reviewed_delivery))
    # PACKAGE_SPLIT is documentary classification evidence only, not a
    # deduction, a second folio, or proof that a meal was actually consumed.
    package_evidence=await conn.fetchrow(
        """SELECT count(*)::int AS evidence_count,
                  COALESCE(sum(c."amountKgs") FILTER(WHERE c.component='LODGING'),0) AS lodging,
                  COALESCE(sum(c."amountKgs") FILTER(WHERE c.component='DINING'),0) AS dining,
                  COALESCE(sum(c."amountKgs") FILTER(WHERE c.component='OTHER'),0) AS other
           FROM owner_revenue_correction_events c
           JOIN owner_revenue_source_events e
             ON e."propertyId"=c."propertyId" AND e.id=c."approvalId"
           WHERE c."propertyId"=$1 AND c.action='RECORD' AND c.kind='PACKAGE_SPLIT'
             AND e.action='APPROVE_SOURCE' AND e."sourceType"='ROOM_NIGHT'
             AND e."serviceDate" BETWEEN $2 AND $3
             AND NOT EXISTS(SELECT 1 FROM owner_revenue_correction_events r
               WHERE r."propertyId"=c."propertyId" AND r."reversesId"=c.id
                 AND r.action='REVERSE')
             AND NOT EXISTS(SELECT 1 FROM owner_revenue_source_events r
               WHERE r."propertyId"=e."propertyId" AND r."reversesId"=e.id
                 AND r.action='REVERSE_SOURCE')""",pid,from_date,to_date)
    counts["package_split_evidence_count"]=package_evidence["evidence_count"]
    # Compare the documentary classifications to the remaining pre-tax
    # source face separately for each approval. An over-allocation on one
    # approval must never hide a shortfall on another. Refunds are cash
    # evidence, not an additional deduction. Equality is arithmetic only:
    # it does not certify the component tax basis or delivered services.
    package_balance=await conn.fetchrow(
        """WITH active_sources AS (
             SELECT e.id,e."sourceId",e."faceValueKgs"
             FROM owner_revenue_source_events e
             WHERE e."propertyId"=$1 AND e.action='APPROVE_SOURCE'
               AND e."sourceType"='ROOM_NIGHT'
               AND e."serviceDate" BETWEEN $2 AND $3
               AND NOT EXISTS(SELECT 1 FROM owner_revenue_source_events r
                 WHERE r."propertyId"=$1 AND r."reversesId"=e.id
                   AND r.action='REVERSE_SOURCE')
           ), amounts AS (
             SELECT e.id,e."faceValueKgs",
                    COALESCE(sum(c."amountKgs") FILTER(
                      WHERE c.kind IN ('DISCOUNT','CANCELLATION')),0) AS reductions,
                    COALESCE(sum(c."amountKgs") FILTER(WHERE c.kind='DISCOUNT'),0)
                      AS documented_discount,
                    COALESCE(sum(c."amountKgs") FILTER(
                      WHERE c.kind='PACKAGE_SPLIT' AND c.component IN
                            ('LODGING','DINING','OTHER')),0) AS classified,
                    count(c.id) FILTER(WHERE c.kind='PACKAGE_SPLIT') AS splits
             FROM active_sources e
             LEFT JOIN owner_revenue_correction_events c
               ON c."propertyId"=$1 AND c."approvalId"=e.id AND c.action='RECORD'
               AND NOT EXISTS(SELECT 1 FROM owner_revenue_correction_events r
                 WHERE r."propertyId"=$1 AND r."reversesId"=c.id
                   AND r.action='REVERSE')
             GROUP BY e.id,e."sourceId",e."faceValueKgs"
             HAVING count(c.id) FILTER(WHERE c.kind='PACKAGE_SPLIT')>0
               OR EXISTS(SELECT 1 FROM dining_entitlements de
                 WHERE de."propertyId"=$1 AND de."reservationId"=e."sourceId"
                   AND de.status='ACTIVE')
           ), balances AS (
             SELECT *, "faceValueKgs"-reductions-classified AS difference
             FROM amounts
           )
           SELECT count(*)::int AS package_document_source_count,
                  count(*) FILTER(WHERE difference=0 AND reductions<="faceValueKgs"
                    AND splits>0)::int AS package_document_balanced_count,
                  count(*) FILTER(WHERE difference>0)::int AS package_document_under_count,
                  count(*) FILTER(WHERE difference<0)::int AS package_document_over_count,
                  COALESCE(sum(documented_discount),0) AS documented_discount,
                  COALESCE(sum(difference) FILTER(WHERE difference>0),0) AS unclassified,
                  COALESCE(sum(-difference) FILTER(WHERE difference<0),0) AS excess
           FROM balances""",pid,from_date,to_date)
    for field in ("package_document_source_count","package_document_balanced_count",
                  "package_document_under_count","package_document_over_count"):
        counts[field]=package_balance[field]
    # Verify actual package postings separately from documentary arithmetic.
    # Every current certificate must match its exact unreversed journal lines.
    package_postings=await conn.fetchrow(
        """WITH candidates AS (
             SELECT e.id,
                    EXISTS(
                      SELECT 1 FROM owner_revenue_accounting_certifications c
                      JOIN owner_accounting_journal_proposals q
                        ON q."propertyId"=c."propertyId"
                       AND q."sourceType"='REVENUE_SOURCE' AND q."sourceId"=e.id
                      JOIN owner_accounting_postings p
                        ON p."propertyId"=q."propertyId" AND p."proposalId"=q.id
                      WHERE c."propertyId"=e."propertyId" AND c."sourceEventId"=e.id
                        AND c."policyVersion"='MARINA_PACKAGE_SAME_DAY_V1'
                        AND p."policyVersion"=c."policyVersion" AND p.action='POST'
                        AND p."accountingDate"=e."serviceDate"
                        AND NOT EXISTS(SELECT 1 FROM owner_accounting_postings rev
                          WHERE rev."propertyId"=p."propertyId" AND rev."reversesId"=p.id
                            AND rev.action='REVERSE')
                        AND owner_package_posting_lines_match(e."propertyId",p.id,c)
                    ) AS verified
             FROM owner_revenue_source_events e
             WHERE e."propertyId"=$1 AND e.action='APPROVE_SOURCE'
               AND e."sourceType"='ROOM_NIGHT' AND e."serviceDate" BETWEEN $2 AND $3
               AND owner_package_source_requires_split(e."propertyId",e.id)
               AND NOT EXISTS(SELECT 1 FROM owner_revenue_source_events rev
                 WHERE rev."propertyId"=e."propertyId" AND rev."reversesId"=e.id
                   AND rev.action='REVERSE_SOURCE')
           )
           SELECT count(*)::int AS package_posting_expected_count,
                  count(*) FILTER(WHERE verified)::int AS package_posting_verified_count,
                  count(*) FILTER(WHERE NOT verified)::int AS package_posting_unverified_count
           FROM candidates""",pid,from_date,to_date)
    counts.update(dict(package_postings))
    if counts["package_posting_unverified_count"]:
        # Expose this independently of the broader package/period close blockers.
        package_posting_blocker="PACKAGE_CERTIFIED_POSTING_RECONCILIATION_REQUIRED"
    else:
        package_posting_blocker=None
    # The canonical refund audit date is distinct from the service date.
    # Missing audit dates are explicit unresolved facts, not estimated refunds.
    refunds=await conn.fetchrow(
        """WITH candidates AS (
             SELECT pay.id,pay."amountKgs",
               EXISTS(SELECT 1 FROM audit_logs a WHERE a."propertyId"=$1
                 AND a."resourceId"=pay.id::text AND a.action='CONFIRM_MANUAL_FULL_REFUND'
                 AND a.resource='Payment' AND a.source='PMS_MANUAL_REFUND' AND a.result='SUCCESS'
                 AND ((a."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE $4)::date BETWEEN $2 AND $3
               ) AS in_period,
               EXISTS(SELECT 1 FROM audit_logs a WHERE a."propertyId"=$1
                 AND a."resourceId"=pay.id::text AND a.action='CONFIRM_MANUAL_FULL_REFUND'
                 AND a.resource='Payment' AND a.source='PMS_MANUAL_REFUND' AND a.result='SUCCESS'
               ) AS dated
             FROM payments pay JOIN reservations r ON r.id=pay."reservationId"
             WHERE r."propertyId"=$1 AND pay.status='REFUNDED'
           ), evidence AS (
             SELECT x.*,EXISTS(SELECT 1 FROM owner_revenue_refund_bindings b
                JOIN owner_revenue_accounting_certifications c
                  ON c."propertyId"=b."propertyId" AND c.id=b."certificateId"
                WHERE b."propertyId"=$1 AND b."paymentId"=x.id
                  AND b."paymentId"=owner_revenue_refund_payment_id(b."propertyId",b."correctionEventId",c."reviewedById")
                  AND owner_revenue_certificate_current(c)
                  AND (owner_zero_revenue_certificate_current(c)
                       OR EXISTS(
                         SELECT 1 FROM owner_accounting_postings p
                         JOIN owner_accounting_journal_proposals q
                           ON q."propertyId"=p."propertyId" AND q.id=p."proposalId"
                         JOIN owner_revenue_source_events e
                           ON e."propertyId"=c."propertyId" AND e.id=c."sourceEventId"
                         WHERE p."propertyId"=c."propertyId" AND p.action='POST'
                           AND q."sourceType"='REVENUE_SOURCE' AND q."sourceId"=e.id
                           AND p."accountingDate"=e."serviceDate"
                           AND p."policyVersion"=c."policyVersion"
                           AND (NOT owner_package_source_requires_split(c."propertyId",c."sourceEventId")
                                OR owner_package_posting_lines_match(c."propertyId",p.id,c))
                           AND NOT EXISTS(SELECT 1 FROM owner_accounting_postings rev
                             WHERE rev."propertyId"=p."propertyId" AND rev."reversesId"=p.id
                               AND rev.action='REVERSE')
                       ))) AS verified
             FROM candidates x
           )
           SELECT count(*) FILTER(WHERE in_period)::int AS refund_payment_expected,
                  count(*) FILTER(WHERE in_period AND verified)::int AS refund_payment_verified,
                  count(*) FILTER(WHERE NOT dated)::int AS refund_undated_count,
                  COALESCE(sum("amountKgs") FILTER(WHERE in_period),0) AS refund_payment_expected_amount_kgs,
                  COALESCE(sum("amountKgs") FILTER(WHERE in_period AND verified),0) AS refund_payment_verified_amount_kgs,
                  COALESCE(sum("amountKgs") FILTER(WHERE in_period AND NOT verified),0) AS refund_payment_unverified_amount_kgs,
                  COALESCE(sum("amountKgs") FILTER(WHERE NOT dated),0) AS refund_undated_amount_kgs
           FROM evidence""",pid,from_date,to_date,tz)
    counts.update({key: int(value) if key.endswith("_amount_kgs") else value
                   for key,value in dict(refunds).items()})
    partial=await conn.fetchrow(
        """WITH evidence AS (
             SELECT x."amountKgs",EXISTS(
               SELECT 1 FROM owner_revenue_partial_refund_bindings b
               JOIN owner_revenue_accounting_certifications c
                 ON c."propertyId"=b."propertyId" AND c.id=b."certificateId"
               WHERE b."propertyId"=x."propertyId" AND b."partialRefundEventId"=x.id
                 AND b."partialRefundEventId"=owner_revenue_partial_refund_event_id(b."propertyId",b."correctionEventId",c."reviewedById")
                 AND owner_revenue_certificate_current(c)
                 AND (owner_zero_revenue_certificate_current(c) OR EXISTS(
                   SELECT 1 FROM owner_accounting_postings p
                   JOIN owner_accounting_journal_proposals q
                     ON q."propertyId"=p."propertyId" AND q.id=p."proposalId"
                   JOIN owner_revenue_source_events e
                     ON e."propertyId"=c."propertyId" AND e.id=c."sourceEventId"
                   WHERE p."propertyId"=c."propertyId" AND p.action='POST'
                     AND q."sourceType"='REVENUE_SOURCE' AND q."sourceId"=e.id
                     AND p."accountingDate"=e."serviceDate"
                     AND p."policyVersion"=c."policyVersion"
                     AND (NOT owner_package_source_requires_split(c."propertyId",c."sourceEventId")
                          OR owner_package_posting_lines_match(c."propertyId",p.id,c))
                     AND NOT EXISTS(SELECT 1 FROM owner_accounting_postings rev
                       WHERE rev."propertyId"=p."propertyId" AND rev."reversesId"=p.id
                         AND rev.action='REVERSE')
                 ))) AS verified
             FROM owner_partial_refund_events x WHERE x."propertyId"=$1
               AND (x."refundedAt" AT TIME ZONE $4)::date BETWEEN $2 AND $3
           )
           SELECT count(*)::int AS partial_refund_event_count,
                  COALESCE(sum("amountKgs"),0)::bigint AS partial_refund_amount_kgs,
                  count(*) FILTER(WHERE verified)::int AS partial_refund_verified_count,
                  COALESCE(sum("amountKgs") FILTER(WHERE verified),0)::bigint AS partial_refund_verified_amount_kgs,
                  count(*) FILTER(WHERE NOT verified)::int AS partial_refund_unverified_count,
                  COALESCE(sum("amountKgs") FILTER(WHERE NOT verified),0)::bigint AS partial_refund_unverified_amount_kgs
           FROM evidence""",
        pid,from_date,to_date,tz)
    counts.update(dict(partial))
    amounts=await conn.fetchrow(
        """SELECT count(*)::int AS posting_line_count,
                  COALESCE(sum(CASE WHEN l.side='CREDIT' THEN l."amountKgs" ELSE -l."amountKgs" END)
                   FILTER(WHERE l."accountCode" IN ('4100','4200','4300')),0) AS revenue,
                  COALESCE(sum(CASE WHEN l.side='DEBIT' THEN l."amountKgs" ELSE -l."amountKgs" END)
                   FILTER(WHERE l."accountCode" IN ('5100','5200')),0) AS expenses
           FROM owner_accounting_postings p JOIN owner_accounting_posting_lines l
             ON l."propertyId"=p."propertyId" AND l."postingId"=p.id
           WHERE p."propertyId"=$1 AND p."accountingDate" BETWEEN $2 AND $3""",
        pid,from_date,to_date)
    # Closing preparation: reconcile every journal entry, including reversals,
    # independently of the P&L account totals. Never net unbalanced entries
    # against one another, and never treat an empty journal as a closed period.
    journal_integrity=await conn.fetchrow(
        """WITH entries AS (
             SELECT p.id,p.action,
                    count(l."postingId") AS line_count,
                    COALESCE(sum(l."amountKgs") FILTER(WHERE l.side='DEBIT'),0) AS debit,
                    COALESCE(sum(l."amountKgs") FILTER(WHERE l.side='CREDIT'),0) AS credit,
                    count(*) FILTER(WHERE l."postingId" IS NOT NULL AND
                       (l.side NOT IN ('DEBIT','CREDIT') OR l."amountKgs"<=0 OR
                        l."accountCode" NOT IN ('1000','1100','1300','2100','2200',
                                                '4100','4200','4300','5100','5200'))) AS invalid_lines
             FROM owner_accounting_postings p
             LEFT JOIN owner_accounting_posting_lines l
               ON l."propertyId"=p."propertyId" AND l."postingId"=p.id
             WHERE p."propertyId"=$1 AND p."accountingDate" BETWEEN $2 AND $3
             GROUP BY p.id,p.action
           )
           SELECT count(*)::int AS posting_count,
                  count(*) FILTER(WHERE action='REVERSE')::int AS reversal_count,
                  count(*) FILTER(WHERE line_count<2 OR debit<=0 OR debit<>credit
                    OR invalid_lines>0)::int AS invalid_posting_count,
                  COALESCE(sum(debit),0) AS total_debit,
                  COALESCE(sum(credit),0) AS total_credit
           FROM entries""",pid,from_date,to_date)
    counts["period_journal_posting_count"]=journal_integrity["posting_count"]
    counts["period_journal_reversal_count"]=journal_integrity["reversal_count"]
    counts["period_journal_invalid_posting_count"]=journal_integrity["invalid_posting_count"]
    property_day=await conn.fetchval("SELECT owner_finance_property_day($1)",pid)
    period_elapsed=property_day is not None and to_date<property_day
    counts["cogs_expected"]=len(orders)
    counts["unmatched_approved_sources"]=len(set(by_key)-matched)
    counts["duplicate_revenue_source_keys"]=len(duplicate_keys)
    # A posting whose underlying approval was reversed or no longer has a
    # current certificate is not included in the source-driven coverage above.
    # Detect it separately so it cannot inflate a sealed ledger.
    counts["orphan_active_revenue_postings"]=await conn.fetchval(
        """SELECT count(*)::int
           FROM owner_accounting_postings p
           JOIN owner_accounting_journal_proposals q
             ON q."propertyId"=p."propertyId" AND q.id=p."proposalId"
           WHERE p."propertyId"=$1 AND p.action='POST'
             AND p."accountingDate" BETWEEN $2 AND $3
             AND q."sourceType"='REVENUE_SOURCE'
             AND NOT EXISTS(SELECT 1 FROM owner_accounting_postings r
                WHERE r."propertyId"=p."propertyId" AND r."reversesId"=p.id
                  AND r.action='REVERSE')
             AND NOT EXISTS(
               SELECT 1 FROM owner_revenue_source_events e
               JOIN owner_revenue_accounting_certifications c
                 ON c."propertyId"=e."propertyId" AND c."sourceEventId"=e.id
                 AND c."policyVersion"=p."policyVersion"
               WHERE e."propertyId"=p."propertyId" AND e.id=q."sourceId"
                 AND e.action='APPROVE_SOURCE' AND e."serviceDate"=p."accountingDate"
                 AND c."grossAmountKgs"=e."faceValueKgs"
                 AND owner_revenue_certificate_current(c)
                 AND NOT EXISTS(SELECT 1 FROM owner_revenue_source_events r
                   WHERE r."propertyId"=e."propertyId" AND r."reversesId"=e.id
                     AND r.action='REVERSE_SOURCE')
             )""",pid,from_date,to_date)
    blockers=[]
    for category in ("lodging","dining","other_service","expense","cogs"):
        if counts[category+"_expected"]!=counts[category+"_verified"]:
            blockers.append(category.upper()+"_SOURCE_COVERAGE_INCOMPLETE")
    if lodging["excluded_reservations_count"] or dining["excluded_orders_count"]:
        blockers.append("DELIVERED_SOURCE_QUALIFICATION_INCOMPLETE")
    if counts["unmatched_approved_sources"]:
        blockers.append("APPROVED_SOURCE_NOT_MATCHED_TO_DELIVERY")
    if counts["duplicate_revenue_source_keys"]:
        blockers.append("DUPLICATE_REVENUE_SOURCE_COVERAGE")
    if counts["orphan_active_revenue_postings"]:
        blockers.append("ACTIVE_REVENUE_POSTING_SOURCE_NOT_CURRENT")
    if counts["active_corrections"]:
        blockers.append("ACTIVE_CORRECTIONS_REQUIRE_ACCOUNTING_POLICY")
    if counts["other_service_expected"]!=counts["other_service_verified"] or dining["non_dining_undated_folio_count"]:
        blockers.append("OTHER_SERVICE_REVENUE_NOT_RECONCILED")
    # Match each in-period entitlement to its own certified night, not merely
    # to a balanced total for the reservation. Outside-period rights stay blocked.
    entitlement_proof=await conn.fetchrow(
        """WITH rights AS (
             SELECT d.id, m.id AS review_id,
                    (m."servedAdults"<m."entitledAdults" OR
                     m."servedChildren"<m."entitledChildren") AS partial,
                    EXISTS(
                      SELECT 1 FROM owner_revenue_correction_events x
                      JOIN owner_revenue_source_events e
                        ON e."propertyId"=x."propertyId" AND e.id=x."approvalId"
                      JOIN owner_revenue_accounting_certifications c
                        ON c."propertyId"=e."propertyId" AND c."sourceEventId"=e.id
                      JOIN owner_accounting_journal_proposals q
                        ON q."propertyId"=e."propertyId" AND q."sourceId"=e.id
                        AND q."sourceType"='REVENUE_SOURCE'
                      JOIN owner_accounting_postings p
                        ON p."propertyId"=q."propertyId" AND p."proposalId"=q.id
                      WHERE x."propertyId"=d."propertyId" AND x.id=m."correctionId"
                        AND e."sourceType"='ROOM_NIGHT' AND e."sourceId"=d."reservationId"
                        AND e."serviceDate"=d."serviceDate" AND e.action='APPROVE_SOURCE'
                        AND x.id=ANY(c."correctionEventIds")
                        AND m.id=ANY(c."packageDeliveryEventIds")
                        AND p.action='POST' AND p."accountingDate"=e."serviceDate"
                        AND p."policyVersion"=c."policyVersion"
                        AND NOT EXISTS(SELECT 1 FROM owner_revenue_source_events rev
                          WHERE rev."propertyId"=e."propertyId" AND rev."reversesId"=e.id)
                        AND NOT EXISTS(SELECT 1 FROM owner_accounting_postings rev
                          WHERE rev."propertyId"=p."propertyId" AND rev."reversesId"=p.id
                            AND rev.action='REVERSE')
                        AND owner_package_posting_lines_match(e."propertyId",p.id,c)
                    ) AS verified
             FROM dining_entitlements d
             LEFT JOIN owner_package_meal_delivery_current m
               ON m."propertyId"=d."propertyId" AND m."entitlementId"=d.id
             WHERE d."propertyId"=$1 AND d.status='ACTIVE'
               AND d."serviceDate" BETWEEN $2 AND $3
           )
           SELECT count(*) FILTER(WHERE verified)::int AS package_entitlement_verified_count,
                  count(*) FILTER(WHERE NOT verified)::int AS package_entitlement_unverified_count,
                  count(*) FILTER(WHERE partial AND NOT verified)::int AS package_partial_unverified_count
           FROM rights""",pid,from_date,to_date)
    counts.update(dict(entitlement_proof))
    package_verified=(
        counts["package_entitlement_outside_period_count"]==0
        and counts["package_entitlement_unverified_count"]==0
        and counts["package_posting_unverified_count"]==0
        and counts["package_document_source_count"]==counts["package_document_balanced_count"]
        and counts["package_document_source_count"]==counts["package_posting_expected_count"]
        and (not counts["package_entitlement_count"] or counts["package_posting_expected_count"]>0)
        and (not counts["package_split_evidence_count"] or counts["package_posting_expected_count"]>0)
    )
    if not package_verified:
        blockers.append("PACKAGE_DELIVERY_AND_VALUE_ALLOCATION_UNVERIFIED")
    if counts["package_partial_unverified_count"]:
        blockers.append("PACKAGE_PARTIAL_DELIVERY_VALUE_RECONCILIATION_REQUIRED")
    if package_posting_blocker:
        blockers.append(package_posting_blocker)
    if counts["partial_refund_unverified_count"]:
        blockers.append("PARTIAL_REFUND_LEDGER_RECONCILIATION_REQUIRED")
    if counts["refund_payment_expected"]!=counts["refund_payment_verified"] or counts["refund_undated_count"]:
        blockers.append("CASH_REFUND_RECONCILIATION_INCOMPLETE")
    if journal_integrity["invalid_posting_count"]:
        blockers.append("PERIOD_JOURNAL_ENTRY_INTEGRITY_FAILED")
    if not period_elapsed:
        blockers.append("PERIOD_NOT_ELAPSED")
    reconciliation_blockers=list(blockers)
    # Even a perfect match of these supported source categories does not prove
    # legal document contents, completeness of all operations, or a sealed period.
    blockers.extend(["INDEPENDENT_DOCUMENT_CONTENT_REVIEW_REQUIRED",
                     "FULL_PERIOD_POLICY_AND_CLOSE_NOT_VERIFIED"])
    return {"scope":"PROPERTY_SCOPED_READ_ONLY_PERIOD_DIAGNOSTIC",
            "counts":counts,"blockers":blockers,
            "package_split_documented_candidates_kgs":{
                component:str(Decimal(package_evidence[component]).quantize(Decimal("0.0001")))
                for component in ("lodging","dining","other")
            },
            "package_document_balance_kgs":{
                component:str(Decimal(package_balance[component]).quantize(Decimal("0.0001")))
                for component in ("unclassified","excess","documented_discount")
            },
            "package_allocation_verified":package_verified,
            "package_partial_delivery_adjustment_kgs":None,
            "period":{"from":from_date.isoformat(),"to":to_date.isoformat()},
            "period_close_preparation":{
                "status":"REVIEW_REQUIRED" if not reconciliation_blockers else "BLOCKED",
                "period_elapsed":period_elapsed,
                "journal_entries_balanced":journal_integrity["invalid_posting_count"]==0,
                "journal_total_debit_kgs":str(journal_integrity["total_debit"].quantize(Decimal("0.0001"))),
                "journal_total_credit_kgs":str(journal_integrity["total_credit"].quantize(Decimal("0.0001"))),
                "operational_reconciliation_blockers":reconciliation_blockers,
                "period_sealed":False,
            },
            "posted_ledger_subtotals":{
                "posting_line_count":amounts["posting_line_count"],
                "revenue_kgs":str(amounts["revenue"].quantize(Decimal("0.0001"))),
                "expense_cogs_kgs":str(amounts["expenses"].quantize(Decimal("0.0001"))),
                "contribution_kgs":str((amounts["revenue"]-amounts["expenses"]).quantize(Decimal("0.0001"))),
            },
            "period_completeness_verified":False,"recognized_profit_kgs":None,
            "currency":"KGS"}


@router.get("/period-coverage")
async def period_coverage_view(request:Request,from_date:date=Query(),to_date:date=Query(),
                               user=Depends(owner_only)):
    posting_guard()
    if from_date>to_date or (to_date-from_date).days>366:
        raise HTTPException(422,detail={"code":"ACCOUNTING_PERIOD_INVALID"})
    async with request.app.state.db.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            pid=await trusted_property_id(conn,user)
            tz=await conn.fetchval('SELECT timezone FROM properties WHERE id=$1',pid)
            if not tz:
                raise HTTPException(503,detail={"code":"PROPERTY_TIMEZONE_UNAVAILABLE"})
            return await period_coverage(conn,pid,from_date,to_date,tz)



class PeriodReview(PostingAction):
    from_date: date
    to_date: date


def period_review_view(row):
    snapshot=row["snapshot"]
    if isinstance(snapshot,str):
        snapshot=json.loads(snapshot)
    return {"id":str(row["id"]),"from_date":row["fromDate"].isoformat(),
            "to_date":row["toDate"].isoformat(),"reviewed_by_id":str(row["reviewedById"]),
            "created_at":row["createdAt"].isoformat(),"reason":row["reason"],
            "status":"REVIEW_SNAPSHOT_NOT_CLOSED","snapshot":snapshot}


@router.post("/period-reviews",status_code=201)
async def create_period_review(body:PeriodReview,request:Request,user=Depends(owner_only)):
    """Persist an immutable diagnostic snapshot; does not close the period."""
    posting_guard()
    if body.from_date>body.to_date or (body.to_date-body.from_date).days>366:
        raise HTTPException(422,detail={"code":"ACCOUNTING_PERIOD_INVALID"})
    async with request.app.state.db.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read"):
            pid=await trusted_property_id(conn,user)
            actor=uuid.UUID(str(user["id"]))
            prior=await conn.fetchrow(
                'SELECT * FROM owner_accounting_period_reviews WHERE "propertyId"=$1 AND id=$2',pid,body.id)
            if prior:
                if (prior["reviewedById"]!=actor or prior["fromDate"]!=body.from_date
                    or prior["toDate"]!=body.to_date or prior["reason"]!=body.reason):
                    raise HTTPException(409,detail={"code":"OWNER_PERIOD_REVIEW_CONFLICT"})
                return {**period_review_view(prior),"already_processed":True}
            tz=await conn.fetchval('SELECT timezone FROM properties WHERE id=$1',pid)
            if not tz:
                raise HTTPException(503,detail={"code":"PROPERTY_TIMEZONE_UNAVAILABLE"})
            day=await conn.fetchval("SELECT owner_finance_property_day($1)",pid)
            if day is None or body.to_date>=day:
                raise HTTPException(409,detail={"code":"PERIOD_NOT_ELAPSED"})
            snapshot=await period_coverage(conn,pid,body.from_date,body.to_date,tz)
            try:
                row=await conn.fetchrow(
                    """INSERT INTO owner_accounting_period_reviews
                       (id,"propertyId","reviewedById","fromDate","toDate",reason,snapshot)
                       VALUES($1,$2,$3,$4,$5,$6,$7::jsonb)
                       ON CONFLICT(id) DO NOTHING RETURNING *""",
                    body.id,pid,actor,body.from_date,body.to_date,body.reason,
                    json.dumps(snapshot))
            except (asyncpg.CheckViolationError,asyncpg.SerializationError) as exc:
                raise HTTPException(409,detail={"code":"OWNER_PERIOD_REVIEW_CONFLICT"}) from exc
            if row is None:
                raise HTTPException(409,detail={"code":"OWNER_PERIOD_REVIEW_CONFLICT"})
            return {**period_review_view(row),"already_processed":False}


@router.get("/period-reviews")
async def list_period_reviews(request:Request,from_date:date=Query(),to_date:date=Query(),
                              user=Depends(owner_only)):
    posting_guard()
    if from_date>to_date or (to_date-from_date).days>366:
        raise HTTPException(422,detail={"code":"ACCOUNTING_PERIOD_INVALID"})
    async with request.app.state.db.acquire() as conn:
        pid=await trusted_property_id(conn,user)
        rows=await conn.fetch(
            """SELECT * FROM owner_accounting_period_reviews
               WHERE "propertyId"=$1 AND "fromDate"=$2 AND "toDate"=$3
               ORDER BY "createdAt" DESC,id LIMIT 50""",pid,from_date,to_date)
        return {"items":[period_review_view(row) for row in rows],"period_sealed":False}


class PeriodClose(PostingAction):
    review_id: uuid.UUID
    document_completeness_attested: bool


def period_close_view(row):
    return {"id":str(row["id"]),"review_id":str(row["reviewId"]),
            "from_date":row["fromDate"].isoformat(),"to_date":row["toDate"].isoformat(),
            "closed_by_id":str(row["closedById"]),"created_at":row["createdAt"].isoformat(),
            "status":"POSTED_LEDGER_CLOSED","currency":"KGS",
            "closed_ledger_revenue_kgs":str(row["revenueKgs"]),
            "closed_ledger_expenses_kgs":str(row["expenseKgs"]),
            "closed_ledger_profit_kgs":str(row["profitKgs"]),
            "period_sealed":True,"scope":"POSTED_LEDGER_ONLY",
            "recognized_profit_kgs":None}


@router.post("/period-close",status_code=201)
async def close_period(body:PeriodClose,request:Request,user=Depends(owner_only)):
    """Seal the reviewed posted ledger, not unimplemented external accounting."""
    posting_guard()
    if body.document_completeness_attested is not True:
        raise HTTPException(422,detail={"code":"OWNER_PERIOD_DOCUMENT_ATTESTATION_REQUIRED"})
    async with request.app.state.db.acquire() as conn:
        async with conn.transaction():
            pid=await trusted_property_id(conn,user)
            actor=uuid.UUID(str(user["id"]))
            # The shared journal lock precedes the property lock used by posting
            # triggers. Use a fresh READ COMMITTED snapshot after acquiring it.
            await conn.execute("LOCK TABLE owner_accounting_postings, owner_accounting_posting_lines IN SHARE ROW EXCLUSIVE MODE")
            await conn.execute('SELECT id FROM properties WHERE id=$1 FOR UPDATE',pid)
            prior=await conn.fetchrow(
                'SELECT * FROM owner_accounting_period_closes WHERE "propertyId"=$1 AND id=$2',pid,body.id)
            if prior:
                if prior["reviewId"]!=body.review_id or prior["closedById"]!=actor or prior["reason"]!=body.reason:
                    raise HTTPException(409,detail={"code":"OWNER_PERIOD_CLOSE_CONFLICT"})
                return {**period_close_view(prior),"already_processed":True}
            review=await conn.fetchrow(
                'SELECT * FROM owner_accounting_period_reviews WHERE "propertyId"=$1 AND id=$2',pid,body.review_id)
            if not review:
                raise HTTPException(404,detail={"code":"OWNER_PERIOD_REVIEW_NOT_FOUND"})
            if review["reviewedById"]==actor:
                active_owners=await conn.fetchval(
                    """SELECT count(*) FROM staff_users WHERE "propertyId"=$1
                       AND role='OWNER' AND "isActive" """,pid)
                if active_owners!=1:
                    raise HTTPException(409,detail={"code":"OWNER_PERIOD_INDEPENDENT_REVIEW_REQUIRED"})
            tz=await conn.fetchval('SELECT timezone FROM properties WHERE id=$1',pid)
            if not tz:
                raise HTTPException(503,detail={"code":"PROPERTY_TIMEZONE_UNAVAILABLE"})
            # Compare the full live diagnostic, not only its monetary totals.
            saved=period_review_view(review)["snapshot"]
            fresh=await period_coverage(conn,pid,review["fromDate"],review["toDate"],tz)
            if fresh!=saved or fresh["period_close_preparation"]["operational_reconciliation_blockers"]:
                raise HTTPException(409,detail={"code":"OWNER_PERIOD_RECONCILIATION_CHANGED",
                    "blockers":fresh["period_close_preparation"]["operational_reconciliation_blockers"]})
            totals=fresh["posted_ledger_subtotals"]
            try:
                row=await conn.fetchrow(
                    """INSERT INTO owner_accounting_period_closes
                       (id,"propertyId","reviewId","closedById","fromDate","toDate",reason,"revenueKgs","expenseKgs")
                       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *""",
                    body.id,pid,body.review_id,actor,review["fromDate"],review["toDate"],body.reason,
                    Decimal(totals["revenue_kgs"]),Decimal(totals["expense_cogs_kgs"]))
            except (asyncpg.CheckViolationError,asyncpg.UniqueViolationError) as exc:
                raise HTTPException(409,detail={"code":"OWNER_PERIOD_CLOSE_CONFLICT"}) from exc
            return {**period_close_view(row),"already_processed":False}


@router.get("/period-close")
async def list_closed_periods(request:Request,user=Depends(owner_only)):
    posting_guard()
    async with request.app.state.db.acquire() as conn:
        pid=await trusted_property_id(conn,user)
        rows=await conn.fetch(
            """SELECT * FROM owner_accounting_period_closes WHERE "propertyId"=$1
               ORDER BY "toDate" DESC,id LIMIT 100""",pid)
        return {"items":[period_close_view(row) for row in rows]}


class PartialRefundReview(PostingAction):
    reservation_id: uuid.UUID
    payment_id: uuid.UUID
    evidence_document_id: uuid.UUID
    amount_kgs: int=Field(gt=0,le=2147483647,strict=True)
    refunded_at: datetime
    external_refund_already_completed: bool

    @field_validator("refunded_at")
    @classmethod
    def aware_refund_timestamp(cls,v):
        if v.tzinfo is None or v.utcoffset() is None:
            raise ValueError("Refund timestamp must contain a timezone")
        return v.astimezone(timezone.utc)


def partial_refund_review_enabled():
    return posting_enabled() and os.getenv("MARINA_PARTIAL_REFUND_REVIEW_QA_ENABLED")=="true"


def partial_refund_review_guard():
    posting_guard()
    if os.getenv("MARINA_PARTIAL_REFUND_REVIEW_QA_ENABLED")!="true":
        raise HTTPException(503,detail={"code":"PARTIAL_REFUND_REVIEW_QA_DISABLED"})


@router.post("/partial-refunds",status_code=201)
async def review_partial_refund(body:PartialRefundReview,request:Request,user=Depends(owner_only)):
    """Record external cash evidence only in explicitly enabled accounting QA.

    The authenticated OWNER is the reviewer. The original immutable document
    uploader is the evidence maker; neither identity can be supplied by a
    client. No payment processor or payout service is called.
    """
    partial_refund_review_guard()
    if body.external_refund_already_completed is not True:
        raise HTTPException(422,detail={"code":"EXTERNAL_REFUND_EVIDENCE_REQUIRED"})
    async with request.app.state.db.acquire() as conn:
        try:
            async with conn.transaction():
                pid=await trusted_property_id(conn,user)
                reviewer=uuid.UUID(str(user["id"]))
                doc=await conn.fetchrow(
                    """SELECT id,"documentReference","uploadedById"
                       FROM owner_revenue_evidence_documents
                       WHERE "propertyId"=$1 AND id=$2""",pid,body.evidence_document_id)
                if not doc or doc["uploadedById"]==reviewer:
                    raise HTTPException(409,detail={"code":"PARTIAL_REFUND_INDEPENDENT_DOCUMENT_REQUIRED"})
                if not await conn.fetchval(
                    'SELECT EXISTS(SELECT 1 FROM staff_users WHERE "propertyId"=$1 AND id=$2 AND role=\'OWNER\' AND "isActive")',
                    pid,reviewer):
                    raise HTTPException(403,detail={"code":"PARTIAL_REFUND_OWNER_REQUIRED"})
                reservation=await conn.fetchrow(
                    'SELECT id FROM reservations WHERE "propertyId"=$1 AND id=$2 FOR UPDATE',pid,body.reservation_id)
                if not reservation:
                    raise HTTPException(404,detail={"code":"RESERVATION_NOT_FOUND"})
                reference=doc["documentReference"]
                await lock_keys(conn,"partial-refund-event:"+str(body.id))
                # Use the same lock namespace as legacy full refund confirmation.
                await conn.execute("SELECT pg_advisory_xact_lock(hashtextextended($1,0))",
                                   "marina-manual-full-refund:"+reference)
                pay=await conn.fetchrow(
                    'SELECT id FROM payments WHERE id=$1 AND "reservationId"=$2 FOR UPDATE',
                    body.payment_id,body.reservation_id)
                if not pay:
                    raise HTTPException(404,detail={"code":"PAYMENT_NOT_FOUND"})
                prior=await conn.fetchrow('SELECT * FROM owner_partial_refund_events WHERE id=$1',body.id)
                if prior:
                    if (prior["propertyId"]!=pid or prior["paymentId"]!=body.payment_id
                        or prior["reservationId"]!=body.reservation_id
                        or prior["evidenceDocumentId"]!=body.evidence_document_id
                        or prior["reviewedById"]!=reviewer or prior["amountKgs"]!=body.amount_kgs
                        or prior["refundedAt"]!=body.refunded_at or prior["reason"]!=body.reason):
                        raise HTTPException(409,detail={"code":"PARTIAL_REFUND_ID_CONFLICT"})
                    repeated=True
                else:
                    if await conn.fetchval(
                        """SELECT EXISTS(SELECT 1 FROM audit_logs
                           WHERE action='CONFIRM_MANUAL_FULL_REFUND'
                             AND "afterJson"->>'evidence_reference'=$1)""",reference):
                        raise HTTPException(409,detail={"code":"REFUND_EVIDENCE_REFERENCE_REUSED"})
                    await conn.execute("SELECT set_config('marina.partial_refund_evidence_qa','on',true)")
                    await conn.execute(
                        """INSERT INTO owner_partial_refund_events
                          (id,"propertyId","paymentId","reservationId","amountKgs","refundedAt",
                           "evidenceDocumentId","evidenceReference","recordedById","reviewedById",reason)
                          VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)""",
                        body.id,pid,body.payment_id,body.reservation_id,body.amount_kgs,body.refunded_at,
                        body.evidence_document_id,reference,doc["uploadedById"],reviewer,body.reason)
                    # Notify CRM consumers that the retained amount changed.
                    await conn.execute('UPDATE payments SET "updatedAt"=now() WHERE id=$1',body.payment_id)
                    await conn.execute(
                        """INSERT INTO audit_logs
                           (id,"propertyId","actorType","actorId",action,resource,"resourceId",
                            source,result,"afterJson","createdAt")
                           VALUES($1,$2,'STAFF',$3,'REVIEW_PARTIAL_REFUND','Payment',$4,
                            'PMS_MANUAL_REFUND','SUCCESS',
                            jsonb_build_object('refund_id',$5::text,'amount_kgs',$6::int,
                              'evidence_reference',$7::text,'funds_sent_by_platform',false),now())""",
                        uuid.uuid4(),pid,str(reviewer),str(body.payment_id),str(body.id),body.amount_kgs,reference)
                    repeated=False
                balance=await conn.fetchrow(
                    """SELECT "originalAmountKgs","refundedKgs","remainingReceivedKgs"
                       FROM owner_reservation_payment_balances WHERE "propertyId"=$1 AND "paymentId"=$2""",
                    pid,body.payment_id)
                return {"id":str(body.id),"payment_id":str(body.payment_id),
                        "already_processed":repeated,"currency":"KGS",
                        "original_amount_kgs":int(balance["originalAmountKgs"]),
                        "refunded_kgs":int(balance["refundedKgs"]),
                        "remaining_received_kgs":int(balance["remainingReceivedKgs"]),
                        "refund_executed_by_platform":False,"recognized_profit_kgs":None}
        except (asyncpg.CheckViolationError,asyncpg.UniqueViolationError) as exc:
            raise HTTPException(409,detail={"code":"PARTIAL_REFUND_EVIDENCE_CONFLICT"}) from exc


# Included-meal delivery evidence uses the existing immutable correction and
# uploaded document, not a new invoice or cash movement. Only accounting QA
# can create/reverse evidence while recognition policy is incomplete.
class PackageMealDeliveryReview(PostingAction):
    entitlement_id: uuid.UUID
    correction_id: uuid.UUID
    evidence_document_id: uuid.UUID
    served_adults: int=Field(ge=0,le=50,strict=True)
    served_children: int=Field(ge=0,le=50,strict=True)
    actual_delivery_document_reviewed: bool


def package_delivery_view(row,replay=False):
    return {"id":str(row["id"]),"action":row["action"],
            "entitlement_id":str(row["entitlementId"]),
            "correction_id":str(row["correctionId"]),
            "evidence_document_id":str(row["documentId"]),
            "reverses_id":str(row["reversesId"]) if row["reversesId"] else None,
            "service_date":row["serviceDate"].isoformat(),"meal_type":row["mealType"],
            "served_adults":row["servedAdults"],"served_children":row["servedChildren"],
            "entitled_adults":row["entitledAdults"],"entitled_children":row["entitledChildren"],
            "documented_component_value_kgs":str(row["amountKgs"]),
            "missing_adult_portions":row["entitledAdults"]-row["servedAdults"],
            "missing_child_portions":row["entitledChildren"]-row["servedChildren"],
            "delivery_review_status":("REVERSED" if row["action"]=="REVERSE" else
                "FULL" if row["servedAdults"]==row["entitledAdults"] and row["servedChildren"]==row["entitledChildren"] else "PARTIAL"),
            "partial_delivery_adjustment_kgs":None,
            "reviewed_by_id":str(row["reviewedById"]),"reason":row["reason"],
            "created_at":row["createdAt"].isoformat(),
            "already_processed":replay,"accounting_posted":False,
            "recognized_profit_kgs":None,"currency":"KGS"}


@router.post("/package-meal-deliveries",status_code=201)
async def review_package_meal_delivery(body:PackageMealDeliveryReview,request:Request,user=Depends(owner_only)):
    posting_guard()
    if body.actual_delivery_document_reviewed is not True or body.served_adults+body.served_children==0:
        raise HTTPException(422,detail={"code":"PACKAGE_DELIVERY_DOCUMENT_REVIEW_REQUIRED"})
    async with request.app.state.db.acquire() as conn:
        try:
            async with conn.transaction():
                pid=await trusted_property_id(conn,user)
                actor=uuid.UUID(str(user["id"]))
                await lock_keys(conn,"package-delivery-event:"+str(body.id))
                old=await conn.fetchrow('SELECT * FROM owner_package_meal_delivery_events WHERE id=$1',body.id)
                if old:
                    if (old["propertyId"]!=pid or old["action"]!="RECORD"
                        or old["entitlementId"]!=body.entitlement_id or old["correctionId"]!=body.correction_id
                        or old["documentId"]!=body.evidence_document_id or old["reviewedById"]!=actor
                        or old["servedAdults"]!=body.served_adults or old["servedChildren"]!=body.served_children
                        or old["reason"]!=body.reason):
                        raise HTTPException(409,detail={"code":"PACKAGE_DELIVERY_ID_CONFLICT"})
                    return package_delivery_view(old,True)
                # All monetary value and entitlement snapshots are derived
                # from this property's records. The database trigger verifies
                # identity, document hash, independence and delivery date.
                row=await conn.fetchrow(
                    """INSERT INTO owner_package_meal_delivery_events
                       (id,"propertyId","entitlementId","correctionId","documentId",action,
                        "reviewedById","servedAdults","servedChildren","entitledAdults","entitledChildren",
                        "serviceDate","mealType","amountKgs",reason)
                       SELECT $1,$2,e.id,c.id,$5,'RECORD',$6,$7,$8,e."adultPortions",e."childPortions",
                              e."serviceDate",e."mealType",c."amountKgs",$9
                       FROM dining_entitlements e CROSS JOIN owner_revenue_correction_events c
                       WHERE e."propertyId"=$2 AND e.id=$3 AND c."propertyId"=$2 AND c.id=$4
                       RETURNING *""",
                    body.id,pid,body.entitlement_id,body.correction_id,body.evidence_document_id,
                    actor,body.served_adults,body.served_children,body.reason)
                if not row:
                    raise HTTPException(404,detail={"code":"PACKAGE_DELIVERY_SOURCE_NOT_FOUND"})
                return package_delivery_view(row)
        except (asyncpg.CheckViolationError,asyncpg.UniqueViolationError,asyncpg.ForeignKeyViolationError) as exc:
            raise HTTPException(409,detail={"code":"PACKAGE_DELIVERY_EVIDENCE_CONFLICT"}) from exc


@router.post("/package-meal-deliveries/{event_id}/reverse",status_code=201)
async def reverse_package_meal_delivery(event_id:uuid.UUID,body:PostingAction,request:Request,user=Depends(owner_only)):
    posting_guard()
    async with request.app.state.db.acquire() as conn:
        try:
            async with conn.transaction():
                pid=await trusted_property_id(conn,user)
                actor=uuid.UUID(str(user["id"]))
                await lock_keys(conn,"package-delivery-event:"+str(body.id))
                old=await conn.fetchrow('SELECT * FROM owner_package_meal_delivery_events WHERE id=$1',body.id)
                if old:
                    if (old["propertyId"]!=pid or old["action"]!="REVERSE"
                        or old["reversesId"]!=event_id or old["reviewedById"]!=actor or old["reason"]!=body.reason):
                        raise HTTPException(409,detail={"code":"PACKAGE_DELIVERY_ID_CONFLICT"})
                    return package_delivery_view(old,True)
                row=await conn.fetchrow(
                    """INSERT INTO owner_package_meal_delivery_events
                       (id,"propertyId","entitlementId","correctionId","documentId",action,"reversesId",
                        "reviewedById","servedAdults","servedChildren","entitledAdults","entitledChildren",
                        "serviceDate","mealType","amountKgs",reason)
                       SELECT $1,"propertyId","entitlementId","correctionId","documentId",'REVERSE',id,
                              $4,"servedAdults","servedChildren","entitledAdults","entitledChildren",
                              "serviceDate","mealType","amountKgs",$5
                       FROM owner_package_meal_delivery_events
                       WHERE "propertyId"=$2 AND id=$3 AND action='RECORD' RETURNING *""",
                    body.id,pid,event_id,actor,body.reason)
                if not row:
                    raise HTTPException(404,detail={"code":"PACKAGE_DELIVERY_SOURCE_NOT_FOUND"})
                return package_delivery_view(row)
        except (asyncpg.CheckViolationError,asyncpg.UniqueViolationError,asyncpg.ForeignKeyViolationError) as exc:
            raise HTTPException(409,detail={"code":"PACKAGE_DELIVERY_EVIDENCE_CONFLICT"}) from exc


@router.get("/package-meal-deliveries")
async def list_package_meal_deliveries(request:Request,from_date:date=Query(),to_date:date=Query(),
                                      user=Depends(owner_only)):
    posting_guard()
    if from_date>to_date or (to_date-from_date).days>366:
        raise HTTPException(422,detail={"code":"ACCOUNTING_PERIOD_INVALID"})
    async with request.app.state.db.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            pid=await trusted_property_id(conn,user)
            rows=await conn.fetch(
                """SELECT e.*,EXISTS(SELECT 1 FROM owner_package_meal_delivery_current c
                       WHERE c."propertyId"=e."propertyId" AND c.id=e.id) AS current
                   FROM owner_package_meal_delivery_events e
                   WHERE e."propertyId"=$1 AND e."serviceDate" BETWEEN $2 AND $3
                   ORDER BY e."serviceDate",e."createdAt",e.id LIMIT 501""",pid,from_date,to_date)
            return {"items":[{**package_delivery_view(r),"current":r["current"]} for r in rows[:500]],
                    "truncated":len(rows)>500,"scope":"OWNER_ONLY_PROPERTY_SCOPED",
                    "accounting_posted":False,"recognized_profit_kgs":None}

@router.get("/package-posting-preview/{source_event_id}")
async def package_posting_preview(source_event_id:uuid.UUID,request:Request,user=Depends(owner_only)):
    """Read-only preview from the same SQL proof used by certificate/posting guards."""
    posting_guard()
    async with request.app.state.db.acquire() as conn:
        async with conn.transaction(isolation="repeatable_read",readonly=True):
            pid=await trusted_property_id(conn,user)
            actor=uuid.UUID(str(user["id"]))
            source=await conn.fetchrow(
                """SELECT e."serviceDate",e."faceValueKgs"
                   FROM owner_revenue_source_events e
                   WHERE e."propertyId"=$1 AND e.id=$2 AND e.action='APPROVE_SOURCE'
                     AND e."sourceType"='ROOM_NIGHT'
                     AND NOT EXISTS(SELECT 1 FROM owner_revenue_source_events r
                       WHERE r."propertyId"=e."propertyId" AND r."reversesId"=e.id)""",pid,source_event_id)
            if not source:
                raise HTTPException(404,detail={"code":"PACKAGE_SOURCE_NOT_FOUND"})
            ids=await conn.fetchval("SELECT owner_active_revenue_correction_ids($1,$2)",pid,source_event_id)
            docs=await conn.fetch(
                """SELECT DISTINCT "evidenceDocumentId" AS id FROM owner_revenue_correction_events
                   WHERE "propertyId"=$1 AND "approvalId"=$2 AND id=ANY($3::uuid[])
                     AND kind='TAX_COMPONENT' AND "evidenceDocumentId" IS NOT NULL""",pid,source_event_id,ids)
            doc=docs[0]["id"] if len(docs)==1 else None
            values=await conn.fetchval("SELECT owner_package_split_values($1,$2,$3,$4,$5)",
                 pid,source_event_id,doc,actor,ids) if doc else None
            active=await conn.fetchval("SELECT owner_revenue_has_active_posting($1,$2)",pid,source_event_id)
            blockers=[] if values is not None else ["PACKAGE_DELIVERY_DOCUMENT_OR_ALLOCATION_UNVERIFIED"]
            if active:
                blockers.append("PACKAGE_EXISTING_POSTING_REQUIRES_REVERSAL")
            return {"source_event_id":str(source_event_id),"service_date":source["serviceDate"].isoformat(),
                    "source_face_value_kgs":str(source["faceValueKgs"]),
                    "scope":"PROPERTY_SCOPED_PACKAGE_DOCUMENTARY_PREVIEW",
                    "policy_version":PACKAGE_POLICY,"candidate_lines":package_lines(values) if not blockers else [],
                    "correction_event_ids":[str(i) for i in ids],
                    "evidence_document_id":str(doc) if doc else None,
                    "tax_amount_kgs":str(values[2]) if values is not None else None,
                    "reduction_amount_kgs":str(source["faceValueKgs"]-values[3]) if values is not None else None,
                    "reduction_basis":("ADDITIONAL_TO_APPROVED_FACE"
                        if values is not None and source["faceValueKgs"]>values[3] else None),
                    "documentary_blockers":blockers,
                    "posting_blockers":["INDEPENDENT_CERTIFICATION_AND_APPROVED_PROPOSAL_REQUIRED"],
                    "posting_allowed":False,"accounting_posted":False,
                    "recognized_profit_kgs":None,"currency":"KGS"}
