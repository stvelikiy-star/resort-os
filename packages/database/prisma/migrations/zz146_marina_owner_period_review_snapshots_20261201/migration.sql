-- Immutable OWNER period review snapshots, not closed periods.
CREATE TABLE owner_accounting_period_reviews (
 id uuid PRIMARY KEY,
 "propertyId" uuid NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
 "reviewedById" uuid NOT NULL REFERENCES staff_users(id) ON DELETE RESTRICT,
 "fromDate" date NOT NULL,
 "toDate" date NOT NULL,
 reason text NOT NULL,
 snapshot jsonb NOT NULL,
 "createdAt" timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT owner_period_review_dates_check CHECK ("toDate"-"fromDate" BETWEEN 0 AND 366),
 CONSTRAINT owner_period_review_reason_check CHECK (length(btrim(reason)) BETWEEN 8 AND 500),
 CONSTRAINT owner_period_review_snapshot_check CHECK (
   jsonb_typeof(snapshot)='object'
   AND (snapshot->>'period_completeness_verified') IS NOT DISTINCT FROM 'false'
   AND (snapshot->'recognized_profit_kgs') IS NOT DISTINCT FROM 'null'::jsonb
   AND (snapshot->'period_close_preparation'->>'period_sealed') IS NOT DISTINCT FROM 'false'
   AND (snapshot->'period'->>'from') IS NOT DISTINCT FROM to_char("fromDate",'YYYY-MM-DD')
   AND (snapshot->'period'->>'to') IS NOT DISTINCT FROM to_char("toDate",'YYYY-MM-DD'))
);
CREATE INDEX owner_accounting_period_reviews_tenant_idx
 ON owner_accounting_period_reviews("propertyId","fromDate","toDate","createdAt");
CREATE TRIGGER owner_accounting_period_reviews_immutable
 BEFORE UPDATE OR DELETE ON owner_accounting_period_reviews
 FOR EACH ROW EXECUTE FUNCTION reject_owner_accounting_journal_mutation();
CREATE FUNCTION owner_guard_period_review_insert() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM staff_users u WHERE u.id=NEW."reviewedById"
   AND u."propertyId"=NEW."propertyId" AND u.role='OWNER' AND u."isActive")
 OR owner_finance_property_day(NEW."propertyId") IS NULL
 OR NEW."toDate">=owner_finance_property_day(NEW."propertyId")
 THEN RAISE EXCEPTION 'OWNER_PERIOD_REVIEW_INVALID' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER owner_accounting_period_reviews_guard
 BEFORE INSERT ON owner_accounting_period_reviews
 FOR EACH ROW EXECUTE FUNCTION owner_guard_period_review_insert();
