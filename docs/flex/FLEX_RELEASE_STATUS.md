# FLEX release status — Stage 0
Roadmap: owner-approved MARINA_SMART_FLEX_MASTER_ROADMAP.md, edition 1.0 (2026-11-25), SHA256 04355f932ebe469e61dc17edf291b4934d182a074fccb2ddf31835a430ec8c93. This status record does not replace or revise the roadmap.
 
## Accepted integration checkpoint
- Branch qa/flex-pilot-20261124; SHA 128ba9e3d88e1a04d21d566a0e230bbfd9a1d07c.
- PRs 611–613 MERGED. Integration workflow snapshot: 42/42 SUCCESS. Catalog/browser run 45661707237, scope/restore run 45661707513.
- Compare against frozen PMS base 2642eedc27431fdb9eaa9f7bf306904d487f4b9c: ahead 423, behind 0, 149 added files, zero outside FLEX allowlist, zero nonadditive files.
- Draft PR 614 on fix/flex-complete-20261126. Preparation document plus code/test commits 7f8e5a4b429d22eb9494f19519f96682ab8c47e1 and ceb4b710b3dec08fa58dbe71d2c6486672390f92. No payment/auth logic change.
- At code commit ceb4b710, all six source/deployment module blob hashes match: control_plane fb51a812515cd6f5a1b4360010f980e001181a7e; foundation b9956452196fed398fa5492cbc9662f44863f819; partner_portal a2872b21e6341bd26a0da84df2784de31e91db50; onboarding c46b967b9ed93c24ee8e79bdb312144d7e63965e; catalog_admin 67f934518f5ae6b2efcb9c7ffb041035d24ef277; finance_simulation a3b0737a22d70d21e1618571e2bd004fbe9a1dfa.
 
## FLEX PR inventory (open title search; 19 results)
Compared each old PR HEAD to integration SHA using GitHub compare API.
- Ancestors (ahead=0, behind>0): #574, #576, #577, #578, #579, #580, #581, #582, #583, #584, #585, #586, #587, #591 (14). Their history is included, not a guarantee that every old behavior is still correct.
- #597 identical (ahead=0, behind=0).
- #575 (ahead 2, behind 400): two changed files; NOINHERIT runtime guard and CI role tests' added lines present in integration.
- #588 (ahead 2, behind 192): 11 changed files; source comparison found password mode, role and tests present or evolved. Old session/UI snippets differ from newer implementation. Do not merge stale authentication over current. Verify behavior before disposition.
- #590 (ahead 50, behind 192): 27 changed files. Old standalone recovery helper/pages, older read-only catalog path, session renewal and UX code differ. Current Better Auth recovery and server-side session binding exist, but behavioral equivalence is NOT proven. Preserve branch; finish residual source comparison and targeted recovery/read-only/visual regression checks. Do not restore an obsolete alternate recovery endpoint or change existing authorization to satisfy history.
- #614 active draft. No PRs closed or branches deleted.
 
## Current action
Stage 0 IN PROGRESS. Finish #590 review, validate new bundle/QA route tests on exact final #614 HEAD, check candidate files/scope, retain single integration branch. Stage 1 not started. Historical cloud QA was SHA 8562addd12267e9c153e13e024a8ab01e1a84c36, 21 registered migrations; no new cloud or database writes this iteration. Recheck those at Stage 1/2. Production NO-GO, freeze 0009, real payments/payouts/ENFORCE unchanged.

## 2026-11-26 — Stage 0 verification and residual legacy review
- Exact tested candidate dc9c72de15cb08886f16755bae259408ee5f80e3: 37/37 workflow runs SUCCESS, including scope/restore 45748453456, browser/catalog 45748453586, Console 45748453830 and partner 45748453614. Scope guard: 158 isolated additive FLEX files. Integrated base remains 128ba9e3 (42/42).
- Prior red Console/Browser/migration checks corrected in dcde564, e35066a and dc9c72d. Migration runner validates 31 ledger records (30 APPLIED, 0009 frozen), 0 pending on repeat, disposable restore PASS. This is NOT acceptance of active Neon.
- #588 old head c849fab and #590 old head 5de823e retained. Compared against common ancestor b0f99f3 and tested candidate. Current enrollment already short-circuits password-mode success; current identity binds commercial cookies to exact verified Better Auth session token, not merely subject. Current recovery uses canonical Better Auth with revocation, rather than old custom recovery route. Logo retained; legacy CSS differs and full UX equivalence remains for review. Legacy administrative catalog GET with write flag off is not equivalent to current explicit catalog-draft gate; do not restore alternate router or weaken grants blindly. Core read-only /v1/catalog exists. Residual catalog/UX behavior needs verification before disposition; neither old PR is closed.
- New regression test commit d46f286118af16130ae0e7e631fd01d841f01477 extends first-login-postgres.mjs: real password sessions, distinct session tokens, stub-only mail, recovery link, invalid/short/replayed token handling, old sessions revoked and new password accepted. NOT RUN at time of commit; CI pending. No real email/cloud/database operation.
- Required branch-protection list could not be independently fetched: available GitHub connector does not expose that read endpoint; SentinelX gh CLI reports no authentication (exit 4). Combined legacy status list empty; not evidence of absence of required checks. Do not bypass merge protection.
- Stage 0 IN PROGRESS: confirm final candidate CI, finish residual legacy behavior review and native merge requirements before merge to qa/flex-pilot-20261124. Do not change main or current cloud QA. Production NO-GO.

## 2026-11-26 — residual legacy preservation (Stage 0)
- Candidate a875e5f2bf983debf22fbc43e8cfed612c54025f: all 6 FLEX workflows PASS; 36/37 overall, only AK BERMET browser job 139681581215 failed on disconnected-provider mapping persistence. Retried failed job via GitHub on the same SHA; no other-project files edited.
- Console run 45751953090 proves canonical password reset, single-use token, session revocation and new bound login with stub mail; 32/32 security tests (twice). Recovery remains on canonical Better Auth, not legacy alternate endpoints. Enrollment already returns to Console before TOTP for password-only login. Current CSS retains approved design, responsive media queries, focus indicators, 44px controls, logo and theme; legacy CSS is not blindly copied. Full role/theme/locale matrix remains Stage 8.
- Found a real #590 residual: admin catalog, version history and configuration draft history disappeared when edit mode was off. Commit 1bcfa4a9a3b75658f3f97b8697456ae2f3d00c6d restores only those three GET routes in isolated QA using existing flex_platform_admin_reader (no writer membership required). Console routes to core API when edit mode is off; editing remains explicitly gated. No migrations, live QA changes or new write permissions.
- Added regression tests for restored read-only routing, catalog/price history UI, no edit buttons, preview-only password exception and reader role; canonical recovery RU/KG/EN and invite return. Candidate tests pending; no merge or cloud acceptance yet.
- #588/#590 old heads remain intact. Old code not blindly merged. Stage 0 remains open pending final CI and native merge acceptance.

