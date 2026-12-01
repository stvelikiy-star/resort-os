# FLEX QA migration preparation — 2026-12-01 evening

Audited integration SHA `cf69a6845bd466a5ad30a50ac5491b570b84a67b`. Instructions only; no live access under this task.

Historical registry recorded on 01.12 before new task: 37 entries, 36 APPLIED, 0009 SKIPPED_PAYMENT_FREEZE; 4 hotels, 0 confirmed payments. The archive's earlier 21-record checkpoint is stale. Current registry NOT VERIFIED. If operator read-only inventory confirms 37 matching records, pending=0; never blindly replay 0022–0037. If inventory instead shows exactly 21 matching entries, the following 16 are the ordered candidate list, not a declaration of current pending state.

| Migration | Exact Git blob |
|---|---|
| 0022_flex_admin_reconciliation_read.sql | d386a77d27eecc863ca4a80b720358d4ee6b9d52 |
| 0023_flex_agreement_internal_approval.sql | a8b75b623e3d0480dec50b95d801a5327102c585 |
| 0024_flex_customer_terms_acceptance.sql | 019dfe000d0e4a67bd3bbb6e1d3ea320f17c359a |
| 0025_flex_synthetic_cash_journal.sql | 434cdbfca0844c8a3c1d3ef0a49a81d17ab1659b |
| 0026_flex_synthetic_credit_application.sql | a9ef43c191041fb31e191949c511c53595e130e8 |
| 0027_flex_participant_details.sql | 96fdc7eda64595d6d3aeaf214883080b995f048e |
| 0028_flex_qa_agent_assignments.sql | ef053df45be7709a7ac917c12cedc186719499b4 |
| 0029_flex_qa_agent_employment.sql | 611988e399eb497a24c8c778a87e7d210508cd30 |
| 0030_flex_qa_investor_plans.sql | 7df70d95639a2f39fd5a080eabaf67e845c28432 |
| 0031_flex_qa_partner_proposals.sql | 5910aa111eecb008c0b7456b163c1972b3d3558d |
| 0032_flex_documented_acceptance.sql | 889abc423f2c50bd5c0951fa46cc2fe4b8772173 |
| 0033_flex_qa_subscription_lifecycle.sql | 0df591d0b4e4a38957fcb71ee61e61a7c390e272 |
| 0034_flex_qa_partner_contract_events.sql | 7a6c96db8d130f39179ffe6fdad69b74cdad335f |
| 0035_flex_qa_partner_financial_events.sql | 96a2afda136c2f81b6c99a5dfc6e4953c8d1894f |
| 0036_flex_qa_investor_financial_events.sql | 1c0538233c0a6381d9a9cb372f20b6a16f4d543b |
| 0037_flex_issued_invoice_registry_read.sql | 20cd143187217bee1b65211669469fed4dcef10f |

## Procedure (do not execute under this task)
1. Verify exact approved SHA and isolated target `flex_qa`, `flex_qa_owner`, `flex_private` with owner-supplied credentials; read registry and compare all filenames, blob hashes, dispositions; stop on mismatch. Do not modify 0001–0037 or 0009 freeze.
2. Create and independently restore fresh backup; compare schema, data digests, role memberships/RLS, counts, payment freeze. Historical snapshot `snap-holy-heart-ba93cmic` is not a fresh independent restore proof. No deletion of backup without permission.
3. On disposable PostgreSQL reproduce actual starting registry, run `python scripts/marina_flex_migration_runner.py`, compare pending list, rehearse apply/rollback. Integrated run 46627387952 job 142572572277: `FLEX migrations: 0 pending; 0009 remains frozen` on repeat; job 142572573179 independent disposable restore PASS.
4. Only after separate owner approval of exact final SHA and target, run `python scripts/marina_flex_migration_runner.py --apply --approve-qa <APPROVED_SHA>` from exact checkout with operator-supplied target URL. Re-run read-only runner; expect 0 pending and 37 entries (unless new reviewed migrations extend manifest). No automatic role or payment changes.
5. Verify 0009 remains frozen, no real payments, correct hotel counts, RLS enabled/forced, actual role scope; stop on failure. No production switches.
6. Transaction failure rolls back DDL and registry. Post-commit failure: preserve database and backup, restore into isolated target, verify hashes and data, then seek separate approval for pointer switch. No inverse DDL or deleting historical records.
