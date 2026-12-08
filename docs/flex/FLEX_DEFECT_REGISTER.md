# FLEX defect register
Owner roadmap edition 1.0; work strictly in current stage. CODE READY is not TEST PASS.
 
| ID | Priority | Finding and reproduction | Status / action |
|---|---|---|---|
| FLEX-018 | P0 | New simulation module absent from deployment bundle completeness and parity test list at integration SHA 128ba9e3. | CODE READY: 7f8e5a4, ceb4b710. Six module hashes match; exact final draft CI still required. |
| FLEX-019 | P0 | No direct entrypoint test matrix for enabled QA / disabled QA / non-QA registration of simulation, journal and acceptance routes. | CODE READY: ceb4b710 adds negative and positive registration contracts; CI required. |
| FLEX-020 | P0 | Divergent legacy PR #590 includes separate recovery flow, older read-only catalogue and UX logic; behavioral equivalence not fully verified. | IN PROGRESS: preserve branch, compare residual changed files and verify current supported behavior. No blind merge. |
| FLEX-021 | P1 | PR #588 differs in old session bridge/UI lines; newer session binding exists. | IN PROGRESS: preserve branch, targeted session regression; do not overwrite newer auth. |
| FLEX-001 | P0 | Cloud QA historically older than integration. | NOT STARTED in this stage; Stage 2. |
| FLEX-002 | P0 | Active migration registry historically 21; 22–25 pending. | Stage 1/2; separate approval required. |
| FLEX-003 | P0 | Acceptance writer runtime membership missing in last inspection. | Stage 1/2; separately reviewed grant. |
| FLEX-004 | P0 | Password-mode owner acceptance requires compatibility review. | Stage 2; do not modify active authentication. |
| FLEX-005 | P0 | No verified active cloud owner fixture. | Stage 2. |
| FLEX-006 | P0 | Subscription lifecycle incomplete. | Stage 3. |
| FLEX-007 | P0 | Test invoice issuance incomplete. | Stage 4; real issuance frozen. |
| FLEX-008 | P0 | Full two-hotel financial cycle not accepted in cloud. | Stage 4. |
| FLEX-009 | P0 | Launch offer paid finalization incomplete. | Stage 3/4; actual payments frozen. |
| FLEX-010 | P0 | Independent restore of current cloud QA not verified. | Stage 1. |
| FLEX-011 | P1 | Credit can remain alongside debt after refund; explicit credit application needed. | Stage 4. |
| FLEX-012 | P1 | Additional SQL constraints for synthetic journal operation sequence/refund limits require review. | Stage 4. |
| FLEX-013–015 | P1 | Agent, investor, partner workflows incomplete. | Stage 5. |
| FLEX-016 | P1 | Commercial analytics incomplete. | Stage 6. |
| FLEX-017 | P1 | Full cloud role/language/theme/viewport matrix not accepted. | Stage 8/9. |
 
No defect closed merely because code exists. No unrelated repo or active cloud changes authorized by this record.

## 2026-11-26 evidence update (append-only)
- FLEX-018/019: previous candidate dc9c72d scope and admin route contract CI PASS (45748453456, 45748453586). New HEAD requires retest.
- FLEX-020/021 remain IN PROGRESS: source comparison identified canonical recovery and exact session binding as successors of obsolete alternate implementations; added regression in d46f286 (CI pending). Legacy read-only catalog flag-off behavior and remaining UX differences need verification; preserve old heads.
- Historical Console translation/helper failures, browser PLAN_ONLY assertion and stale 25-row migration expectation: corrected in dcde564/e35066a/dc9c72d, TEST PASS at dc9c72d (45748453830, 45748453586, 45748453456). No cloud acceptance claimed.
- FLEX-010: disposable restore PASS, active cloud independent restore NOT RUN.

## 2026-11-26 — residual legacy review
- FLEX-020/021: canonical password recovery and prior-session revocation TEST PASS at a875e5f (Console 45751953090). Password-only invite return present in current source. Read-only catalogue compatibility restored in 1bcfa4a, dedicated regression tests pending. Legacy CSS not copied over approved design; full UX matrix remains Stage 8. Preserve both old PR heads.
- Unrelated shared repository CI: AK BERMET run 45751953084 failed provider-mapping persistence on a875e5f. Native retry requested; no changes outside FLEX. Do not bypass required checks.