## 2026-11-26 — Stage 0/1 accepted; Stage 2 preparation
- PR #614 merged at `7f6055ddbb0047d84d7642530e42991a050840b0`; 42/42 workflows SUCCESS, matching deployment modules, FLEX-only scope. Stage 0 ACCEPTED.
- Stage 1 ACCEPTED: 25/25 active registry blobs match; 0009 frozen; 46/46 live commercial tables FORCE RLS. Independent archive restore from verified backup branch br-crimson-frost-bajgmcdf on Ubuntu PostgreSQL 16.15: SHA256 05244576a8645078ba0c55218795b7ae50604c5df871e3cc73ca55e41ec279c6, 52/52 data digests, 7/8 raw metadata categories, sole raw ACL difference equivalent owner default; normalized ACLs and 594 effective privileges match. Exact 21-row rehearsal applied 0022–0025 then 0026–0031, repeat pending 0, 31 records, 30 applied, zero real payments. Integrated CLI/restore run 45756314282; owner isolation job 139695644728. Evidence PR #614 comments 7183379783 and 7183470973.
- Stage 2 code preparation: customer acceptance now respects the existing verified password login only in FLEX QA/Vercel Preview with catalog drafts enabled. Signed token verification, live membership, hotel scope, non-inherited writer role, digest/acknowledgement checks and production MFA boundary unchanged. Source/deployment mirrors updated together. Existing CI required; no extra tests added. No active QA migration/deployment authorization inferred. Stage 2 remains IN PROGRESS; owner approval must identify accepted final SHA and Neon QA target. Production NO-GO.

## 2026-11-26 — QA owner invitation candidate
Stage 2 actual cloud account inventory: one active verified SUPER_ADMIN, two QA hotels, no owner membership/grants. Real reset mail delivered, correct canonical QA origin and RU/KG/EN, no password changed. Added operator-only owner invitation path: existing first-admin bootstrap unchanged; verified email token, preassigned subject, QA Preview password gate, one-use transaction, no commercial-schema grants to identity runtime. Operator command `scripts/marina_flex_issue_qa_owner_invite.mjs` limited to the two named QA hotel IDs and explicit exact release approval; requires existing verified SUPER_ADMIN and separately approved distinct mailbox. Existing Resend mail transport, no token logged. No live accounts or access changes made by this PR. This is test-owner provisioning, not the full production SUPER_ADMIN user management UI, which remains to be implemented. Existing first-login PostgreSQL CI extended with the new invitation path. Cloud browser acceptance remains open.

## 2026-11-26 — QA invitation delivery recovery
PR #617 integrated at `eba7ce3c1e97ebd4687df672910d2714c687c985`, 42/42 CI, matching API/Console Preview, 31 migration records and 51/51 FORCE RLS. Owner A membership and grant were preprovisioned with explicit continuation approval; account not activated. External invitation delivery was not confirmed; no repeat send through blocked external tool. Add ordinary user-initiated resend on existing enrollment page via already configured FLEX account mail. QA Preview password mode only, limited to existing operator-issued owner record, mailbox-bound, 24h recovery window, 2-minute cooldown, at most three replacement deliveries. No new registration, access grant, migration, token disclosure or credential changes. Existing CI exercises renewal of expired invite, concurrent retry, unknown email, old-link rejection and login. Cloud delivery remains unverified until mailbox owner requests invitation in the UI. Stage 2 IN PROGRESS; Production NO-GO.

## 2026-11-26 — SUPER_ADMIN recovery feedback
Cloud release `7be9d73b1a8d4b713b2faa92e2079970bd916b84`: CI 42/42, API/Console same SHA, owner invitation delivered and HOTEL_OWNER activated with a live session. SUPER_ADMIN reset submitted; reset record remained active, credential unchanged. Runtime log has no concrete rejection reason (TLS library warning only); required auth runtime privileges confirmed. Map bounded Better Auth error codes/status into RU/KG/EN feedback, allow fresh link request and record safe failure classification. No credentials logged, no changes to active password, privileges, DB or PMS. Root cause of live rejection not yet proven. Stage 2 remains open until actual SUPER_ADMIN login and commercial browser acceptance.

## 2026-11-26 — Stage 2 commercial regression for the deployed login mode
Active QA `4de7024d7c8e5b0680e726f635bcd250c40c391a`: both roles successfully authenticated by the owner; SUPER_ADMIN password recovery succeeded (credential update and fresh session confirmed). Catalog, hotel registry access observed. Existing two-hotel browser scenario passed on disposable PostgreSQL with TOTP; no live commercial offers/agreements yet. Add a second independent disposable CI run with exact preview/password gates, real email/password form submissions, role-bound sessions, same offers, customer acceptance, cross-hotel rejection and persisted synthetic journal; retain TOTP run. No active credentials, live session cookies, cloud DB or production changes. This does not substitute for actual cloud browser acceptance.

## 2026-11-26 — Cloud hotel registration defect
Owner screenshot: registration reports Failed to fetch, no new hotel in active QA. Current deployment runtime logs do not contain the request; onboarding writer membership/schema/table privileges confirmed. Root cause of network failure not established. Add bounded request timeouts, localized retry guidance and preserve the same idempotency key for retries; add a password-mode disposable browser regression for interrupted request and successful registration, explicitly enable onboarding only in that fixture. No live records created, no changes to auth or production.


## 2026-12-01 evening — audit task stage 1 (append-only)

Exact audited integration HEAD `cf69a6845bd466a5ad30a50ac5491b570b84a67b`; GitHub PR #628 is already merged, not an open draft. New task forbids live Neon/Vercel access, so historical cloud observations are explicitly not fresh verification. No defect closed merely on code presence or a green workflow.

Prior approved release actions: #625 merged, 0032–0037 applied to existing FLEX QA; #626/#627/#628 merged; both QA services historically confirmed READY/HTTP 200 at `cf69a68`. Prior registry observation: 4 hotels, 37 registry rows, 36 applied, 0009 frozen, zero confirmed payments; no active acceptance or synthetic journal rows. These are historical, not rechecked under this task. Latest archive statement of 21 entries is an older baseline. New audit work stops before any live access. Production NO-GO.

| Workflow at audited HEAD | Run ID | Result |
|---|---|---|
| MARINA Shared RC3 Source Integrity CI | 46627388023 | SUCCESS |
| n8n Resort Core Contract CI | 46627387889 | SUCCESS |
| MARINA Two-Property Isolation and Restore CI | 46627387856 | SUCCESS |
| MARINA FLEX Refund and Cash Reconciliation | 46627388013 | SUCCESS |
| MARINA SMART AK BERMET CI | 46627387818 | SUCCESS |
| MARINA FLEX Paid Renewal Guard | 46627387711 | SUCCESS |
| MARINA FLEX Hotel Onboarding Security | 46627387680 | SUCCESS |
| PostgreSQL Backup Restore CI | 46627387710 | SUCCESS |
| PMS Owner Grid CI | 46627388019 | SUCCESS |
| PMS Chessboard Mutation CI | 46627388061 | SUCCESS |
| MARINA FLEX Pricing Contract | 46627388058 | SUCCESS |
| Resort Core CI | 46627388073 | SUCCESS |
| MARINA Shared Live Browser PostgreSQL CI | 46627388151 | SUCCESS |
| MARINA FLEX Invoice and Ledger Contracts | 46627387789 | SUCCESS |
| MARINA FLEX Agent Investor Earnings | 46627387950 | SUCCESS |
| Hotel Business Date CI | 46627387954 | SUCCESS |
| Database Dependency Security CI | 46627388336 | SUCCESS |
| MARINA SMART Full Stack Synthetic Smoke | 46627387886 | SUCCESS |
| MARINA SMART Hotel Setup CI | 46627388120 | SUCCESS |
| Control Center Monorepo Contract CI | 46627388004 | SUCCESS |
| Resort OS Release Gate | 46627388214 | SUCCESS |
| MARINA FLEX Control Plane Security | 46627387990 | SUCCESS |
| MARINA FLEX Foundation Contract | 46627387977 | SUCCESS |
| MARINA FLEX Catalog & Drafts P0 CI | 46627387702 | SUCCESS |
| Hotel Operations CI | 46627387804 | SUCCESS |
| Telegram Sales CI | 46627387875 | SUCCESS |
| Realtime PMS and Dining CI | 46627388113 | SUCCESS |
| Unified Inbox CI | 46627387969 | SUCCESS |
| MARINA SMART Isolated PostgreSQL API Smoke | 46627387819 | SUCCESS |
| MARINA FLEX Integrated QA Restore and Scope | 46627387952 | SUCCESS |
| Automation Contract CI | 46627388011 | SUCCESS |
| Staff Voice CI | 46627388225 | SUCCESS |
| MARINA FLEX Console Read-Only CI | 46627387664 | SUCCESS |
| MARINA SMART API Image CI | 46627388099 | SUCCESS |
| Three Crowns Dependency Security Inspection | 46627388144 | SUCCESS |
| AI Sales Draft CI | 46627387956 | SUCCESS |
| NFC Deferred Scope CI | 46627387937 | SUCCESS |
| Management Final Acceptance CI | 46627387974 | SUCCESS |
| Data Intake Integrity CI | 46627387844 | SUCCESS |
| Owner Ops Corrections CI | 46627388171 | SUCCESS |
| Three Crowns Single Server Production Package CI | 46627387936 | SUCCESS |
| Three Crowns Full Staging Gate | 46627388253 | SUCCESS |
| marina-flex-qr-contract-ci.yml | — | NOT RUN / no run returned |
| marina-flex-signed-qa-settlement-ci.yml | — | NOT RUN / no run returned |
| marina-flex-subscription-ci.yml | — | NOT RUN / no run returned |

