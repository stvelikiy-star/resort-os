-- FLEX audit 3.3. Read-only catalog contract, ONLY disposable PostgreSQL 16.
-- Run after the migration runner applies 0041 with 0009 frozen, before rollback.
BEGIN TRANSACTION READ ONLY;
DO $guard$
BEGIN
  -- CI connects explicitly to 127.0.0.1; PostgreSQL sees its Docker bridge address.
  -- Guard the disposable database and fixture owner, not the container's private IP.
  IF current_database() <> 'flex_ci' OR current_user <> 'flex_ci'
     OR current_setting('server_version_num')::int NOT BETWEEN 160000 AND 169999 THEN
    RAISE EXCEPTION 'FLEX_CATALOG_CONTRACT_DISPOSABLE_ONLY';
  END IF;
  IF (SELECT count(*) FROM public.flex_schema_migrations) <> 43
     OR (SELECT count(*) FROM public.flex_schema_migrations WHERE disposition='APPLIED') <> 42
     OR NOT EXISTS (SELECT 1 FROM public.flex_schema_migrations WHERE migration_id=9 AND disposition='SKIPPED_PAYMENT_FREEZE')
     OR to_regclass('public.flex_qa_settlement_evidence') IS NOT NULL
     OR EXISTS (SELECT 1 FROM pg_roles WHERE rolname='flex_qa_settlement_writer') THEN
    RAISE EXCEPTION 'FLEX_CATALOG_CONTRACT_PAYMENT_FREEZE';
  END IF;
END $guard$;

DO $catalog$
DECLARE
  bad text;
  business_tables integer;
  roles text[] := ARRAY['flex_hotel_reader','flex_identity_reader','flex_platform_admin_reader',
    'flex_onboarding_writer','flex_agent_statement_reader','flex_investor_statement_reader',
    'flex_platform_statement_reader','flex_catalog_draft_writer','flex_customer_acceptance_writer',
    'flex_super_admin_identity_reader','flex_super_admin_access_writer'];
