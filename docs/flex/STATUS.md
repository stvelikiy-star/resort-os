# MARINA SMART FLEX status

## Current status index — 2026-12-25 (Stage 0 scoped reconciliation)

This supersedes the 2026-12-18 status index for current source and deployment inventory only; preserve historic checkpoints below.

- Reviewed FLEX branch `qa/flex-pilot-20261124` HEAD: `3f46f2b1ae8b08bbb4a6b70447780b5def7e1314`. 45/45 returned pull-request workflow runs concluded SUCCESS, including all 14 FLEX runs, Console Read-Only 50637364529, Control Plane 50637364445, Hotel Onboarding 50637364552, and Release Gate 50637365151. Individual job logs not rechecked; no new reruns.
- Fresh Vercel deployment inventory: both latest READY Preview records are on `e07ea789a3ba1522054bdb9efbcef5f9adc8b09e` (Console dpl_8GbcTrWJm7y7bsDr7nJQrn8RC2Q9, API dpl_Eb637pN8UvLZL1hADNGjqg9czQcL). Both have 45/45 successful PR workflow runs at this SHA. This records deployment metadata, not canonical alias or runtime acceptance.
- Source is one commit ahead of these deployments, with exactly two changed files: Console server and onboarding E2E test. HEAD adds restricted percent-decoding for colon and at-sign in owner-grant subjects and regression cases for slash, double encoding, and NUL rejection. The earlier deployed commit preserves hotel/deployment/property identifiers in verified PMS-link confirmation; source does not authorize live PMS links. No changes to migration files between either release and HEAD.
- Fresh Neon read-only registry on `marina-smart-flex-qa / qa / flex_qa`: 42 APPLIED including 0042/0043, one SKIPPED_PAYMENT_FREEZE (0009). No database writes, migrations, or customer/financial operations.
- Historical branch `fix/flex-audit-closure-20261201` remains divergent (15 commits ahead, 229 behind current integration; 35 paths). Scoped semantic review of 14 paths: 9 blob-identical (identity-gate, mfa-bridge, contract support/conftest, finance simulation, foundation, guard, onboarding, partner portal); five evolved: identity-enabled retains legacy flow and adds mail timeout/initialization retry, control-plane tests add admin-only pagination, catalogue test retains old lines and extends financial assertions, local HTTP launcher updates registry from 37 to 43 and new read/write roster roles, scope guard adds unrelated-workflow denial assertions. These five comparisons are source evidence only, not fresh execution or whole-branch semantic equivalence. No historical code transplanted; preserve branch.
- FLEX-020/021 program requirements remain documented as accounted for in the current implementation; live acceptance remains open. FLEX-008/017/010 remain open. Stage 0 remains open: review remaining 21 historical paths and classify individual legacy commits; only then prepare an exact-SHA QA update request if applicable.
- Local Git checkout unavailable: workspace initially empty and direct HTTPS Git ref request failed certificate validation; connector reads succeeded without bypassing TLS. No source-code change, cloud deployment, new branch, merge, or production operation in this reconciliation.

## Current status index — 2026-12-18 (repository review only)

This is the authoritative current-status index. All dated entries below are preserved historical evidence, not fresh cloud observations. In particular, the 2026-12-14 pending-migration and deployment statements are superseded by the 2026-12-15 QA checkpoint.

- Reviewed branch HEAD: `e8e02cee519a901c7dcb4fee60e21897c755bb78`. Application release: `774074e7dc7e6ddf689fae2560552816984d3da1` (last documented cloud checkpoint, not rechecked).
- Exact reviewed HEAD: 45/45 pull-request workflow runs succeeded, including 14 FLEX workflows and Release Gate 49539816016. Individual job logs were not rechecked.
- Net comparison from application release to reviewed HEAD: 11 commits, three FLEX documentation files and one tariff browser test; no net runtime or migration changes. Individual commit classification remains open.
- Last documented QA registry: 43 records, 42 applied, 0009 frozen; 0042/0043 applied. API and Console reported the application release SHA. No fresh cloud check in this review.
- Separate-project recovery: partial PASS only; five default-privilege rules omitted, no application failover or current off-provider backup verified.
- Stage 0 remains open: historical branch semantic review, individual commit classification and new documentation CI remain outstanding. No new branches, deployments or migrations authorized by this entry.
- Commercial launch: NO-GO. Live role acceptance, two-hotel isolation, legal/tax/PMS approval and financial acceptance remain open. Payments and payouts remain frozen.