42 workflow runs returned, all success. 11 of the 14 named FLEX workflows returned; the other three NOT RUN, not PASS. Skipped-job audit for every workflow and handoff condition is stage 2, not yet complete.


## 2026-12-01 evening — stage 2: workflow scope and SQL contract order

- Exact integration HEAD `cf69a6845bd466a5ad30a50ac5491b570b84a67b`: all 42 workflow runs inspected; the only skipped job observed was `marina-smart-scope-handoff` in staging-full-gate-ci.yml, run 46627388253, job 142572575887. Its sibling job 142572573062 succeeded. The condition requires pull_request AND a head_ref prefix in marina-smart/, railway/marina-, fix/marina-, feat/marina-, prep/marina-, release/marina-, test/marina-shared-. FLEX branch `fix/flex-subscription-management-20261201` and integration branch `qa/flex-pilot-20261124` do not match. This is an intentional scope handoff, not a failure or a pass. Do not modify unrelated staging workflow.
- Missing FLEX workflow runs are not skipped jobs: QR Provider Contract, Signed QA Settlement, Subscription State Contracts have only path-filtered pull_request and workflow_dispatch triggers. Their paths were not changed by #628. Their separate runs on this exact HEAD are NOT RUN. Do not activate payment/QR routes to manufacture coverage; integrated disposable SQL replays already exercise historical sandbox fixtures.
- `.github/workflows/marina-flex-integration-ci.yml` lines 105–179: all 37 preview migration files (including 0009 only in disposable fixture) before seed. Nine SQL scripts in order: marina_flex_rls_isolation_contract.sql → marina_flex_restore_acceptance.sql → marina_flex_schema_contract_test.sql → marina_flex_subscription_sql_contract.sql → marina_flex_invoice_ledger_sql_contract.sql → marina_flex_refund_reconciliation_sql_contract.sql → marina_flex_catalog_draft_sql_contract.sql → marina_flex_qa_settlement_fixture.sql → marina_flex_partner_earnings_sql_contract.sql. RLS and restore acceptance on source, restore acceptance repeated on restored DB, remaining seven on restored DB. Run 46627387952 job 142572573179 SUCCESS. No missing contract. Incremental runner job 142572572277 confirms `FLEX migrations: 0 pending; 0009 remains frozen`. No CI modifications necessary for 2.1/2.3.

### Stage 1 documentation HEAD `1d00de7059710a995c4afb49968ca35a980c1950` (observed snapshot)

| Workflow | Run ID | Observed result |
|---|---|---|
| Three Crowns Single Server Production Package CI | 46629978000 | IN_PROGRESS |
| Three Crowns Dependency Security Inspection | 46629977841 | SUCCESS |
| Database Dependency Security CI | 46629977764 | SUCCESS |
| MARINA FLEX Control Plane Security | 46629977757 | SUCCESS |
| Hotel Business Date CI | 46629978133 | SUCCESS |
| MARINA FLEX Foundation Contract | 46629977801 | SUCCESS |
| MARINA FLEX Integrated QA Restore and Scope | 46629977751 | SUCCESS |
| MARINA FLEX Console Read-Only CI | 46629977811 | SUCCESS |
| MARINA FLEX Catalog & Drafts P0 CI | 46629977795 | SUCCESS |

Unlisted workflows have no run returned; NOT RUN on this exact SHA. In-progress items are NOT VERIFIED until complete; not PASS. New report commit will have its own CI.

## 2026-12-08 — FLEX QA release and permanent execution regulation
- Owner approved continuing existing plan, deploying verified QA only, and persistent execution instructions in `docs/flex/FLEX_EXECUTION_REGULATION.md`. This supplements rather than replaces roadmap edition 1.0. Roadmap original file not present at the previously checked repository path; stage sequence reconciled against this release record and FLEX_DEFECT_REGISTER.md, not a claimed full reread of the original document.
- Tested SHA 773db302009dab4610e1f83aa00e36b7cf61ee36: 11/11 FLEX workflows SUCCESS; connected-console-api-postgres job 147303952982, admin-api-contract 147303953531, disposable-postgresql-16 147303953650, Console run 48015658359, integrated QA restore/scope 48015658246. Full cloud user acceptance not inferred.
- Preview deployments READY on exact SHA: API dpl_DKKa2YJ2ZR7JYxN5E2gU1erUwvau, Console dpl_CFnCKM6X9qfZH56m4nfq3nBab1vT. Reassigned only existing QA aliases marina-smart-flex-api-qa.vercel.app and marina-smart-flex-qa.vercel.app. Rollback references: API dpl_Dn811y5j75uifCDU8LsQE5SgiRBq, Console dpl_BVkTZVbqYAbdiZjEz4fcmEabaugH.
- Post-assignment actual HTTPS /health and /api/status returned 200, both build_sha 773db302009dab4610e1f83aa00e36b7cf61ee36; API QA_MANAGEMENT_DRAFTS, isolated_neon and least_privilege=true; Console SAFE_QA, configured=true and identity_ready=true; both payments_enabled=false/payouts_enabled=false. Migration registry 38 (37 applied, 0009 skipped) previously confirmed in Neon. No new accounts, commercial acceptance, journal rows, real payments or production changes in this release step.
- Next: continue catalog/tariff/contracts/subscriptions/finance residual cloud acceptance only where available without impersonation; use passing disposable CI evidence and preserve unresolved cloud acceptance. Proceed to SUPER_ADMIN gaps, then SALES_AGENT, PARTNER, INVESTOR, analytics and remaining owner-approved sequence. No extra audit or architecture.

## 2026-12-08 — SUPER_ADMIN registry release / relations scope
- 3f6db503ce25d643887b1bc2a0947136de14e3d6: 11/11 FLEX workflows SUCCESS, including Console 48021217649, Control Plane 48021217623, Catalog/Browser 48021217906 and integration 48021217750. Registry pagination, active-only KPI and commercial workflow card scope are verified in disposable CI.
- API preview dpl_NBWpDFFTwWVmXQ51LbWS6LYVbTjL and Console preview dpl_98FX7cmTZ3kfXJo6oQBUCNwzQ3aN READY at that exact SHA. Existing QA aliases reassigned only after HTTPS smoke checks. Final /health and /api/status both 200 and matching SHA; payments and payouts false. Previous rollback previews dpl_DKKa2YJ2ZR7JYxN5E2gU1erUwvau and dpl_CFnCKM6X9qfZH56m4nfq3nBab1vT retained.
- Next code change binds agent assignment form to original hotel, rejects stale/wrong-role submit, duplicate in-flight requests, mismatched read scope, and stale UI refresh. Targeted mock regression PASS; new exact-commit CI pending. No assignment recorded in cloud, no actual commissions, no DB changes.
- Continue SUPER_ADMIN commercial relations then SALES_AGENT. Cloud customer acceptance and commercial operations remain unverified without impersonation; do not block other work. Production untouched.

