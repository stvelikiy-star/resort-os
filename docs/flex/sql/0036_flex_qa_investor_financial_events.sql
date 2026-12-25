-- FLEX QA investment journal; no actual receipts or payouts.
BEGIN;
CREATE TABLE flex_qa_investor_financial_events (
 plan_id uuid NOT NULL,
 investor_id uuid NOT NULL,
 revision integer NOT NULL CHECK(revision BETWEEN 1 AND 1000),
 action text NOT NULL CHECK(action IN ('TEST_CONTRIBUTION','MONTHLY_REVENUE','TEST_PAYOUT')),
 amount numeric(18,2) NOT NULL CHECK(amount>=0),
 month_start date,
 reference text NOT NULL CHECK(length(btrim(reference)) BETWEEN 1 AND 500),
 created_by text NOT NULL CHECK(length(btrim(created_by)) BETWEEN 2 AND 180),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(plan_id,revision),
 FOREIGN KEY(plan_id,investor_id) REFERENCES flex_qa_investor_plans(id,investor_id),
 CHECK((action='TEST_CONTRIBUTION' AND month_start IS NULL AND amount>0) OR
 (action IN ('MONTHLY_REVENUE','TEST_PAYOUT') AND month_start IS NOT NULL AND extract(day from month_start)=1
 AND (action='MONTHLY_REVENUE' OR amount>0)))
);
CREATE UNIQUE INDEX flex_qa_investor_one_contribution ON flex_qa_investor_financial_events(plan_id) WHERE action='TEST_CONTRIBUTION';
CREATE UNIQUE INDEX flex_qa_investor_one_monthly_revenue ON flex_qa_investor_financial_events(plan_id,month_start) WHERE action='MONTHLY_REVENUE';
ALTER TABLE flex_qa_investor_financial_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE flex_qa_investor_financial_events FORCE ROW LEVEL SECURITY;
CREATE TRIGGER flex_qa_investor_financial_immutable BEFORE UPDATE OR DELETE ON flex_qa_investor_financial_events
 FOR EACH ROW EXECUTE FUNCTION flex_reject_history_rewrite();
GRANT SELECT,INSERT ON flex_qa_investor_financial_events TO flex_catalog_draft_writer;
CREATE POLICY flex_qa_investor_financial_admin_read ON flex_qa_investor_financial_events FOR SELECT TO flex_catalog_draft_writer USING(true);
CREATE POLICY flex_qa_investor_financial_admin_append ON flex_qa_investor_financial_events FOR INSERT TO flex_catalog_draft_writer
 WITH CHECK(created_by=NULLIF(current_setting('flex.actor_subject_id',true),''));
GRANT SELECT(plan_id,investor_id,revision,action,amount,month_start,reference,created_at) ON flex_qa_investor_financial_events TO flex_investor_statement_reader;
CREATE POLICY flex_qa_investor_financial_own ON flex_qa_investor_financial_events FOR SELECT TO flex_investor_statement_reader
 USING(investor_id=NULLIF(current_setting('flex.authorized_investor_id',true),'')::uuid);
COMMIT;
