BEGIN;
ALTER TABLE flex_customer_agreement_acceptances
 ADD COLUMN document_ref text,
 ADD COLUMN signed_on date,
 ADD CONSTRAINT flex_document_pair CHECK (
   (document_ref IS NULL AND signed_on IS NULL) OR
   (document_ref IS NOT NULL AND signed_on IS NOT NULL AND length(trim(document_ref)) BETWEEN 1 AND 180)
 );
CREATE POLICY flex_owner_acceptance_no_document ON flex_customer_agreement_acceptances
 AS RESTRICTIVE FOR INSERT TO flex_customer_acceptance_writer
 WITH CHECK (document_ref IS NULL AND signed_on IS NULL);
GRANT INSERT ON flex_customer_agreement_acceptances TO flex_catalog_draft_writer;
CREATE POLICY flex_admin_document_acceptance ON flex_customer_agreement_acceptances
 FOR INSERT TO flex_catalog_draft_writer WITH CHECK (
   accepted_by = nullif(current_setting('flex.actor_subject_id',true),'')
   AND document_ref IS NOT NULL AND signed_on <= (now() AT TIME ZONE 'Asia/Bishkek')::date
   AND EXISTS (SELECT 1 FROM flex_agreement_internal_approvals a
     WHERE a.agreement_id=flex_customer_agreement_acceptances.agreement_id
       AND a.hotel_id=flex_customer_agreement_acceptances.hotel_id
       AND a.terms_digest=flex_customer_agreement_acceptances.terms_digest)
 );
CREATE TABLE flex_qa_subscription_activations (
 agreement_id uuid PRIMARY KEY REFERENCES flex_customer_agreement_acceptances(agreement_id),
 hotel_id uuid NOT NULL,
 terms_digest char(64) NOT NULL,
 activated_by text NOT NULL,
 activated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(agreement_id,hotel_id) REFERENCES flex_commercial_agreement_versions(id,hotel_id)
);
ALTER TABLE flex_qa_subscription_activations ENABLE ROW LEVEL SECURITY;
ALTER TABLE flex_qa_subscription_activations FORCE ROW LEVEL SECURITY;
CREATE TRIGGER flex_activation_immutable BEFORE UPDATE OR DELETE ON flex_qa_subscription_activations
 FOR EACH ROW EXECUTE FUNCTION flex_reject_history_rewrite();
GRANT SELECT,INSERT ON flex_qa_subscription_activations TO flex_catalog_draft_writer;
CREATE POLICY flex_activation_read ON flex_qa_subscription_activations FOR SELECT TO flex_catalog_draft_writer USING(true);
CREATE POLICY flex_activation_append ON flex_qa_subscription_activations FOR INSERT TO flex_catalog_draft_writer WITH CHECK (
 activated_by = nullif(current_setting('flex.actor_subject_id',true),'')
 AND EXISTS (SELECT 1 FROM flex_customer_agreement_acceptances c
   WHERE c.agreement_id=flex_qa_subscription_activations.agreement_id AND c.hotel_id=flex_qa_subscription_activations.hotel_id
   AND c.terms_digest=flex_qa_subscription_activations.terms_digest)
);
COMMIT;