## 2026-12-08 — SALES_AGENT portfolio checkpoint
- 57e0636d712553603f8bc9380dcceb0f30061b5c: 11/11 FLEX CI SUCCESS, including Console 48022221279 and Agent Investor 48022221798. Admin assignment form scope regression confirmed. Active QA remains 3f6db50 until next consolidated tested release.
- Consolidate the existing server-scoped current QA assignments and period ledger-by-hotel in SALES_AGENT UI. Preserve historical earnings after release; distinguish no period entries (null amounts) from zero net after reversals; export the captured response period, assignment state and date. Separate historical attribution label from current QA assignment. No new accrual, payout, access grant or architecture. Targeted JS portfolio regression PASS; CI pending. Remaining: commercial commission recognition rules not approved, real payment gate frozen; continue participant workflows with existing permitted QA scope.

## 2026-12-08 — PARTNER document and journal checkpoint
- Continued from 19f7e3f (agent portfolio, targeted regression previously passed; CI was still running at inspection). Active QA remains 3f6db50 until consolidated release gates pass.
- Partner proposal table now reflects the latest actual document state rather than labeling every recorded/ended document as a draft. Reversal choices show only remaining reversible original accruals, exact integer minor-unit calculations preserve partial reversals, zero balance and recoverable amounts; validate input against selected source/test payout balance before submission, while preserving authoritative server revision/amount checks. No new financial permissions, no real operation. Targeted pure JS checks PASS, integrated CI pending.

## 2026-12-08 — INVESTOR operation bounds and PARTNER CI correction
- At f647bfd: 10/11 FLEX workflows PASS; Console 48024512636 failed because the test extracted the old helper signature. Corrected extraction and verified it in Node VM. No financial contract weakened.
- INVESTOR: show test contribution only for active investor's latest unfunded proposal; derive completed-month bounds in Asia/Bishkek, preserve partial test payout for its actual month, suppress new monthly events beyond bonus end, and validate operation/date/amount before posting. Existing server remains authoritative; no new payments, grants or DB changes. Eight targeted investor cases PASS, corrected PARTNER extraction PASS, syntax PASS. Consolidated exact-commit CI pending. Active QA remains 3f6db50.

## 2026-12-08 — commercial analytics daily reconciliation
- e7f3528: 11/11 FLEX workflows SUCCESS at this inspection. Remaining release gates must pass before QA alias changes.
- Analytics now includes every calendar day of the selected Bishkek period, zero-activity days, receipts, refunds, net and event counts. CSV captures response period and exact rows, not mutable current UI selection. Added disposable HTTP contract for day/week/month reconciliation, hotel count reconciliation and actual-money freeze. Targeted SQL/CSV/syntax checks PASS; exact new commit CI pending.

## 2026-12-08 — analytics acceptance and cross-cabinet scope
- e7f3528e508f94f51f2fd0c6529fdbba76e18bf6: 11/11 FLEX CI SUCCESS, deployed exact SHA as API dpl_GgU2kPX5vrTAaR4rskxBPPehPJCh and Console dpl_3br3uvJvctRAJcYLxLr6Nr2p9MDi, both Preview READY. Existing QA aliases verified HTTPS 200, same build SHA, payment/payout false. Previous rollback dpl_NBWpDFFTwWVmXQ51LbWS6LYVbTjL / dpl_98FX7cmTZ3kfXJo6oQBUCNwzQ3aN retained.
- b09a7c4: 11/11 FLEX CI SUCCESS, including Catalog/HTTP 48027012950. Daily analytics reconciliation contract accepted on disposable PostgreSQL; not cloud business acceptance.
- Bind all seven commercial customer-operation forms to originating hotel; stale form, incorrect role, duplicate submission rejected before request; stale/mismatched profile, agreement and subscription-plan responses excluded. Owner acceptance remains owner-only, admin documented acceptance remains distinct. Targeted 11 cases PASS; new CI pending. No cloud acceptance fabricated or real money enabled.

## 2026-12-08 — UI consistency and responsive controls
- 263fd13 at inspection: 11/11 FLEX workflows SUCCESS. Do not claim full cloud acceptance.
- Fix incorrect read-only badge in writable management QA (RU/KG/EN), safe saved language/theme fallback, parent navigation active state, accessible period/theme state. Keep original branding and colors. Bound long table text, improve form/textarea and checkbox layout, native dark/light controls. Targeted UI assertions and JS syntax PASS; full browser matrix not yet verified. No business changes or new permissions.

## 2026-12-08 — residual defect checkpoint
- 0096d20: 10/11 FLEX workflows SUCCESS. Console 48029702851 job 147351245950 failed only at the existing password-only identity panel test: extraction ran into the newly added savedUiChoice function. Corrected the boundary, retained all original assertions; exact regression passes in Node VM. No authentication or application code changed.
- FLEX-020/021 residual PR inspection: #588 head c849fab1708414148cee9804b581b766be71e2a1; #590 head 5de823e48d494a7a3c4c3a3ed2145555bb5e9ba3. The current identity implementation is newer: verified email, exact token hash and subject binding, server-side session expiry, disabled cookie cache, QA-only password flag, 900-second reset token and session revocation are present. The previous isolated auth/session proofs remain applicable; old PRs not merged, no downgrade. Comparison was targeted to auth/session source, not an exhaustive patch acceptance; residual review not fully closed.
- Active QA remains e7f3528 until next exact SHA passes all gates. No Production, payment or database modifications.

## 2026-12-08 — residual auth initialization recovery
- 6d6101b Console Read-Only CI 48030708015 SUCCESS. Other profile gates were pending at inspection.
- FLEX-020/021: fixed a cached rejected initialization promise in canonical Better Auth adapter. Failed requests still fail closed, failed pool is disposed, next request re-runs original database/role/schema/privilege checks; concurrent successful requests share one handler. Existing QA gate checked even with cached handler. No change to identity, password or commercial authorization policy. Targeted Node test passed for transient failure, wrong scope, concurrent retry and disabled gate; syntax PASS. Exact new CI pending.
- Legacy #590 custom redeemRecovery is superseded by canonical Better Auth recovery (900 seconds, required verified email, revokeSessionsOnPasswordReset), which was already verified in disposable integration. Do not restore redundant legacy SQL recovery. Full historical PR comparison remains limited to relevant auth functions.
- Production and cloud database untouched; active QA e7f3528 until approved gates pass.