## 2026-11-26 — Stage 1 acceptance and Stage 2 preparation
- FLEX-010 independent recovery ACCEPTED; see PR #614 comments 7183379783, 7183470973 and Ubuntu evidence. FLEX-018–021 integrated candidate TEST PASS, merged (42/42); full cloud UX deferred to Stage 8 as planned.
- FLEX-004 password-mode customer acceptance CODE READY in Stage 2 candidate. Existing QA password gate reused; no Production or permission expansion, no new MFA. CI and cloud acceptance pending. FLEX-005 cloud owner fixture still open. FLEX-001/002 current cloud update not authorized; 0026–0031 pending active database, isolated rehearsal PASS.


## 2026-12-01 evening — audit task stage 1 (append-only)

Exact audited integration HEAD `cf69a6845bd466a5ad30a50ac5491b570b84a67b`; GitHub PR #628 is already merged, not an open draft. New task forbids live Neon/Vercel access, so historical cloud observations are explicitly not fresh verification. No defect closed merely on code presence or a green workflow.

| FLEX | Status | Commit / run evidence | Scope and remaining gap |
|---|---|---|---|
| FLEX-001 | ACCEPTED (historical deployment only) | cf69a68 / #628; 46627387702 | Prior session verified both deployed SHA and HTTP 200. No live reinspection in this task; full cloud acceptance NOT RUN. |
| FLEX-002 | TEST PASS; historically applied | 543fdb9 / #625; 46627387952 job 142572572277 | 37 records, 36 applied, 0009 skipped historically; disposable runner repeat 0 pending. Current cloud registry NOT VERIFIED. |
| FLEX-003 | TEST PASS (disposable only) | cf69a68; 46627387702 job 142572569710 | Browser owner acceptance and administrator documented acceptance stored once. Current runtime membership NOT VERIFIED. |
| FLEX-004 | TEST PASS | cf69a68; 46627387702 job 142572569710 | Password-mode documented acceptance and TOTP owner path; activation after reload. No production permission change. |
| FLEX-005 | OPEN | cf69a68; 46627387664 job 142572570220 | Invite and password login PASS in disposable fixture. Owner deliberately disabled by earlier owner decision; no provisioning allowed. |
| FLEX-006 | CODE READY | cf69a68 / #628; 46627387702 job 142572569710 | 0032/0033 and summary/lifecycle UI. Activation after reload PASS; full allowed/forbidden transition matrix NOT RUN. |
| FLEX-007 | TEST PASS (disposable invoice contract only) | cf69a68; 46627387789; 46627387952 job 142572573179 | 0037 reader; invoice contract 179.20, cash 200, refund 30, debt 9.20, discrepancy 0. Real issuance remains frozen. |
| FLEX-008 | OPEN | cf69a68 / #628; 46627387702 job 142572569710 | Two hotel offers; synthetic journal 61000, receipts 65000, refund 9000, debt 5000 after reload. Active cloud two-hotel finance NOT RUN. |
| FLEX-009 | OPEN | cf69a68; 46627387702 job 142572569710; 46627387711 | Launch offer 36000 + setup 25000, slot 1/50 tested; paid finalization explicitly frozen. |
| FLEX-010 | NOT RUN (current cloud restore) | cf69a68; 46627387952 job 142572573179 | Independent disposable PostgreSQL restore PASS. Prior cloud snapshot snap-holy-heart-ba93cmic exists historically; fresh independent cloud restore not evidenced. |
| FLEX-011 | CODE READY | cf69a68; 0026; 46627388013; 46627387702 | CREDIT_APPLY present; refund and conservation tests PASS. Explicit credit-application regression and live acceptance not established from inspected logs. |
| FLEX-012 | CODE READY | cf69a68; 0025/0026; 46627387702 job 142572569710 | Persisted replay, partial refund and zero discrepancy PASS. Exhaustive sequence/refund-limit SQL negative matrix remains NOT RUN. |
| FLEX-013 | CODE READY | cf69a68; 0027–0029; 46627387950 job 142572570188 | Agent assignments/employment and scoped earnings workflow PASS; flat 7000/500 scenario not earned commission; detailed accrual requirements unresolved. |
| FLEX-014 | CODE READY | cf69a68; 0030/0036; 46627387950 job 142572570188 | Investor plan and synthetic financial events schema included in successful isolation workflow; exhaustive lifecycle/payout math and live acceptance NOT RUN. |
| FLEX-015 | CODE READY | cf69a68; 0031/0034/0035; 46627387950 job 142572570188 | Partner proposal/contract/financial events schema included; full operation matrix and active acceptance NOT RUN. |
| FLEX-016 | CODE READY | cf69a68 / #625; 46627387702 | Commercial analytics route exists; full metric reconciliation and cloud acceptance NOT RUN; actual profit unknown. |
| FLEX-017 | OPEN | cf69a68; 46627387664 job 142572570220 | PASS 390 ru, 820 kg, 1440 en; not complete role × locale × theme × viewport matrix. |
| FLEX-018 | TEST PASS | cf69a68; 46627387952 job 142572572717; 46627387664 | Bundle/scope workflow PASS; byte parity gate to be checked/extended in stage 3.4. |
| FLEX-019 | TEST PASS (existing route contract only) | cf69a68; 46627387702 job 142572570522; 46627387990 | Admin API and JWT/control plane contracts PASS. Exhaustive flag matrix not yet proved. |
| FLEX-020 | OPEN | cf69a68; 46627387664 job 142572570220 | Canonical recovery, one-time token, session revocation and bound login PASS; complete #590 residual comparison pending stage 5. |
| FLEX-021 | OPEN | cf69a68; 46627387664 job 142572570220 | Bound login and invitation/TOTP PASS; complete #588 residual comparison pending stage 5. |

