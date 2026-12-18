-- Rehearse reverting an unused migration on the disposable FLEX CI database.
-- All changes are discarded at the end of this transaction.
BEGIN;
DO $check$ BEGIN
 IF current_database() <> 'flex_ci' OR current_user <> 'flex_ci'
    OR EXISTS (SELECT 1 FROM flex_qa_subscription_activations)
    OR EXISTS (SELECT 1 FROM flex_customer_agreement_acceptances WHERE document_ref IS NOT NULL)
 THEN RAISE EXCEPTION 'Rollback rehearsal requires an unused disposable FLEX migration';
 END IF;
END $check$;
DROP TABLE flex_qa_subscription_activations;
DROP POLICY flex_admin_document_acceptance ON flex_customer_agreement_acceptances;
REVOKE INSERT ON flex_customer_agreement_acceptances FROM flex_catalog_draft_writer;
DROP POLICY flex_owner_acceptance_no_document ON flex_customer_agreement_acceptances;
ALTER TABLE flex_customer_agreement_acceptances DROP COLUMN document_ref, DROP COLUMN signed_on;
DELETE FROM flex_schema_migrations WHERE migration_id=32 AND git_blob_sha='889abc423f2c50bd5c0951fa46cc2fe4b8772173';
DO $verify$ BEGIN
 IF to_regclass('flex_qa_subscription_activations') IS NOT NULL
    OR EXISTS (SELECT 1 FROM flex_schema_migrations WHERE migration_id=32)
 THEN RAISE EXCEPTION 'Migration rollback rehearsal failed'; END IF;
END $verify$;
ROLLBACK;