## 2026-12-15 — read-only independent recovery-path check

- Neon organization `org-damp-sound-57938456` is on Free. Source QA project `frosty-art-51219188` and recovery project `delicate-hall-17952597` are separate projects in the same organization and region; each reports a six-hour history window.
- Source QA has one manual snapshot dated 2026-12-01 and the existing 2026-12-09 backup/restore branches. Recovery QA has no snapshot. Snapshot schedules are empty on both root branches.
- Current Neon documentation says Free includes one manual snapshot and automated snapshot schedules are available on paid plans; independent exports can be stored externally via `pg_dump`. References: https://neon.com/docs/guides/backup-restore and https://neon.com/docs/manage/backup-pg-dump-automate
- Therefore a separate Neon project copy exists, but an independently stored, current backup-and-restore acceptance is NOT VERIFIED. No snapshot, branch, project, database, credential, or external storage was created or changed. No plan purchase.
- Historical evidence: the owner-approved Ubuntu backup directory was used for an older 2026-11-26 recovery archive (PR #614 comment 7183379783). Later release notes (2026-12-10) explicitly state that a new export remains blocked by tool security and must not be bypassed. The current directory/archive state was not rechecked in this turn. A new storage destination is not required by the recorded evidence; FLEX-010 needs a current export/restore through a sanctioned execution path.


## 2026-12-15 — owner-independent commercial contract review

Reviewed at branch HEAD `2736c8e3fc8fc1ef199d87b90b4b4859bdb6ac98`. Compare with application candidate `774074e7dc7e6ddf689fae2560552816984d3da1` shows only the locale/theme/viewport browser test and documentation changed afterward; application contract code is unchanged.

- Pricing quotes remain pre-tax with `tax_status=NOT_CALCULATED`. The invoice planning function requires explicit tax-rule evidence, a signed agreement and a verified PMS link; it prepares a plan and does not issue an invoice.
- Subscription logic is a pure transition decision. Evidence must come from trusted transactionally scoped records; the preview SQL records immutable events and does not run a scheduler or enforce access in PMS.
- The package-term calculator supports 1, 3, 6 and 12 month terms, but current policy values and tax treatment are not confirmed commercial terms. No tax rate, agreement, subscription, payment, or customer record was created.
- Exact test SHA `9ec7fed8a48ac72731593930efb467e09d6d0f0d`: Pricing Contract `49527639227`, Invoice and Ledger `49527638245`, Subscription State Contracts `49527638566` — SUCCESS. All 14 FLEX workflows and Resort OS Release Gate succeeded. These are source/CI checks, not live account or cloud business acceptance.
- No code defect found in this scoped review. Legal/tax approval, verified PMS link, actual signed agreement, and live operational acceptance remain open.


## Current verified QA checkpoint — 2026-12-15

This checkpoint supersedes older statements below that describe the current cloud state. Dated entries remain as history.

- FLEX branch and application candidate: `774074e7dc7e6ddf689fae2560552816984d3da1`. PR #597 remains open and marked draft.
- Neon `marina-smart-flex-qa / qa / flex_qa`: 43 migration records; 42 `APPLIED`, one `SKIPPED_PAYMENT_FREEZE`. Migrations 0042 and 0043 are `APPLIED` with release SHA `774074e7dc7e6ddf689fae2560552816984d3da1`. Migration 0009 remains skipped under the payment freeze.
- Vercel API project `marina-smart-flex-api-qa` and Console project `marina-smart-flex-qa`: both current Preview deployments are `READY` on `774074e7dc7e6ddf689fae2560552816984d3da1`. Live API `/health` and Console `/api/status` returned HTTP 200 and reported that same SHA. Both report QA mode; payments and payouts are disabled.
- Exact-SHA CI: all 14 FLEX workflows and Resort OS Release Gate succeeded. One of 45 repository pull-request workflow runs failed: non-FLEX `PMS Owner Grid CI` (ambiguous Playwright selector for “Шахматка”). This failure is outside PR #597's FLEX changes; the PR remains draft.
- Read-only QA counts: 4 hotels, all `PENDING`; 1 recorded customer terms acceptance; 1 QA subscription activation record; 0 active subscriptions; 0 verified PMS links; 0 trusted deployments; 6 synthetic cash events; 0 confirmed payments; 0 issued invoices; 0 platform expense events. The recorded terms acceptance is not evidence of a legally signed agreement.
- Current catalog counts: 1 SKU, 1 price version, 3 tariff-package versions, 0 tax-policy versions. The commercial catalogue and subscription lifecycle have not passed operational acceptance.
- At the earlier source-project inventory, the original project remained on Free with its six-hour history, the 2026-12-01 snapshot, and the historical 2026-12-09 backup/restore pair. Those objects were not independent current backups; see the verified separate-project recovery follow-up below.
- The owner has declined personal browser login/logout and live user acceptance. Authenticated cloud role and cross-hotel acceptance remain OPEN; no user login or logout was attempted. Continue only with internal and automated work. No real payment, Production change, or new business record was performed.
- Internal Playwright matrix PASS on code/test SHA `9ec7fed8a48ac72731593930efb467e09d6d0f0d`: Console Read-Only CI run `49527639186` passed all 18 RU/KG/EN × Dark/Light × 390/820/1440 px cases, including template reuse between two synthetic hotels. It asserts locale/theme state and no horizontal overflow; it is not screenshot review or live role acceptance. Full visual/cloud acceptance remains OPEN.
- Pricing quote contract intentionally keeps `tax_status=NOT_CALCULATED`; the versioned commercial policy marks tax treatment unresolved. No tax rate/version or customer agreement was created. The latest recorded cloud checkpoint lists 0 tax-policy versions.

## Verified separate-project QA recovery — 2026-12-15

- Created a separate Free Neon project `marina-smart-flex-recovery-qa` (`delicate-hall-17952597`, `aws-eu-central-1`), with default branch `qa-restore` (`br-billowing-dew-bgkkrqjl`) and database `flex_qa`. The organization remains on Free.
- Source: project `marina-smart-flex-qa` (`frosty-art-51219188`), default branch `qa` (`br-spring-rice-bak1xu5l`). The source branch was not changed. A temporary direct-TLS `pg_dump -Fc` archive (414,115 bytes; 815 TOC entries) was restored to the new project in one transaction and removed from the Linux host after success. The PostgreSQL 18.7 client emitted one PG18-only `SET transaction_timeout`, which was removed for the PG16 target. Five `ALTER DEFAULT PRIVILEGES` statements for source-owned roles were omitted because those roles are not grantors in the new project.
- Read-only comparison of source and target: 63 base tables, 129 RLS policies, 14 FLEX roles, 43 migration records (42 `APPLIED`, one `SKIPPED_PAYMENT_FREEZE`), 4 hotels, 0 confirmed payments, 6 synthetic QA cash events, 1 terms acceptance, and 1 QA activation. Migration dispositions for 0009, 0042, and 0043 match. All 575 table-grant rows match, and the 11 `flex_qa_read_runtime` memberships match `INHERIT FALSE, SET TRUE`. Key access checks also match.
- The copied `flex_auth_runtime` and `flex_qa_read_runtime` roles are `NOLOGIN`; no source role passwords were copied. The five future default-privilege rules were not restored, so this proves data/schema recovery into a separate Neon project, not an application failover or complete role-configuration parity. The recovery project is under the same Neon organization/provider; off-provider recovery remains unverified. No paid plan, app connection, payment, or Production action was made.



## Current follow-up — 2026-12-14

- Observed branch head before the correction: `3517a56d008ec1f6a41d99c488503dbe085e3427`. The roster assertions and migration registry checks have since been corrected and passed on candidate `22784fbddb6b3a6f4b6622f19c5bb9f7fea07782`.
- CI on `3517a56d008ec1f6a41d99c488503dbe085e3427`: Catalog & Drafts `49259190505` failed its disposable PostgreSQL HTTP contract on two over-specific assertions; Integrated QA Restore and Scope `49259190203` failed stale 42-migration expectations; local-launcher job `151548539207` repeated the same two contract assertion failures. These were corrected and the full FLEX set subsequently passed, as recorded below.
- Fresh read-only Neon QA query on 2026-12-14: 41 migration rows, 40 `APPLIED`, `0009 = SKIPPED_PAYMENT_FREEZE`; migrations 0042 and 0043 are pending. No migration or database write was performed.
- The same read-only query found 4 hotels (`PENDING`), 1 customer agreement acceptance, 1 QA subscription activation, 0 verified PMS links, 6 synthetic cash events, 0 confirmed real payments, 0 platform expense events, 0 invoices, and 0 of 2 auth users with TOTP enabled. This supersedes the stale zero-acceptance/zero-activation summary below.
- Found release blocker: API routes use `SET LOCAL ROLE flex_super_admin_identity_reader` and `flex_super_admin_access_writer`, but migrations 0042/0043 did not grant those roles to `flex_qa_read_runtime`. Added the missing non-inheriting, `SET`-enabled memberships and a disposable `pg_catalog` assertion. Focused contract and migration-runner tests pass. Full FLEX CI and Resort OS Release Gate pass on exact branch head `fc3763b413ca5532677f3101e2b63a6cda6a10b8` (runs below). No cloud migration, API/Console deployment, real payment, Production action, or owner action was performed.

## CI correction follow-up — 2026-12-14

- Intermediate `b1f78fe038e8d8bca85e125285b43a52400b1613`: 13/14 FLEX workflows succeeded; `MARINA FLEX Integrated QA Restore and Scope` run `49260648416` failed its PostgreSQL catalog guard, which expected 42 migrations / 41 applied. Release Gate `49260647750` succeeded. The migration runner and HTTP/catalog-drafts jobs passed.
- Corrected the catalog guard to 43/42 and its informational NOLOGIN-role count to 11. All 14 FLEX workflows and Release Gate then succeeded on code candidate `22784fbddb6b3a6f4b6622f19c5bb9f7fea07782`. FLEX run IDs: Catalog `49261854479`, Foundation `49261854604`, Console `49261854573`, QR `49261854416`, Signed Settlement `49261854693`, Invoice/Ledger `49261854461`, Subscription `49261854586`, Paid Renewal `49261854431`, Integrated Restore/Scope `49261854696`, Control Plane `49261855061`, Agent/Investor `49261854445`, Refund/Cash `49261854946`, Hotel Onboarding `49261855000`, Pricing `49261854527`; Release Gate `49261854491`.
- Final branch head before this status refresh, `37ee482d417bc457ea5065cf507ff1a1cfd1c52f`, passed all 14 FLEX workflows and Release Gate. Runs: Catalog `49263056629`, Foundation `49263056965`, Console `49263056903`, QR `49263056607`, Signed Settlement `49263057186`, Invoice/Ledger `49263056602`, Subscription `49263057083`, Paid Renewal `49263057250`, Integrated Restore/Scope `49263056581`, Control Plane `49263056945`, Agent/Investor `49263056655`, Refund/Cash `49263057176`, Hotel Onboarding `49263056631`, Pricing `49263056608`; Release Gate `49263056972`.
- CI ran against disposable infrastructure. Migration 0043 remains unapplied in cloud QA; API/Console are not deployed. This status refresh records the result and changes documentation only.

**Updated:** 2026-12-14
**Branch:** `qa/flex-pilot-20261124`
**Observed branch HEAD before the current code change:** `e3dab1d2adb8f5366338b49f3416acd9b40e5f68`
**Environment:** isolated QA (Neon `marina-smart-flex-qa`, database `flex_qa`; Vercel QA project `marina-smart-flex-api-qa`). No Production work.

**Latest code candidate SHA:** `22784fbddb6b3a6f4b6622f19c5bb9f7fea07782` (14/14 FLEX workflows and Release Gate succeeded; run IDs above).
**Latest tested branch head:** `ef2f3617bdeac653657f5b70f9e996873f7a57ec` (documentation-only after the code candidate); 14/14 FLEX workflows and Release Gate succeeded. FLEX run IDs: Hotel Onboarding `49263983115`, Control Plane `49263982970`, QR `49263982849`, Signed Settlement `49263983021`, Refund/Cash `49263983343`, Foundation `49263982987`, Invoice/Ledger `49263982805`, Integrated Restore/Scope `49263982946`, Pricing `49263983314`, Agent/Investor `49263983305`, Paid Renewal `49263983039`, Subscription `49263982571`, Console `49263982712`, Catalog `49263982661`; Release Gate `49263983074`.
**Latest status-head CI:** `6960788764f417c0ca0494396737dc75b9f73692` passed all 14 FLEX workflows and Release Gate. FLEX run IDs: Control Plane `49272406615`, Paid Renewal `49272406981`, Invoice/Ledger `49272406622`, Console `49272406748`, Catalog `49272406742`, Subscription `49272406926`, Hotel Onboarding `49272406630`, Integrated Restore/Scope `49272406903`, QR `49272406830`, Agent/Investor `49272406685`, Refund/Cash `49272406735`, Signed Settlement `49272406746`, Pricing `49272406698`, Foundation `49272406669`; Release Gate `49272406755`.
**Current code candidate:** `06fa83ac74caa770e99014de84ed43c975e16977`; tested branch head: `fc3763b413ca5532677f3101e2b63a6cda6a10b8`. SUPER_ADMIN hotel-grant editing remains limited to existing active HOTEL_OWNER memberships, behind MFA and append-only audit controls; migrations 0042/0043 now grant only the required runtime `SET` memberships with inheritance disabled. Focused tests, all 14 FLEX workflows, and Release Gate pass. Migrations 0042/0043 remain absent from cloud QA; API/Console have not been deployed.

**Full FLEX CI on `fc3763b413ca5532677f3101e2b63a6cda6a10b8`:** Pricing `49323680414`; Console Read-Only `49323680768`; Subscription `49323680572`; Control Plane `49323680762`; Invoice/Ledger `49323680577`; Integrated QA Restore/Scope `49323680318`; Signed Settlement `49323680296`; Agent/Investor `49323680428`; Refund/Cash `49323680410`; Foundation `49323680701`; Catalog/Drafts `49323680375`; Paid Renewal `49323680403`; Hotel Onboarding `49323680498`; QR Provider `49323680343` — all `SUCCESS`. Resort OS Release Gate `49323680443` — `SUCCESS`.

## Accepted and verified

- FLEX-005 / HOTEL_OWNER login and cabinet: personally accepted by owner; not repeated.
- Migration 0039 was applied to QA and accepted by the owner on 2026-12-10 at SHA `5f75376`; do not reapply.
- Platform expense journal, partner/investor statements, and billing reconciliation: implemented and checked against a disposable database. This does not establish real payments, real profit, or commercial acceptance.
- Application candidate: `0ef97c3cf9f0b12cb98d8f319b0fccdf5cce3edd`; workflow pinning commit: `440e49c533e1dba44c5f6b75e6d6d022189daf42`; later commits through `27dbe2539baec0b383c947fcc3a839faf1b34609` are documentation-only. FLEX Actions are pinned to full SHAs; the permission blocks were statically checked as `contents: read`.
- CI on branch HEAD `ee5f2aaf0013fb82758b1478ec3a6a6a843d82da`: 14/14 FLEX workflows and the Resort OS Release Gate succeeded. FLEX run IDs: pricing `49233722846`, QR `49233723180`, paid renewal `49233722889`, hotel onboarding `49233722858`, signed settlement `49233723137`, refund/cash `49233722928`, control plane `49233722883`, foundation `49233722873`, Console `49233723185`, subscription `49233722957`, invoice ledger `49233723230`, integrated QA/restore/scope `49233723141`, agent/investor `49233723223`, catalog/drafts `49233722885`; Release Gate `49233723005`.
- MFA implementation and contract coverage exist in source/tests. A read-only QA query counted 2 auth users and 0 with TOTP enabled (0/2); the owner performs enrollment.
- 0009 remains `SKIPPED_PAYMENT_FREEZE`.
- SUPER_ADMIN access roster candidate `f0d477ff77a4a5c0a435de58b878b301082862e2`: explicit verified-MFA gate, limited membership/role/hotel fields, dedicated NOLOGIN RLS reader, read-only interface. Contract followed RED then GREEN; focused local checks pass. All 14 FLEX workflows and Release Gate succeeded on this candidate. FLEX run IDs: renewal `49249120231`, invoice/ledger `49249120192`, Console `49249120246`, control plane `49249120208`, agent/investor `49249120233`, QR `49249120299`, onboarding `49249120310`, pricing `49249120300`, subscription `49249120187`, signed settlement `49249120413`, foundation `49249120217`, refund/cash `49249120219`, integrated restore/scope `49249120240`, catalog/drafts `49249120223`; Release Gate `49249120245`. Migration 0042 is not applied; API/Console are not deployed.
- Final documentation candidate `ec94178b77cba6923b5616cd9419537eca575e9d`: 14/14 FLEX workflows and Resort OS Release Gate `SUCCESS`. FLEX run IDs: agent/investor `49250428104`, QR `49250428260`, pricing `49250429247`, renewal `49250428656`, invoice/ledger `49250428167`, settlement `49250428615`, refund/cash `49250428718`, onboarding `49250428679`, foundation `49250428178`, Console `49250428691`, control plane `49250428464`, subscription `49250428688`, catalog/drafts `49250428826`, integrated restore/scope `49250428736`; Release Gate `49250428265`.
- CI on the branch HEAD before this status refresh (`27dbe2539baec0b383c947fcc3a839faf1b34609`): all 14 FLEX workflows and Resort OS Release Gate `SUCCESS`. Run IDs: pricing `49236157650`, renewal `49236158040`, invoice/ledger `49236157617`, Console `49236157703`, refund/cash `49236157610`, onboarding `49236157771`, foundation `49236157872`, integrated QA/restore `49236157604`, QR `49236157727`, catalog `49236157612`, agent/investor `49236157709`, signed settlement `49236158049`, subscription `49236157801`, control plane `49236157950`; Release Gate `49236157869`.

## Red / open / not verified

- Commercial launch: **NO-GO**. Fresh Neon QA query: 4 hotels, all `PENDING`; 1 agreement accepted and 1 QA activation; 0 verified PMS links.
- PMS has no recorded hotel links and no jointly approved signer, enrollment, or exchange protocol; live exchange is **НЕ ПРОВЕРЕНО**.
- Full live cloud acceptance of the latest code, authenticated role routes, two-hotel isolation, and all role/language/theme/viewport combinations: **НЕ ПРОВЕРЕНО**. Disposable-database and CI evidence is not cloud acceptance.
- FLEX-010 independent restore from an independent backup remains open. Snapshot quota blocks creating a fresh snapshot; the existing 2026-12-01 snapshot predates migration 0038. Same-project rehearsal is not independent-backup acceptance.
- Fresh registry read confirms migrations 0039–0041 are `APPLIED`; 0042–0043 are absent. The payment freeze row remains present.
- Fresh Vercel QA read: API deployment `dpl_AWoXhRK1dewcacY6YYTkiAENrzHC` and Console deployment `dpl_De9RW4Tv42pAZaeVUMDwjsMGFUxv` are `READY` on SHA `a5cad7170d6c61d7d29b51f817539a465e35d382`, not the current branch candidate. `/health`, Console `/api/status`, and Console `/` returned HTTP 200. Runtime reports QA mode, least privilege, payments/payouts/linking disabled; QA onboarding and catalog drafts enabled.

## ЖДЁТ ВЛАДЕЛЬЦА

- The owner personally accepts the next hotel's actual agreement in a browser. Current QA has 1 acceptance and 1 activation; the agent must not sign or simulate another acceptance.
- Cloud browser acceptance of owner routes and cross-hotel isolation. Operator access cannot run `SET ROLE`; verify through the owner's real login.
- FLEX-010 independent restore: sanctioned recovery path and snapshot capacity; current historical snapshot is from 2026-12-01 and predates 0038.
- SUPER_ADMIN TOTP enrollment: current count is 0 of 2 users; owner binds personally.
- PMS signer/registration and jointly accepted data-exchange protocol; real-money policy; any decision to unfreeze 0009; legal and tax review.
- Any cloud migration, API/Console deployment, environment change, merge, Production action, or commercial launch requires the applicable separate written owner approval for the exact SHA and target.

## Branch cleanup recommendations — preparation only

- **Close (owner decision):** `fix/flex-owner-activation-20261208` — identified as created by mistake. No branch was deleted.
- **Keep:** `qa/flex-pilot-20261124` and branches attached to open PRs #574–#591.
- **Keep pending review of unique commits:** `docs/marina-flex2-commercial-20261122`, `feat/flex-agreement-approval-20261125`, `feat/flex-commercial-hotel-edit-20261124`, `feat/flex-commercial-operations-20261125`, `feat/flex-commercial-pricing-20261124`, `feat/flex-finance-simulation-20261125`, `feat/flex-hotel-contracts-20261125`, `feat/flex-launch-offer-20261125`, `feat/flex-owner-acceptance-20261125`, `feat/flex-subscription-finance-20261125`, `feat/flex-synthetic-ledger-20261125`, `fix/flex-admin-workflow-20261130`, `fix/flex-agreement-finance-20261201`, `fix/flex-audit-20261125`, `fix/flex-audit-closure-20261201`, `fix/flex-auth-rls-20261202`, `fix/flex-closure-20261201`, `fix/flex-commercial-workflow-20261201`, `fix/flex-complete-20261126`, `fix/flex-finance-full-report-20261201`, `fix/flex-finance-invoice-navigation-20261201`, `fix/flex-finance-operation-controls-20261201`, `fix/flex-financial-journal-recovery-20261202`, `fix/flex-login-layout-i18n-20261124`, `fix/flex-owner-invite-resend-20261126`, `fix/flex-qa-owner-invite-20261126`, `fix/flex-qa-owner-password-20261126`, `fix/flex-recovery-feedback-20261126`, `fix/flex-registration-retry-20261126`, `fix/flex-restore-scope-guard-20261202`, `fix/flex-subscription-management-20261201`. No deletion or rename has been performed.

## Следующий шаг

Использовать ранее одобренный Ubuntu backup-каталог для актуального export/restore только после появления разрешённого способа выполнения выгрузки. Запись от 2026-12-10 запрещает обходить блок инструмента безопасности; до санкционированного способа FLEX-010 остаётся OPEN. Состояние хоста и каталога в этом ходе не проверялось.