## 2026-12-08 — FLEX-005 root cause (append-only, read-only inspection of QA at 3cab1c0)
- Cause established, not a code defect: the sole HOTEL_OWNER membership in cloud QA (`qa-owner:…`, one hotel grant, verified account, no live session) has `active=false`. API principal resolution (`flex_control_plane.py`, `SELECT role … WHERE subject_id=$1 AND active=true`) therefore answers 403 "No active FLEX membership". This matches the earlier owner decision "HOTEL_OWNER disabled"; it was NOT bypassed or changed.
- Gap found: the deactivation left no audit event (only `QA_OWNER_INVITE` exists) and there was no sanctioned re-activation path. Added operator script `scripts/marina_flex_set_qa_owner_active.mjs`: exact-commit approval, named QA hotel, verified SUPER_ADMIN, one QA owner per hotel, dry-run by default (`--apply` to write), audit event `QA_OWNER_ACTIVATE`/`QA_OWNER_DEACTIVATE`, no sessions/payments touched.
- Fixed stale guard in `marina_flex_issue_qa_owner_invite.mjs`: registry count `=31` could never pass against the current 37-record registry; now `>=31`.
- Status FLEX-005: BLOCKED ON OWNER PERMISSION. Required permission: the owner explicitly approves re-activating the QA HOTEL_OWNER of one named QA hotel (Гостиница А or Б) at an exact commit SHA, then the operator runs the script with `--apply`. Script syntax-checked only; NOT RUN against the database (dry run needs the operator DSN). Owner-cabinet behaviour after activation is CI-proved on disposable PostgreSQL only; cloud acceptance NOT RUN.

## 2026-12-08 — FLEX-005 owner activation APPLIED in cloud QA (append-only)
- Owner permission given in session 2026-12-08 13:02 (Asia/Bishkek) to activate the existing QA HOTEL_OWNER; no new hotels or users created.
- Pre-checks passed on exact commit c132f05909a9cf08d47ef75f7b6e017955313607 (pushed to qa/flex-pilot-20261124, fast-forward from 3cab1c0): database flex_qa, role flex_qa_owner, registry 37, 0009 SKIPPED_PAYMENT_FREEZE, confirmed payments 0, exactly one HOTEL_OWNER, grant on «FLEX QA · Гостиница А» (d36a9069…), account email verified. SELECT-equivalent dry run of the script guards; the script file itself was NOT executed (no operator DSN in session).
- Applied as one atomic SQL statement (membership active=true + audit event QA_OWNER_ACTIVATE, metadata applied_via=neon_mcp_single_statement). Verified after: active=true, 1 grant (Гостиница А only), 1 audit row, payments 0, live sessions 0 (not yet logged in).
- Status FLEX-005: ACTIVATION DONE; NOT CLOSED. Remaining criteria need the owner's own mailbox/password and a browser: owner login, own-hotel read, cross-hotel 403/404 against Гостиница Б, customer acceptance in browser. Browser control is not available to this session, so these NOT RUN.