## 2026-12-08 — consolidated FLEX QA release and acceptance checkpoint
- Exact release 0db6a00709e9bfe1fb5cdd89950db205d36c803f: all 11 FLEX workflows SUCCESS. Catalog & Drafts P0 48031116236, jobs 147356061424 / 147356061633 / 147356061677 all SUCCESS; Console 48031116262; Agent Investor 48031116311; Integrated QA Restore and Scope 48031116401.
- Vercel API dpl_FGmEpqmWESWhPkWdQhg7PMaBDqc7 and Console dpl_V8Ab7XP8z2SUa1osRVfQPajzyuVg, both READY Preview, exact commit. Unique URLs passed HTTPS 200 and exact build_sha, least_privilege/configured/identity_ready checks; existing QA aliases assigned and rechecked with identical results. Payments/payouts false. API unauthenticated /v1/me HTTP 401. No Production change.
- Rollback pair retained: API dpl_GgU2kPX5vrTAaR4rskxBPPehPJCh, Console dpl_3br3uvJvctRAJcYLxLr6Nr2p9MDi, e7f3528. Rollback would restore both QA aliases together and recheck health; no DB migration in this release.
- Programmatic acceptance confirmed for analytics, cross-cabinet operations, UI changes and identity retry. Full role × locale × theme × viewport browser matrix not established by the available evidence; historical PR comparison targeted, not exhaustive. No new defects reported from this CI run.
- Stage 14: use existing disposable acceptance evidence for catalog, contracts, subscription lifecycle and journal; do not repeat completed tests merely to create reports. Owner personal confirmation of cloud login preserved. Actual cloud customer acceptance, full commercial workflow and real payment/commission policy remain unconfirmed; never manufacture a customer's signature or financial transaction. QA payments/payouts frozen. PMS telemetry source not connected; actual profit not asserted. Stage 15 preparation only; Stage 16 requires separate permission.

## 2026-12-08 — stage 14 commercial acceptance / stage 15 available preparation
- Released application remains exact 0db6a00709e9bfe1fb5cdd89950db205d36c803f (11/11 successful CI and verified QA aliases); HEAD dc32e53 is documentation-only. Existing disposable E2E evidence reused, no repeat CI or cloud acceptance fabrication.
- Read-only cloud QA state (Neon project frosty-art-51219188, branch br-spring-rice-bak1xu5l, flex_qa as flex_qa_owner): 4 hotels, 0 ACTIVE, 1 active HOTEL_OWNER membership, 1 agreement, 1 internal approval, 0 customer acceptances, 1 installation completion, 0 hotel links, 0 QA activations, 0 QA cash events, 0 partner/investor financial events, 0 confirmed payments, 38 migration records. Actual cloud commercial scenario NOT ACCEPTED; owner login previously confirmed, no duplicate sign-in requested.
- Recovery preparation: current Neon history retention 21600 seconds (6 h), no automatic snapshot schedule, existing manual snapshot snap-holy-heart-ba93cmic dated 2026-12-01, existing independent restore branch br-bold-moon-bafue40z READY (older recovery evidence). Requested new temporary QA snapshot flex-qa-release-0db6a00-20261208 with expiry 2026-12-15; Neon refused HTTP 422 snapshots limit exceeded (request 067655c7-d439-461a-a975-575828f0140c). New backup NOT CREATED. Do not delete existing snapshot or restore branches to free quota without separate approval; do not buy capacity. External encrypted backup not confirmed. FLEX-010 latest cloud recovery checkpoint remains OPEN.
- Go/no-go: isolated QA code and deployment accepted for existing tested scope. Commercial Production NO-GO until actual customer acceptance/verified hotel linkage, required financial policy and production release gates, approved backup/recovery arrangements, and explicit owner authorization. Preserve existing QA rollback pair e7f3528 and exact live 0db6a00. No data writes or Production changes. No new resources or schedules were created.

## 2026-12-08 — stage 14 residual PARTNER operation consistency
- Fixed incorrect document actions when partner inactive, an existing documented version for same hotel/partner remains current, or document ended. Date bounds match server. Accrual hidden for inactive partner; reversal/test payout retain server-authorized historical behavior. Duplicate/disconnected form and wrong role guarded. New proposals submit the revision from the loaded snapshot rather than refreshing it just before write; authoritative 409 preserves concurrent changes. Partner own documents and journal now use one repeatable-read snapshot in both mirrored API files.
- Targeted Node regression PASS (document eligibility, revision isolation, no hidden refresh); Python/JS syntax PASS. No real commercial data created, no permissions or payment policy changed. New exact-commit CI pending, active QA remains 0db6a00.
- Backup quota remains the recorded Neon 422. No new snapshot or deletion; no approved independent external backup destination identified. Do not claim current backup.

## 2026-12-08 — stage 14 residual INVESTOR plan eligibility
- 8c34456c6f6423d73c916dfdcd979a0571d73271: 11/11 FLEX workflows SUCCESS; PARTNER correction accepted by CI.
- Investor plan form now excludes inactive investors and any investor with a previously registered test contribution (server already prohibits replacement). Hotel eligibility matches latest plan of every investor, including inactive investors; old superseded reservations are not counted. Switching investor clears and disables conflicting hotels while retaining eligible selections. Original revision retained, role/disconnected/duplicate guards, exact approved tiers, distinct available hotel IDs and 1–50 bound verified before request. Funded proposals visibly distinguished without claiming real funding. Server checks unchanged.
- Targeted Node regression PASS; syntax PASS; exact new CI pending. No cloud commercial writes, permissions or payments changed. Active QA remains 0db6a00 until consolidated release accepted. Backup quota and cloud commercial acceptance remain unresolved.

## 2026-12-08 — consolidated PARTNER / INVESTOR QA release
- Exact candidate c1fbc5bfcb8b7c0bb3d4accaae2bc16da51533ae: 11/11 FLEX workflows SUCCESS. Catalog & Drafts 48036187094 (admin API 147373433006, disposable PostgreSQL 147373433446, connected Console/API/Postgres 147373433697 all SUCCESS). Agent/Investor 48036187245 (two-hotel SQL and signed HTTP isolation 147373433420, cash-only payout calculations 147373433960 both SUCCESS). Console 48036187506; integrated restore/scope 48036186889.
- API dpl_7J4frdMpgW8eRPPLHiWZfZdUrLbJ and Console dpl_ATW92h2kLo7Cvw8rL9rJoD1S7sks READY Preview at exact commit. Unique HTTPS checks passed before assigning existing QA aliases. Post-assignment /health and /api/status HTTP 200, matching build SHA, least_privilege/configured/identity_ready true, payments/payouts false.
- Previous rollback pair 0db6a00 retained: API dpl_FGmEpqmWESWhPkWdQhg7PMaBDqc7; Console dpl_V8Ab7XP8z2SUa1osRVfQPajzyuVg. No migrations in this release.
- FLEX-014/015 latest participant controls accepted in CI and published to QA, not real investment or partner settlements. Remaining full browser matrix, historical residual comparison and active cloud customer commercial acceptance are not established. No actual commercial data written, no real payments/payouts or Production changes. Backup limit (Neon 422) remains unresolved; existing snapshot retained. Stage 14 remains open for actual cloud business acceptance; Stage 15 preparatory evidence and rollback documented. No new tasks, schedules or additional paid resources.

## 2026-12-08 — remaining subscription lifecycle control consistency
- Active QA c1fbc5b remains the last verified deployment. Corrected lifecycle client to match explicit server transitions; unknown/cancelled states offer no mutation. Future grace end date minimum is calculated in Asia/Bishkek, revalidated at submit. Role, original hotel, connected form, duplicate submission, valid revision and nonblank reason checked before mutation; stale response cannot rerender another hotel. RU/KG/EN validation. Server rules and payment freeze unchanged.
- Targeted Node regression PASS (Bishkek midnight, permitted transitions, wrong role, detached/duplicate form, expired grace, stale response); JS syntax PASS. Initial local test fixture used incorrect UTC boundary, corrected to 18:00 UTC and passed. Exact new CI pending. No actual cloud customer acceptance, subscription activation, cash event or production changes.
- Existing backup limit remains unresolved. No extra resources or tasks created.

