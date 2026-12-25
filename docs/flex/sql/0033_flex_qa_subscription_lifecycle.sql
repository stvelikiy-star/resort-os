-- Isolated FLEX QA only. No PMS entitlement or financial writes.
BEGIN;
CREATE TABLE flex_qa_subscription_lifecycle (
 agreement_id uuid NOT NULL REFERENCES flex_qa_subscription_activations(agreement_id),
 hotel_id uuid NOT NULL,
 revision integer NOT NULL CHECK(revision>=1),
 action text NOT NULL CHECK(action IN ('GRACE','SUSPEND','RESUME','CANCEL')),
 grace_end_exclusive date,
 reason text NOT NULL CHECK(length(trim(reason)) BETWEEN 1 AND 500),
 created_by text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(agreement_id,revision),
 FOREIGN KEY(agreement_id,hotel_id) REFERENCES flex_commercial_agreement_versions(id,hotel_id),
 CHECK((action='GRACE')=(grace_end_exclusive IS NOT NULL))
);
ALTER TABLE flex_qa_subscription_lifecycle ENABLE ROW LEVEL SECURITY;
ALTER TABLE flex_qa_subscription_lifecycle FORCE ROW LEVEL SECURITY;
CREATE TRIGGER flex_qa_lifecycle_immutable BEFORE UPDATE OR DELETE ON flex_qa_subscription_lifecycle
 FOR EACH ROW EXECUTE FUNCTION flex_reject_history_rewrite();
GRANT SELECT,INSERT ON flex_qa_subscription_lifecycle TO flex_catalog_draft_writer;
CREATE POLICY flex_qa_lifecycle_read ON flex_qa_subscription_lifecycle FOR SELECT TO flex_catalog_draft_writer USING(true);
CREATE POLICY flex_qa_lifecycle_append ON flex_qa_subscription_lifecycle FOR INSERT TO flex_catalog_draft_writer
 WITH CHECK(created_by=nullif(current_setting('flex.actor_subject_id',true),'')
 AND EXISTS(SELECT 1 FROM flex_qa_subscription_activations q
 WHERE q.agreement_id=flex_qa_subscription_lifecycle.agreement_id AND q.hotel_id=flex_qa_subscription_lifecycle.hotel_id));
COMMIT;