## 2026-12-08 — FLEX-006 status at 3cab1c0 (append-only, targeted log read)
- CI at 3cab1c0: 53 check-runs success, 1 skipped (intentional scope handoff). Job 146624056228 (local launcher, fresh PostgreSQL 16): `22 passed` for catalog_admin, which includes `test_20_subscription_lifecycle_and_contiguous_renewal` (persisted API state, no money mutation); control_plane 8, onboarding 8, partner_portal 9 passed.
- Cloud QA already carries 0032/0033 (registry 37, tables `flex_qa_subscription_lifecycle` and `flex_qa_subscription_activations` exist, 0 rows).
- Status FLEX-006: TEST PASS on disposable PostgreSQL only. Cloud lifecycle acceptance NOT RUN: it writes cloud records and needs the owner/SUPER_ADMIN browser session (not available to this session). Individual transition cases inside test_20 were not enumerated from logs.

## 2026-12-08 — FLEX-005 owner confirmation (append-only)
- Owner stated in session (2026-12-08 13:17 Asia/Bishkek) that he personally logged in to MARINA SMART FLEX and authorization and the HOTEL_OWNER cabinet work normally. Recorded as the owner's own confirmation; not independently re-verified. At inspection time the QA database showed 0 live owner sessions (consistent with a short-lived or already expired session), 0 customer acceptances, 1 agreement version with 1 internal approval, 0 subscriptions, 0 confirmed payments.
- FLEX-005 (verified active cloud owner fixture): ACCEPTED — active HOTEL_OWNER bound to a single hotel (Гостиница А), login and cabinet confirmed by the owner. No re-login is required.
- Residual, tracked outside FLEX-005: customer acceptance by the owner (FLEX-004 cloud, FLEX-008); cloud negative cross-hotel HTTP check NOT RUN (DB role switching to flex_hotel_reader is denied for the operator role; isolation proved only by CI job 146624056317 and 146624056057 at 3cab1c0). No acceptance row was or will be written by Claude on the owner's behalf.

## 2026-12-08 — FLEX-011/012: migration 0038 applied in isolated cloud QA
- Owner authorized migration 0038 specifically on Neon marina-smart-flex-qa. Applied exact reviewed blob 8252e157809385f027364e87a43ba88bef5d7f17 from release c771a9c5688026a6313a709c7e8b84699f637677, as flex_qa_owner on flex_qa/flex_private; DDL and migration registry insert committed atomically under the existing migration lock. Registry 38 (37 APPLIED, 0009 SKIPPED_PAYMENT_FREEZE); insert guard enabled, SECURITY INVOKER, fixed private search path; zero confirmed payments and zero synthetic journal rows before and after. No customer acceptance or payment created.
- PostgreSQL 16 isolated targeted cases and finance domain tests passed on prior commits 5600d21/c771a9c. Cloud end-to-end owner acceptance and two-hotel cash workflow remain NOT RUN; no acceptance fabricated. FLEX-008 remains open for integration acceptance. Production unchanged.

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

## 2026-12-08 — consolidated PARTNER / INVESTOR QA release
- Exact candidate c1fbc5bfcb8b7c0bb3d4accaae2bc16da51533ae: 11/11 FLEX workflows SUCCESS. Catalog & Drafts 48036187094 (admin API 147373433006, disposable PostgreSQL 147373433446, connected Console/API/Postgres 147373433697 all SUCCESS). Agent/Investor 48036187245 (two-hotel SQL and signed HTTP isolation 147373433420, cash-only payout calculations 147373433960 both SUCCESS). Console 48036187506; integrated restore/scope 48036186889.
- API dpl_7J4frdMpgW8eRPPLHiWZfZdUrLbJ and Console dpl_ATW92h2kLo7Cvw8rL9rJoD1S7sks READY Preview at exact commit. Unique HTTPS checks passed before assigning existing QA aliases. Post-assignment /health and /api/status HTTP 200, matching build SHA, least_privilege/configured/identity_ready true, payments/payouts false.
- Previous rollback pair 0db6a00 retained: API dpl_FGmEpqmWESWhPkWdQhg7PMaBDqc7; Console dpl_V8Ab7XP8z2SUa1osRVfQPajzyuVg. No migrations in this release.
- FLEX-014/015 latest participant controls accepted in CI and published to QA, not real investment or partner settlements. Remaining full browser matrix, historical residual comparison and active cloud customer commercial acceptance are not established. No actual commercial data written, no real payments/payouts or Production changes. Backup limit (Neon 422) remains unresolved; existing snapshot retained. Stage 14 remains open for actual cloud business acceptance; Stage 15 preparatory evidence and rollback documented. No new tasks, schedules or additional paid resources.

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