## 2026-12-08 — acceptance evidence closure for FLEX-018/019
- FLEX-018/019: TEST PASS / closed for the deployed c1fbc5bfcb8b7c0bb3d4accaae2bc16da51533ae candidate. Actual existing Catalog & Drafts P0 admin-api-contract log, job 147373433006: 14 unittest cases OK, mirrored module parity test passed, full API matrix printed "PASS 288 API flag combinations; no database connection". The matrix checks QA/production/unset environment, Vercel target, password/onboarding/linking/catalog/settlement flags, incomplete startup rejection without DB connection, and disabled real payment/payout routes. This is code/route acceptance, not an assertion that all production configuration exists.
- FLEX-020/021 legacy read-only catalog behavior: the same job ran test_legacy_catalog_reads_survive_disabled_writer_gate successfully. Canonical recovery and bound identity already tested. PR #588 and #590 remain open/unmerged; no blind merge or deletion. Full historical UX comparison not established.
- Latest lifecycle candidate 1988528017cbf415929b5b7f127be9396fd50129: Console 48039767427 SUCCESS, Control Plane 48039766992 SUCCESS, Agent Investor 48039767154 SUCCESS, Pricing 48039767282 SUCCESS, Invoice Ledger 48039767471 SUCCESS, Paid Renewal 48039767036 SUCCESS. Remaining 5 checks were not complete at inspection. Documentation-only checkpoint; no application change; retain 1988528 as exact pending candidate and do not redeploy for this note. Active QA c1fbc5b.
- Stage 15 operational decision: pair API and Console rollback only to the recorded 0db6a00 Preview deployments if active QA regresses; no DB rollback required for these code-only releases. Production remains NO-GO pending current recovery evidence, real customer acceptance/verified hotel link, approved real-money policy and owner authorization. Neon snapshot quota cannot be resolved by deleting existing recovery evidence or buying capacity autonomously. Existing independent restore remains preserved. No new tests, resources or schedules created.

## 2026-12-08 — accepted subscription lifecycle QA release
- Exact application SHA 1988528017cbf415929b5b7f127be9396fd50129: all 11 FLEX workflows SUCCESS. Console 48039767427, Catalog & Drafts 48039767031 (connected 147385698332, disposable PostgreSQL 147385698750, admin API 147385699099 all SUCCESS), integrated restore/scope 48039767459. Documentation-only successor 5e939f7 does not change application bytes.
- API dpl_9aQ2EigzTwKqCxuKRMqtT5Dtf7Ey and Console dpl_3DpEAs2kWTW7Ypz9U36kMq6vqY7E both READY Preview, exact SHA. Unique and stable QA HTTPS endpoints passed HTTP 200, matching SHA, least_privilege/configured/identity_ready true, payments/payouts false.
- Retain previous rollback pair c1fbc5b: API dpl_7J4frdMpgW8eRPPLHiWZfZdUrLbJ, Console dpl_ATW92h2kLo7Cvw8rL9rJoD1S7sks. No database migrations in this release. FLEX-006 latest lifecycle controls code accepted and published; actual cloud subscription activation remains not performed.
- Existing recovery evidence reviewed; no verified current external encrypted backup destination or new snapshot. Neon snapshot limit remains unresolved; no existing copy removed, no quota purchase, no new schedule. Stage 14/15 remain gated by actual customer acceptance, verified hotel linkage, real-money policy, current backup evidence, remaining visual acceptance and separate owner authorization. Production untouched.

## 2026-12-08 — FLEX-017 targeted profile and theme correction
- Continued from accepted 1988528 / docs HEAD 79a1c7a, following owner's updated ordered closure instruction. Fixed profile name/email/password forms to use shared responsive layout and standard action buttons. Removed conflicting identity primary foreground override; adjusted existing teal gradient endpoint and light-theme primary/period foreground to meet 4.5:1 normal text contrast at tested endpoints. Empty profile statuses no longer take extra space. Existing labels RU/KG/EN and design palette retained; no authorization or business changes.
- Targeted Node regression PASS: profile form markup in all three locales, computed gradient endpoint contrast, and CSS foreground rules; JS syntax PASS. This is not a full browser matrix. SentinelX Chromium refused launch because snap disallows the service user; no host permission change. Full visual acceptance remains open. Exact new CI pending; active QA remains 1988528.

## 2026-12-08 — residual legacy PR functions / visible financial freeze
- Compared unique function names in legacy #588/#590 app.js, enroll.js, server.mjs, mfa-bridge.mjs against 3265e98; only old #590 browser refreshPlatformSession and frozenBadge remained in those files. Exact tips c849fab and 5de823e reviewed: disposable CI rate-limit isolation + successful HTTP/password session assertions are present verbatim in current first-login-postgres; complete recovery locale dictionary, hash removal, reset autocomplete and canonical recovery/session revocation are already covered by current tests. Server commercialSession verifies exact bound identity and renews on authorized requests, so redundant legacy per-request client refresh not restored. Previous source comparisons of identity adapter/gate and legacy recovery remain applicable. No auth downgrade.
- Restored useful legacy financial freeze indication directly in BILLING hold, invoices, obligations, SALES_AGENT/INVESTOR earnings and PARTNER, using existing localized frozen-badge and footer copy. This keeps the warning visible in mobile financial views where the sidebar is hidden. Replace raw QA_ONLY_NOT_BANK_RECONCILED/QA_ONLY provenance codes with RU/KG/EN descriptions; unknown sources remain explicitly unverified. No financial gates altered.
- Targeted Node test PASS, syntax PASS. Legacy PRs retained; unique compared behavior accounted for, remaining full visual acceptance tracked under FLEX-017. Broader historical patch equivalence is not claimed. Exact new CI pending; active QA still 1988528. No DB, Production, resource or schedule changes.

## 2026-12-08 — accepted FLEX interface QA release and recovery checkpoint
- Exact application SHA 7dc40ba9aa1082d363cb1fa7c1a6ba5381a6e211: all 11 FLEX workflows SUCCESS, including Console 48045885457, Catalog & Drafts 48045884362, integrated restore/scope 48045884368. Latest profile, theme and localized financial warning changes accepted in CI.
- API dpl_JB941ArznbQQ1gsJX1B2i9P8ciho and Console dpl_BFXvVQbqJubE7DQHdeJUgwRRWQYZ both READY Preview at exact SHA. Unique and stable QA HTTPS endpoints returned 200, matching SHA, least_privilege/configured/identity_ready true, payments/payouts false. Rollback pair 1988528 retained: API dpl_9aQ2EigzTwKqCxuKRMqtT5Dtf7Ey / Console dpl_3DpEAs2kWTW7Ypz9U36kMq6vqY7E. No database migrations.
- FLEX-017 targeted corrections accepted; complete authenticated visual matrix remains unverified (documented Chromium service-user restriction). FLEX-020/021 unique previously compared legacy behaviors accounted for; relevant regressions pass. Do not claim exhaustive historical equivalence or merge obsolete code.
- FLEX-010: existing authorized Ubuntu backup directory identified from PR #614 comment 7183379783. Previous 336980-byte archive exists, directory permissions 0700 / archive 0600, accessible to existing service user. Native PostgreSQL client and existing local restore image available. Read-only TLS connection to exact flex_qa / flex_qa_owner confirmed with transaction_read_only=on after correcting connection environment. New archive export operation blocked by tool security; new backup and restore NOT confirmed. Do not bypass block, delete old backup, buy resources or claim encryption/restoration. Neon snapshot quota remains unresolved.
- Proceed to independent available commercial-cycle tasks subject to actual customer acceptance, authorized QA operations and existing security boundaries. Production, real payments/payouts and migration 0009 unchanged. No new tasks, branches or paid services.

