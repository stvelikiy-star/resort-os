-- FLEX-007: owner read-only access to non-payable previews of accepted own terms.
BEGIN;
GRANT SELECT ON flex_non_issuable_invoice_previews TO flex_customer_acceptance_writer;
CREATE POLICY flex_preview_accepted_owner_read ON flex_non_issuable_invoice_previews
 FOR SELECT TO flex_customer_acceptance_writer USING (
 status='NON_ISSUABLE' AND tax_status='NOT_CALCULATED' AND currency='KGS'
 AND EXISTS(SELECT 1 FROM flex_customer_agreement_acceptances c
 JOIN flex_commercial_agreement_versions a ON a.id=c.agreement_id AND a.hotel_id=c.hotel_id AND a.terms_digest=c.terms_digest
 WHERE c.agreement_id=flex_non_issuable_invoice_previews.agreement_version_id
 AND c.hotel_id=flex_non_issuable_invoice_previews.hotel_id
 AND c.terms_digest=flex_non_issuable_invoice_previews.quote_sha256
 AND a.state='DRAFT')
);
COMMIT;
