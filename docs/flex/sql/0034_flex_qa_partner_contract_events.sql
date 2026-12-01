-- Isolated QA record of individual partner documents, not legal signature or settlement.
BEGIN;
CREATE TABLE flex_qa_partner_contract_events (
 proposal_id uuid NOT NULL REFERENCES flex_qa_partner_proposals(id),
 revision integer NOT NULL CHECK(revision>0),
 action text NOT NULL CHECK(action IN ('RECORD_DOCUMENT','END')),
 document_ref text NOT NULL CHECK(length(btrim(document_ref)) BETWEEN 1 AND 180),
 effective_on date NOT NULL,
 created_by text NOT NULL CHECK(length(btrim(created_by)) BETWEEN 2 AND 180),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(proposal_id,revision)
);
ALTER TABLE flex_qa_partner_contract_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE flex_qa_partner_contract_events FORCE ROW LEVEL SECURITY;
CREATE TRIGGER flex_qa_partner_contract_history_immutable BEFORE UPDATE OR DELETE ON flex_qa_partner_contract_events
 FOR EACH ROW EXECUTE FUNCTION flex_reject_history_rewrite();
GRANT SELECT,INSERT ON flex_qa_partner_contract_events TO flex_catalog_draft_writer;
CREATE POLICY flex_qa_partner_contract_admin_read ON flex_qa_partner_contract_events FOR SELECT TO flex_catalog_draft_writer USING(true);
CREATE POLICY flex_qa_partner_contract_admin_append ON flex_qa_partner_contract_events FOR INSERT TO flex_catalog_draft_writer WITH CHECK(
 created_by=NULLIF(current_setting('flex.actor_subject_id',true),'')
 AND EXISTS(SELECT 1 FROM flex_qa_partner_proposals p JOIN flex_platform_memberships m ON m.subject_id=p.partner_subject_id
 WHERE p.id=proposal_id AND m.role='PARTNER' AND m.active));
GRANT SELECT(proposal_id,revision,action,document_ref,effective_on,created_at) ON flex_qa_partner_contract_events TO flex_identity_reader;
CREATE POLICY flex_qa_partner_contract_self ON flex_qa_partner_contract_events FOR SELECT TO flex_identity_reader USING(
 EXISTS(SELECT 1 FROM flex_qa_partner_proposals p WHERE p.id=proposal_id
 AND p.partner_subject_id=NULLIF(current_setting('flex.authorized_subject_id',true),'')));
COMMENT ON TABLE flex_qa_partner_contract_events IS 'QA document evidence only; no legal execution, commissions or payouts.';
COMMIT;