## 2026-12-08 — localized tariff names QA release
- Exact application SHA 12bb4ba2cb0a807a0ab2fd24c289610c6f2e9a26: 11/11 FLEX workflows SUCCESS (Console 48049934980, Catalog & Drafts 48049935589, integrated restore/scope 48049935203). Tariff labels localized in 19 presentation replacements; canonical package values, pricing policy and server contracts unchanged. Actual helper checks and JavaScript parse passed before release.
- API dpl_9DYyKzhYnSzmgZdbx4r7DBwBfXEP and Console dpl_Crr5j2QmM36GKn9UGzX2R2yKS6Ve READY Preview at exact SHA; unique and existing stable QA endpoints verified successfully via HTTPS. API least_privilege true; Console configured/identity_ready true; payments/payouts false. Existing aliases resolved to the new pair automatically; no manual reassignment. Retain rollback pair 7dc40ba: API dpl_JB941ArznbQQ1gsJX1B2i9P8ciho / Console dpl_BFXvVQbqJubE7DQHdeJUgwRRWQYZ.
- FLEX-017 targeted localization accepted in CI; authenticated full visual matrix not verified. Commercial acceptance remains open; QA linking flag is false, actual customer acceptance and verified hotel linkage not established. Current backup/restore blocker unchanged. No DB, Production, real payments, resources or schedule changes.

## 2026-12-08 — linking UI QA release and customer acceptance display correction
- Application 07ae658ce8f168f0e01e8410d6c0b28bfec7d3c9: all 11 FLEX workflows SUCCESS (Console 48052632123, Onboarding 48052632085, Catalog & Drafts 48052631833). Hotel linking UI rejects stale cross-hotel replies and expired challenges, with a restart action localized RU/KG/EN. API dpl_8oB26qLdfRf6WW4ceTQ5y9DcK2mH and Console dpl_8pGaRrizSv4bbM9jnM3vfn2nz6aG READY Preview; unique and stable QA endpoints verified exact SHA, configured/identity_ready/least_privilege true, payments/payouts false. Rollback pair 12bb4ba retained (API dpl_9DYyKzhYnSzmgZdbx4r7DBwBfXEP, Console dpl_Crr5j2QmM36GKn9UGzX2R2yKS6Ve).
- Next code candidate 57e9bdd69129eca40e0f77cd7d20e6811233362f clarifies subscription subtotal, setup and combined pre-tax amount on the customer acceptance screen. Targeted render checks RU/KG/EN and missing amount handling PASS; JS parse PASS. Exact CI and publication pending. No tariff changes.
- QA linking remains disabled pending trusted PMS signer; no customer acceptance fabricated. Current recovery blocker and Production/payment freeze unchanged. No new database writes or resources.

## 2026-12-08 — customer contract total QA release and owner entry correction
- Exact application 57e9bdd69129eca40e0f77cd7d20e6811233362f: 11/11 FLEX workflows SUCCESS (Console 48057127865, Catalog & Drafts 48057129454, Integrated QA Restore 48057128610). API dpl_9pWcvnjf3Dqnghrsqn9BesLxRknC and Console dpl_CwAj1isw64gUetCvegsDd8YAs7zp READY Preview; unique and stable endpoints match exact SHA; least_privilege/configured/identity_ready true, payments/payouts false. Rollback pair 07ae658 retained (API dpl_8oB26qLdfRf6WW4ceTQ5y9DcK2mH, Console dpl_8pGaRrizSv4bbM9jnM3vfn2nz6aG).
- Read-only cloud QA: four PENDING hotels, only existing hotel A has one internal approval; all four have zero customer acceptances, activations and verified links. Actual customer acceptance remains a prerequisite; no impersonation or new records.
- Candidate 7c748495ec8562cac8f1e083cdb95d2e9bbddb4d fixes owner landing and subscription navigation/hotel switching: owner sees subscription tab with customer acceptance rather than default overview. JS parse and targeted start/navigation/switch checks PASS, admin behavior retained. Exact CI/publication pending. No DB, Production, auth policy or financial changes. Trusted signer and current backup blockers remain.

## 2026-12-08 — owner entry release and commercial acceptance checkpoint
- Exact application 7c748495ec8562cac8f1e083cdb95d2e9bbddb4d: 11/11 FLEX workflows SUCCESS. API dpl_6TQhiWsgPTQL2TEYYTvbffEzYhS5 and Console dpl_6iKePeWdYKiSdNZnyBryUrNtqtpu READY Preview; unique and stable HTTPS endpoints match exact SHA; least_privilege/configured/identity_ready true, payments/payouts false. Rollback pair 57e9bdd retained (API dpl_9pWcvnjf3Dqnghrsqn9BesLxRknC, Console dpl_CwAj1isw64gUetCvegsDd8YAs7zp).
- Reused existing CI evidence, no rerun: Catalog & Drafts 48059878660 / connected-console-api-postgres 147454898969 confirms isolated browser password-mode contract acceptance, recorded documentary acceptance, QA activation after reload and persisted synthetic cash journal: quote 61000 KGS, receipts 65000, refund 9000, debt 5000, discrepancy zero, real ledger unchanged. This is disposable PostgreSQL evidence, not active cloud acceptance.
- Read-only live Neon: flex_qa_read_runtime has flex_customer_acceptance_writer membership with SET true and INHERIT false; no grant change needed. Actual customer acceptances, activations, cash events and trusted deployments all zero. Existing owner must personally confirm approved QA terms for hotel A; no signature/acceptance on behalf of customer. Trusted PMS signer absent, linking remains off. Current backup limitation unchanged. No DB changes, Production, real funds, new branches or paid resources.

## 2026-12-08 — subscription and balance QA release; journal scope correction
- Exact application e855244294bcbb6aef36e6196878709ecaea10a6: 11/11 FLEX workflows SUCCESS (Catalog 48063945559, Console 48063945347, Refund and Cash 48063945558). API dpl_3uy9nmCsXikBmmsJheXaTptnpZBp and Console dpl_JDXvmc9DWXBxuiyqjbmyHA6mG3Rr READY Preview; unique and stable HTTPS endpoints match exact SHA; least_privilege/configured/identity_ready true, payments/payouts false. Rollback pair 7c748495 retained (API dpl_6TQhiWsgPTQL2TEYYTvbffEzYhS5, Console dpl_6iKePeWdYKiSdNZnyBryUrNtqtpu).
- Candidate afacb4ed5a202b59baba3096a06645af605efe2d: fail closed on foreign hotel balance rows, discard stale hotel balance responses, bind CSV export to selected hotel and agreement, and block journal switching/export while an event save is in progress. Exact saved JS syntax, targeted balance scope, journal selection and CSV export checks PASS. CI and publication pending. No server accounting logic or tariff changes.
- Actual customer acceptance, trusted PMS signer and current independent cloud restore remain open. No DB writes, Production, real funds, new resources or branches.

## 2026-12-08 — cumulative financial QA release
- Exact application d816ffec89228ffa4eb552f40f08b279c2535eb3: all 11 FLEX workflows SUCCESS (Console 48067583379, Catalog 48067582665, Refund and Cash 48067582743, Integrated Restore 48067583326). Includes afacb4ed journal scope and export corrections; no intermediate deployment necessary.
- API dpl_AAjd9pMdVjpxmUzxNpU4TtcUEbrR and Console dpl_AdBgiAKEkX7SFeiPTbVS1BiB4BPU READY Preview. Unique and stable QA HTTPS endpoints match exact SHA; least_privilege/configured/identity_ready true; payments/payouts false. Rollback pair e855244 retained (API dpl_3uy9nmCsXikBmmsJheXaTptnpZBp, Console dpl_JDXvmc9DWXBxuiyqjbmyHA6mG3Rr).
- Financial program fixes accepted and published; FLEX-007/008/009 cloud commercial acceptance remains open, as do actual customer acceptance, trusted PMS linking and current independent recovery. FLEX-011/012 program guard evidence recorded in d22b076. No DB changes or real financial operations. Continue independent SUPER ADMIN completion according to execution regulation, with outstanding commercial prerequisites retained. No Production changes, new resources or branches.

