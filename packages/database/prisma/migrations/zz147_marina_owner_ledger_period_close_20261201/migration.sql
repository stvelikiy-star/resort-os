-- Seal the reconciled posted journal; operational completeness is a separate
-- OWNER attestation. No historic rows are modified, and no automatic cash writes.
CREATE TABLE owner_accounting_period_closes (
 id uuid PRIMARY KEY,
 "propertyId" uuid NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
 "reviewId" uuid NOT NULL UNIQUE REFERENCES owner_accounting_period_reviews(id) ON DELETE RESTRICT,
 "closedById" uuid NOT NULL REFERENCES staff_users(id) ON DELETE RESTRICT,
 "fromDate" date NOT NULL,
 "toDate" date NOT NULL,
 reason text NOT NULL,
 "revenueKgs" numeric(24,4) NOT NULL,
 "expenseKgs" numeric(24,4) NOT NULL,
 "profitKgs" numeric(24,4) GENERATED ALWAYS AS ("revenueKgs"-"expenseKgs") STORED,
 "createdAt" timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT owner_period_close_dates_check CHECK ("toDate"-"fromDate" BETWEEN 0 AND 366),
 CONSTRAINT owner_period_close_reason_check CHECK (length(btrim(reason)) BETWEEN 8 AND 500)
);
CREATE INDEX owner_period_close_scope_idx ON owner_accounting_period_closes("propertyId","fromDate","toDate");
CREATE TRIGGER owner_period_close_immutable BEFORE UPDATE OR DELETE ON owner_accounting_period_closes
 FOR EACH ROW EXECUTE FUNCTION reject_owner_accounting_journal_mutation();
-- Serialize period close and journal writes by locking the property row.
-- A close transaction additionally takes table SHARE locks before its fresh
-- reconciliation, so source writes cannot race the diagnostic snapshot.
CREATE FUNCTION owner_guard_ledger_period_write() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE d date;
BEGIN
 PERFORM 1 FROM properties WHERE id=NEW."propertyId" FOR UPDATE;
 IF TG_TABLE_NAME='owner_accounting_postings' THEN
   d:=NEW."accountingDate";
 ELSE
   SELECT "accountingDate" INTO d FROM owner_accounting_postings
    WHERE "propertyId"=NEW."propertyId" AND id=NEW."postingId";
 END IF;
 IF EXISTS(SELECT 1 FROM owner_accounting_period_closes c WHERE c."propertyId"=NEW."propertyId"
    AND d BETWEEN c."fromDate" AND c."toDate")
 THEN RAISE EXCEPTION 'OWNER_LEDGER_PERIOD_CLOSED' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER aa_owner_ledger_period_post_guard BEFORE INSERT ON owner_accounting_postings
 FOR EACH ROW EXECUTE FUNCTION owner_guard_ledger_period_write();
CREATE TRIGGER aa_owner_ledger_period_line_guard BEFORE INSERT ON owner_accounting_posting_lines
 FOR EACH ROW EXECUTE FUNCTION owner_guard_ledger_period_write();
CREATE FUNCTION owner_guard_period_close_insert() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE r owner_accounting_period_reviews%ROWTYPE; totals record;
BEGIN
 PERFORM 1 FROM properties WHERE id=NEW."propertyId" FOR UPDATE;
 SELECT * INTO r FROM owner_accounting_period_reviews WHERE id=NEW."reviewId"
  AND "propertyId"=NEW."propertyId";
 IF NOT FOUND OR r."fromDate"<>NEW."fromDate" OR r."toDate"<>NEW."toDate"
 OR r."reviewedById"=NEW."closedById"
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
CREATE TRIGGER owner_period_close_guard BEFORE INSERT ON owner_accounting_period_closes
 FOR EACH ROW EXECUTE FUNCTION owner_guard_period_close_insert();
