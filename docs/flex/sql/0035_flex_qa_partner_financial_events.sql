-- Individual partner QA financial journal, separate from cash and contractual liabilities.
BEGIN;
CREATE TABLE flex_qa_partner_financial_events (
 proposal_id uuid NOT NULL REFERENCES flex_qa_partner_proposals(id),
 revision integer NOT NULL CHECK(revision>0),
 action text NOT NULL CHECK(action IN ('ACCRUAL','REVERSAL','TEST_PAYOUT')),
 amount numeric(18,2) NOT NULL CHECK(amount>0),
 basis text NOT NULL CHECK(length(btrim(basis)) BETWEEN 1 AND 500),
 source_revision integer,
 created_by text NOT NULL CHECK(length(btrim(created_by)) BETWEEN 2 AND 180),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(proposal_id,revision),
 FOREIGN KEY(proposal_id,source_revision) REFERENCES flex_qa_partner_financial_events(proposal_id,revision),
 CHECK((action='REVERSAL' AND source_revision IS NOT NULL AND source_revision<revision)
 OR (action<>'REVERSAL' AND source_revision IS NULL))
);
ALTER TABLE flex_qa_partner_financial_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE flex_qa_partner_financial_events FORCE ROW LEVEL SECURITY;
CREATE TRIGGER flex_qa_partner_financial_history_immutable BEFORE UPDATE OR DELETE ON flex_qa_partner_financial_events
 FOR EACH ROW EXECUTE FUNCTION flex_reject_history_rewrite();
GRANT SELECT,INSERT ON flex_qa_partner_financial_events TO flex_catalog_draft_writer;
CREATE POLICY flex_qa_partner_finance_admin_read ON flex_qa_partner_financial_events FOR SELECT TO flex_catalog_draft_writer USING(true);
CREATE POLICY flex_qa_partner_finance_admin_append ON flex_qa_partner_financial_events FOR INSERT TO flex_catalog_draft_writer WITH CHECK(
 created_by=NULLIF(current_setting('flex.actor_subject_id',true),'')
 AND EXISTS(SELECT 1 FROM flex_qa_partner_proposals p WHERE p.id=proposal_id));
GRANT SELECT(proposal_id,revision,action,amount,basis,source_revision,created_at) ON flex_qa_partner_financial_events TO flex_identity_reader;
CREATE POLICY flex_qa_partner_finance_self ON flex_qa_partner_financial_events FOR SELECT TO flex_identity_reader USING(
 EXISTS(SELECT 1 FROM flex_qa_partner_proposals p WHERE p.id=proposal_id
 AND p.partner_subject_id=NULLIF(current_setting('flex.authorized_subject_id',true),'')));
COMMENT ON TABLE flex_qa_partner_financial_events IS 'Synthetic individual partner journal. No real accrual, cash, payout or tax recognition.';
COMMIT;