## 2026-12-08 — SUPER ADMIN registry release and hotel name scope fix
- Exact application 377c7d18a11173c7f7f9869c921c1322eff0d364: 11/11 FLEX CI SUCCESS, including Console 48073424120. Prior 376210ac Console failure 48069686206 was caused by test extraction crossing an added helper; standalone function boundary restored without removing behavior or weakening tests. Filtered exports, stale export rejection and dashboard outage handling retained.
- API dpl_BurF8JycsGrbseHycD1VCLF2W3VG and Console dpl_3zGH1XuRwZpNvjA5oeb5y8kNDKmd READY Preview. Unique and stable endpoints confirmed exact SHA, least_privilege/configured/identity_ready true, payments/payouts false. Rollback d816ffec pair retained (API dpl_AAjd9pMdVjpxmUzxNpU4TtcUEbrR, Console dpl_AdBgiAKEkX7SFeiPTbVS1BiB4BPU).
- Candidate 47a3233f4544b08dc876ea8e596dd50eb9de73bc binds hotel rename form to selected hotel, SUPER_ADMIN role and original session subject; prevents duplicate submit, rejects foreign result, ignores stale response, retains optimistic expected_name check. Exact saved source syntax and five targeted behavioral cases PASS. CI/publication pending.
- Existing commercial acceptance, trusted linking and current independent recovery remain open. No actual hotel rename, DB write, Production or real funds change.

## 2026-12-08 — SUPER ADMIN hotel rename release and trial/offer scope correction
- Application 47a3233f4544b08dc876ea8e596dd50eb9de73bc: 11/11 FLEX workflows SUCCESS (Console 48075754854, Catalog 48075754786, Control Plane 48075755229). API dpl_DLerbL2xzad1zriHYhEfLKGWTWYZ and Console dpl_CjVRmpPA7w77mSuw7UiYf49HY2oN READY Preview; unique and stable endpoints confirmed exact SHA; least_privilege/configured/identity_ready true, payments/payouts false. Rollback 377c7d18 retained (API dpl_BurF8JycsGrbseHycD1VCLF2W3VG, Console dpl_3zGH1XuRwZpNvjA5oeb5y8kNDKmd).
- Candidate 4f09d40521a646539b869b66f8dba19c1e225899 binds installation trial and commercial offer forms to selected hotel and current SUPER_ADMIN subject; blocks duplicate and invalid submission; checks trial GET/POST hotel and safe response flags, discards stale results. Exact saved syntax and targeted trial/offer scope, confirmation, duplicate, stale/foreign response, valid save and trial display checks PASS. Exact CI and publication pending. No actual trial started, price changed or offer created.
- No database writes, Production, real financial operations or other projects. Existing cloud commercial acceptance, verified PMS linkage and current independent backup/restore remain open.

## 2026-12-08 — SUPER ADMIN trial/offer release and SALES AGENT correction
- Exact application 4f09d40521a646539b869b66f8dba19c1e225899: 11/11 FLEX CI SUCCESS (Console 48076427495, Catalog 48076426905, Agent Investor 48076427022). API dpl_6eVxQQ9kkLHvh5ZSZSeJ8PUTYEW9 and Console dpl_nqSiy7fJ9QS1Fycy5zuRqTKr5rFr READY Preview; unique/stable endpoints confirmed exact SHA; least_privilege/configured/identity_ready true, payments/payouts false. Retain rollback 47a3233f pair (API dpl_DLerbL2xzad1zriHYhEfLKGWTWYZ / Console dpl_CjVRmpPA7w77mSuw7UiYf49HY2oN).
- Existing SUPER ADMIN targeted registry, rename, installation/trial and commercial offer corrections published. Remaining cloud commercial acceptance is not implied. Next independent stage SALES AGENT.
- Candidate 3db05e74ecec6fa38193ab3c9833997607e1edc5 validates admin employment submissions, revision/agent/action and frozen payout response; rejects duplicate and stale/foreign responses. Forecast rejects absent or malformed inputs instead of interpreting missing amounts as zero, assignment progress remains unknown if counts unavailable. Exact saved source syntax and targeted role, duplicate, stale, foreign response, valid save, forecast and missing-input checks PASS. CI/publication pending. No actual employment event, commission, salary or payment recorded. Existing cloud customer acceptance, trusted linking and current independent recovery remain open. Production and other projects unchanged.

## 2026-12-08 — SALES AGENT employment release and statement scope correction
- Exact application 3db05e74ecec6fa38193ab3c9833997607e1edc5: all 11 FLEX workflows SUCCESS (Agent Investor 48078921090, Console 48078920235, Catalog 48078921723). API dpl_D1a3pmX4RJvSYrjkHUVHSMdiaigf and Console dpl_9xq11NG3wGF5YPE51pRnubYfc9gC READY Preview; unique and stable endpoints confirmed exact SHA, least_privilege/configured/identity_ready true, payments/payouts false. Retain rollback 4f09d405 pair (API dpl_6eVxQQ9kkLHvh5ZSZSeJ8PUTYEW9 / Console dpl_nqSiy7fJ9QS1Fycy5zuRqTKr5rFr).
- Candidate 01d1bc40068f1d801bd40cae85690739b912e0e7 verifies participant earnings role/period/currency, discards stale session/period responses and binds agent statement export to current role, subject and period. Exact saved JS syntax and targeted earnings/foreign-role/stale-period/stale-subject/export checks PASS. CI/publication pending. No earnings calculation or approved commission terms changed. No actual employment event, payout or financial operation created.
- Existing commercial acceptance, trusted linking, current independent recovery and live authenticated role acceptance remain open. No DB writes, Production, new branches or other projects changed.

## 2026-12-08 — cumulative SALES AGENT/PARTNER release and INVESTOR correction
- Exact application ac021cbb9a3924fe50065e25176452036577a594: 11/11 FLEX workflows SUCCESS (Integrated Restore 48082561256, Console 48082561403, Agent Investor 48082561476, Catalog 48082562239). Includes 01d1bc4, 14bed67, 711bd99, 7145ad59; restored identical isolated control-plane module blobs after mirror check failed at 7145ad59. API dpl_6YhX16BGf9Wq8WibphULQt8cWfJt and Console dpl_3wANnPLvJtiDB6cVMVWCW3adF8XU READY Preview; unique/stable HTTPS endpoints confirm exact SHA, least_privilege/configured/identity_ready true, payments/payouts false. Retain rollback 3db05e74 pair (API dpl_D1a3pmX4RJvSYrjkHUVHSMdiaigf / Console dpl_9xq11NG3wGF5YPE51pRnubYfc9gC). No intermediate deployments.
- Candidate bbc87f6657f241ef9b2bf8fe7595eb97e0b88355: investor plan and journal submissions bound to session and role, verify response plan/investor/hotel/revision/amount and disabled payouts; validate required reference; investment forecast rejects stale session and duplicate submission. Exact saved JS syntax and targeted finance/plan validation, foreign IDs, duplicates and stale session checks PASS. CI/publication and authenticated role acceptance pending. No real investment/financial records created, no approved terms changed. Existing commercial acceptance, trusted linking and current independent recovery remain open. Only FLEX QA branch and projects changed.