BEGIN
  -- Registry is deliberately created separately by the disposable runner fixture;
  -- do not conflate that fixture with business tables or the deployed private registry.
  SELECT count(*) INTO business_tables FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relkind IN ('r','p') AND left(c.relname,5)='flex_' AND c.relname<>'flex_schema_migrations';
  IF business_tables<>56 THEN RAISE EXCEPTION 'FLEX_CATALOG_EXPECTED_56_BUSINESS_TABLES: %',business_tables; END IF;

  SELECT string_agg(c.relname,', ' ORDER BY c.relname) INTO bad
    FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relkind IN ('r','p') AND left(c.relname,5)='flex_'
      AND c.relname<>'flex_schema_migrations' AND NOT (c.relrowsecurity AND c.relforcerowsecurity);
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'FLEX_CATALOG_RLS_MISSING: %',bad; END IF;

  IF (SELECT count(*) FROM pg_roles WHERE rolname=ANY(roles) AND NOT (rolcanlogin OR rolsuper OR rolbypassrls OR rolcreaterole OR rolcreatedb OR rolreplication))<>cardinality(roles) THEN
    RAISE EXCEPTION 'FLEX_CATALOG_ROLE_BOUNDARY';
  END IF;

  IF (SELECT count(*) FROM pg_auth_members m
      JOIN pg_roles granted ON granted.oid=m.roleid
      JOIN pg_roles member ON member.oid=m.member
      WHERE member.rolname='flex_qa_read_runtime'
        AND granted.rolname=ANY(ARRAY['flex_super_admin_identity_reader','flex_super_admin_access_writer'])
        AND NOT m.inherit_option AND m.set_option)<>2 THEN
    RAISE EXCEPTION 'FLEX_CATALOG_SUPER_ADMIN_RUNTIME_ROLE_MEMBERSHIP';
  END IF;

  SELECT string_agg(DISTINCT c.relname,', ') INTO bad
    FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    CROSS JOIN LATERAL aclexplode(coalesce(c.relacl,acldefault('r',c.relowner))) a
    WHERE n.nspname='public' AND c.relkind IN ('r','p','v','m') AND left(c.relname,5)='flex_' AND a.grantee=0;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'FLEX_CATALOG_PUBLIC_RELATION_ACL: %',bad; END IF;

  SELECT string_agg(DISTINCT c.relname||'.'||a.attname,', ') INTO bad
    FROM pg_attribute a JOIN pg_class c ON c.oid=a.attrelid JOIN pg_namespace n ON n.oid=c.relnamespace
    CROSS JOIN LATERAL aclexplode(a.attacl) x
    WHERE n.nspname='public' AND left(c.relname,5)='flex_' AND a.attnum>0 AND NOT a.attisdropped AND x.grantee=0;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'FLEX_CATALOG_PUBLIC_COLUMN_ACL: %',bad; END IF;

  SELECT string_agg(DISTINCT p.proname,', ') INTO bad
    FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    CROSS JOIN LATERAL aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a
    WHERE n.nspname='public' AND left(p.proname,5)='flex_' AND a.grantee=0 AND a.privilege_type='EXECUTE';
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'FLEX_CATALOG_PUBLIC_FUNCTION_EXECUTE: %',bad; END IF;

  SELECT string_agg(p.proname,', ') INTO bad
    FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname='public' AND left(p.proname,5)='flex_' AND p.prosecdef
      AND NOT EXISTS(SELECT 1 FROM unnest(coalesce(p.proconfig,ARRAY[]::text[])) x
        WHERE replace(x,' ','') IN ('search_path=public,pg_temp','search_path=pg_catalog,public,pg_temp'));
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'FLEX_CATALOG_DEFINER_SEARCH_PATH: %',bad; END IF;

  IF (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname='public' AND c.relkind='v' AND c.relname IN
      ('flex_verified_invoice_balances','flex_refund_adjusted_invoice_balances')
      AND 'security_invoker=true'=ANY(coalesce(c.reloptions,ARRAY[]::text[])))<>2 THEN
    RAISE EXCEPTION 'FLEX_CATALOG_INVOICE_VIEW_SCOPE';
  END IF;

  -- Every listed FLEX runtime role must be denied ledger writes, including column-level grants.
  SELECT string_agg(DISTINCT r.rolname||':'||c.relname,', ') INTO bad
    FROM pg_roles r CROSS JOIN pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE r.rolname=ANY(roles) AND n.nspname='public' AND c.relname=ANY(ARRAY[
      'flex_subscriptions','flex_subscription_items','flex_invoices','flex_invoice_lines',
      'flex_issued_invoice_records','flex_issued_invoice_line_tax','flex_confirmed_payments',
      'flex_payment_intents','flex_provider_events','flex_provider_event_attempts',
      'flex_payment_allocations','flex_payment_reversals','flex_allocation_reversals',
      'flex_agent_commission_accruals','flex_investor_accruals','flex_partner_earnings_entries'])
      AND (has_table_privilege(r.oid,c.oid,'INSERT,UPDATE,DELETE,TRUNCATE')
        OR has_any_column_privilege(r.oid,c.oid,'INSERT,UPDATE'));
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'FLEX_CATALOG_REAL_LEDGER_WRITE: %',bad; END IF;

  -- Link status grants cannot expose signer keys or permit modification.
  IF NOT has_column_privilege('flex_platform_admin_reader','flex_hotel_links','verified_at','SELECT')
     OR NOT has_column_privilege('flex_platform_admin_reader','flex_trusted_deployments','state','SELECT')
     OR has_column_privilege('flex_platform_admin_reader','flex_trusted_deployments','public_key_pem','SELECT')
     OR has_any_column_privilege('flex_platform_admin_reader','flex_hotel_links','INSERT,UPDATE')
     OR has_table_privilege('flex_platform_admin_reader','flex_hotel_links','DELETE,TRUNCATE')
     OR has_any_column_privilege('flex_platform_admin_reader','flex_trusted_deployments','INSERT,UPDATE')
     OR has_table_privilege('flex_platform_admin_reader','flex_trusted_deployments','DELETE,TRUNCATE') THEN
    RAISE EXCEPTION 'FLEX_PMS_LINK_STATUS_PRIVILEGES';
  END IF;

  -- Exact table/trigger pairing, enabled on normal writes, BEFORE ROW UPDATE+DELETE.
  WITH required(table_name,trigger_name) AS (VALUES
    ('flex_qa_cash_events','flex_qa_cash_history_immutable'),
    ('flex_customer_agreement_acceptances','flex_customer_acceptance_immutable'),
    ('flex_qa_subscription_activations','flex_activation_immutable'),
    ('flex_qa_subscription_lifecycle','flex_qa_lifecycle_immutable'),
    ('flex_qa_agent_assignments','flex_qa_agent_assignments_immutable'),
    ('flex_qa_agent_employment_events','flex_qa_agent_employment_immutable'),
    ('flex_qa_investor_plans','flex_qa_investor_plan_immutable'),
    ('flex_qa_investor_plan_hotels','flex_qa_investor_plan_hotel_immutable'),
    ('flex_qa_partner_proposals','flex_qa_partner_proposals_immutable'),
    ('flex_qa_partner_contract_events','flex_qa_partner_contract_history_immutable'),
    ('flex_qa_partner_financial_events','flex_qa_partner_financial_history_immutable'),
    ('flex_qa_investor_financial_events','flex_qa_investor_financial_immutable'),
    ('flex_qa_platform_expense_events','flex_qa_platform_expense_immutable')
  )
  SELECT string_agg(r.table_name,', ') INTO bad FROM required r
    WHERE NOT EXISTS (SELECT 1 FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid
      JOIN pg_namespace n ON n.oid=c.relnamespace JOIN pg_proc p ON p.oid=t.tgfoid
      WHERE n.nspname='public' AND c.relname=r.table_name AND t.tgname=r.trigger_name
      AND NOT t.tgisinternal AND t.tgenabled IN ('O','A') AND (t.tgtype::int & 27)=27
      AND p.proname='flex_reject_history_rewrite');
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'FLEX_CATALOG_HISTORY_GUARD: %',bad; END IF;

  SELECT string_agg(c.relname||':'||k.conname,', ') INTO bad
    FROM pg_constraint k JOIN pg_class c ON c.oid=k.conrelid JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND left(c.relname,5)='flex_' AND NOT k.convalidated;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'FLEX_CATALOG_UNVALIDATED_CONSTRAINT: %',bad; END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid JOIN pg_proc p ON p.oid=t.tgfoid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname='flex_qa_cash_events' AND t.tgname='flex_qa_cash_append_guard' AND NOT t.tgisinternal AND t.tgenabled IN ('O','A') AND t.tgtype=7 AND p.proname='flex_validate_qa_cash_append' AND NOT p.prosecdef) THEN RAISE EXCEPTION 'FLEX_QA_CASH_APPEND_GUARD_MISSING'; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public'
     AND tablename='flex_customer_agreement_acceptances' AND policyname='flex_owner_acceptance_no_document'
     AND permissive='RESTRICTIVE' AND cmd='INSERT' AND 'flex_customer_acceptance_writer'=ANY(pg_policies.roles))
  THEN RAISE EXCEPTION 'FLEX_CATALOG_OWNER_DOCUMENT_BOUNDARY'; END IF;
  IF (SELECT count(*) FROM public.flex_confirmed_payments)<>0 THEN
    RAISE EXCEPTION 'FLEX_CATALOG_UNEXPECTED_RECEIPTS';
  END IF;
  IF EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relname IN ('properties','reservations','guests','folio','staff_users'))
  THEN RAISE EXCEPTION 'FLEX_CATALOG_PMS_OBJECT_PRESENT'; END IF;
  RAISE NOTICE 'PASS FLEX pg_catalog: % business tables FORCE RLS; 11 constrained app roles; 13 immutable journal triggers; frozen settlement; no ledger writes or PMS objects',business_tables;
END $catalog$;

SELECT c.relname AS table_name,c.relrowsecurity AS rls,c.relforcerowsecurity AS force_rls,
       (SELECT count(*) FROM pg_policy p WHERE p.polrelid=c.oid) AS policies,
       (SELECT count(*) FROM pg_constraint k WHERE k.conrelid=c.oid) AS constraints,
       (SELECT count(*) FROM pg_trigger t WHERE t.tgrelid=c.oid AND NOT t.tgisinternal) AS triggers
  FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='public' AND c.relkind IN ('r','p') AND left(c.relname,5)='flex_'
  ORDER BY c.relname;
ROLLBACK;
