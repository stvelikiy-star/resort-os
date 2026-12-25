-- Read-only metadata for the issued invoice registry. Existing hotel-scoped RLS remains unchanged.
BEGIN;
GRANT SELECT(issued_at,agreement_version_id,period_start,period_end,net_amount,tax_amount,total_amount)
 ON flex_issued_invoice_records TO flex_platform_admin_reader;
COMMIT;
