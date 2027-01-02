-- Permit explicit self-attestation only for the sole active OWNER of the property.
-- Preserve all existing immutable close, role, date, overlap and totals checks.
CREATE OR REPLACE FUNCTION owner_guard_period_close_insert() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE r owner_accounting_period_reviews%ROWTYPE; totals record;
BEGIN
 PERFORM 1 FROM properties WHERE id=NEW."propertyId" FOR UPDATE;
 SELECT * INTO r FROM owner_accounting_period_reviews WHERE id=NEW."reviewId"
  AND "propertyId"=NEW."propertyId";
 IF NOT FOUND OR r."fromDate"<>NEW."fromDate" OR r."toDate"<>NEW."toDate"
 OR (r."reviewedById"=NEW."closedById" AND
    (SELECT count(*) FROM staff_users u WHERE u."propertyId"=NEW."propertyId" AND u.role='OWNER' AND u."isActive") <> 1)
 OR NOT EXISTS(SELECT 1 FROM staff_users u WHERE u.id=NEW."closedById" AND u."propertyId"=NEW."propertyId"
   AND u.role='OWNER' AND u."isActive")
 OR owner_finance_property_day(NEW."propertyId") IS NULL
 OR NEW."toDate">=owner_finance_property_day(NEW."propertyId")
 OR r.snapshot->'period_close_preparation'->'operational_reconciliation_blockers' IS DISTINCT FROM '[]'::jsonb
 OR EXISTS(SELECT 1 FROM owner_accounting_period_closes c WHERE c."propertyId"=NEW."propertyId"
   AND c."fromDate"<=NEW."toDate" AND c."toDate">=NEW."fromDate")
 THEN RAISE EXCEPTION 'OWNER_PERIOD_CLOSE_INVALID' USING ERRCODE='23514'; END IF;
 SELECT COALESCE(sum(CASE WHEN l.side='CREDIT' THEN l."amountKgs" ELSE -l."amountKgs" END)
   FILTER(WHERE l."accountCode" IN ('4100','4200','4300')),0) AS revenue,
   COALESCE(sum(CASE WHEN l.side='DEBIT' THEN l."amountKgs" ELSE -l."amountKgs" END)
   FILTER(WHERE l."accountCode" IN ('5100','5200')),0) AS expenses INTO totals
 FROM owner_accounting_postings p JOIN owner_accounting_posting_lines l
   ON l."propertyId"=p."propertyId" AND l."postingId"=p.id
 WHERE p."propertyId"=NEW."propertyId" AND p."accountingDate" BETWEEN NEW."fromDate" AND NEW."toDate";
 IF totals.revenue IS DISTINCT FROM NEW."revenueKgs" OR totals.expenses IS DISTINCT FROM NEW."expenseKgs"
 OR totals.revenue IS DISTINCT FROM (r.snapshot->'posted_ledger_subtotals'->>'revenue_kgs')::numeric
 OR totals.expenses IS DISTINCT FROM (r.snapshot->'posted_ledger_subtotals'->>'expense_cogs_kgs')::numeric
 THEN RAISE EXCEPTION 'OWNER_PERIOD_CLOSE_TOTALS_CHANGED' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END; $$;
