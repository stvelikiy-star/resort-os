# FLEX CODEX REPORT — 2026-12-01 evening

## Stage 1 — register and evidence

| Task | Result | Evidence |
|---|---|---|
| 1.1 defect/release register | CODE READY | Exact base cf69a6845bd466a5ad30a50ac5491b570b84a67b; all 21 IDs recorded, scoped statuses with run IDs; old contents preserved |
| 1.2 evidence discipline | PASS | GitHub get_pr_info #628: merged=true; workflow list and inspected job logs; no claimed closure on code only |
| 1.3 migration plan | CODE READY | 16 exact blob hashes from GitHub contents API, historical state explicitly separated; fresh registry NOT VERIFIED |

Evidence: GitHub API branch ref returns cf69a6845bd466a5ad30a50ac5491b570b84a67b. Run 46627387702 job 142572569710: `PASS browser persisted synthetic journal, reload, 5000 debt, no real ledger writes`. Run 46627387952 job 142572572277: `FLEX migrations: 0 pending; 0009 remains frozen`. Job 142572573179: disposable restore and invoice contract PASS. Console 46627387664 job 142572570220: `PASS canonical password recovery, one-time token, prior session revocation and fresh bound login (stub mail)`; three sample viewport/locale checks. See updated registers for per-defect statuses and complete workflow list.

Decisions: use current merged HEAD not obsolete archive baseline; no reopening/reverting #628; preserve prior owner decision HOTEL_OWNER disabled; distinguish historical cloud registry 37 from old 21. Audit changes documentation only. Commit is this stage's commit (self-reference omitted); new-head CI NOT RUN at creation. No code/migration modification or live Neon/Vercel/mail use. NOT VERIFIED: live cloud state, current independent restore, full cloud role matrix, ENFORCE, real payments, legal/tax compliance. NO-GO for declaring full cloud acceptance. Stage 2 next; do not proceed to SALES AGENT until audit ordering satisfied.


## Stage 2 — CI and skipped job

| Task | Result | Evidence |
|---|---|---|
| 2.1 handoff cause | PASS | GitHub job 142572575887 SKIPPED; staging-full-gate-ci.yml condition excludes FLEX prefix; sibling 142572573062 SUCCESS |
| 2.2 inventory | PASS (inventory only) | 42 exact-base runs listed in release status; 14 FLEX definitions, 11 executed, 3 NOT RUN; new stage-1 HEAD snapshot below |
| 2.3 ordered SQL contracts | TEST PASS | integration workflow lines 105–179; run 46627387952 job 142572573179 SUCCESS; 9 scripts in required order, migration 0032–0037 included |
| Stage 1 append-only verification | PASS | GitHub fetch_file on base and 1d00de7; both old documents are exact prefixes, all 21 IDs present; PR has 4 changed documentation files |

No defect closure or workflow change from this stage. Earlier records remain intact. Only release status and report appended. Stage 3 next. Live services NOT VERIFIED; no live access, no secrets, no payment/ENFORCE changes. New commit CI NOT RUN at creation. Current observation of stage 1 commit:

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


## Stage 3.1 — bundled API pytest contracts (CODE READY, CI pending)

Existing four database-backed HTTP suites already exercise authenticated/unauthenticated access, cross-hotel scope, roles, invalid inputs and idempotent writes where applicable. Do not duplicate mutable fixtures. Added pytest classes reusing every existing assertion against the **shipped** app package, checked by conftest; the four existing CI database jobs now invoke them once with the same fixture and role, pinned pytest only in CI. Foundation and finance_simulation are pure modules, not HTTP routers; their existing domain tests run against bundled modules in the integration job. Added nine fail-closed tests for local-only fixture DSN, runtime role, explicit opt-in and matched owner target; no cloud connection is attempted. Scope guard extended only for explicitly named test files, rejects unrelated files. Existing frozen migrations unchanged. No claim that the complete per-endpoint negative matrix is covered: gap review and new targeted cases remain stage 3.1 work, exact new-head CI pending. Stage 3.2 not started. New files: test/contracts/ (nine explicitly named files), five FLEX workflows, FLEX scope guard, append-only report. No runtime changes.


## Stage 3.1 — exact-head pytest evidence and boundary coverage
Baseline 4e3892f8dc4d577f0e0a8480bcb99e5dcff50e7c: 27/27 returned workflow runs successful. Actual pytest logs:
- Catalog admin: run 46631041020 job 142585331942: 20 passed.
- Control plane: run 46631041076 job 142585331963: 7 passed.
- Onboarding: run 46631040897 job 142585331056: 8 passed.
- Partner portal and projection: run 46631040899 job 142585331414: 8 passed.
- Foundation, finance simulation and local fixture guard: run 46631040878 job 142585331683: 36 passed.
Total 79; pure modules have no HTTP routes. Read-only routes use repeatable reads rather than write idempotency; forbidden hotel access intentionally returns 404 to avoid disclosure. Existing catalog test_18 confirms CREDIT_APPLY, overapplication 422, replay, cash conservation and freeze. Extended the shipped HTTP tests for malformed UUID, repeated reads, anonymous partner summary, invalid period and cross-hotel journal write/replay. Added tests are CODE READY; no claim of red-before/green-after because these are coverage gaps, not yet reproduced implementation defects. New CI required before 3.1 acceptance. No runtime or migration changes. Stage 3.2 not started.


## Stage 3.1 acceptance; stage 3.2 — contradictory environment flag correction
- Exact 83932d984c70687fc3eac08cc871b29fe780899d: all 27 returned workflows SUCCESS. Actual added tests: 46634275941/job 142596558640: 21 passed; 46634275969/job 142596558211: 8 passed; 46634275978/job 142596558139: 9 passed. Prior onboarding 8, pure/guard 36; stage 3.1 requested coverage TEST PASS (not cloud acceptance).
- RED before fix: test-only commit 9546eaa3147940338067edc0c66d255a3792307c, Catalog & Drafts run 46636437730 job 142604044195 failed with AssertionError: ('qa', 'production', 'false', 'false', 'false', 'false', ''). A conflicting production deployment could register QA catalog routes and accept a QA DSN. Do not deploy production.
- Added exhaustive 288-case matrix per API/Console across the declared values of seven flags, exercising actual entrypoint route registration, mock health response, incomplete API lifespan, Console handler response, identity readiness and signer gating, and no payment/payout routes. Fix: production marker wins over QA marker; explicitly disable QA routes, reject DSN before pool creation, disable Console OIDC configuration and identity/MFA signer in production. Preserve local/preview QA and existing password rule. No actual DB/network/mail calls in matrix. Console continues to serve safe static shell/status when unconfigured, but refuses protected API access, API lifespan rejects missing DSN. SentinelX transfer of new test file was blocked; not retried or bypassed. Final green CI NOT RUN at creation; stage 3.2 remains CODE READY. No changes to cloud, auth accounts, money, schema, design or PMS. Stage 3.3 not started.


## Stage 3.2 acceptance; stage 3.3 PostgreSQL catalog contract
Stage 3.2 TEST PASS on 998d0540ccc3d845f045cef0acc5e664d111be6c: 27/27 returned workflows SUCCESS. API run 46636748953 job 142605133560: PASS 288 API flag combinations; no database connection. Console run 46636748758 job 142605133141: PASS 288 Console flag combinations and incomplete backend refusal. Both pre-fix regression jobs failed; corrected exact head succeeded. Stage 3.3 CODE READY: added read-only scripts/marina_flex_pg_catalog_contract.sql to existing disposable migration-runner job after 0037 and before rollback. Checks actual catalog RLS/FORCE on expected 55 business tables (separate fixture registry is not counted), nine NOLOGIN roles, PUBLIC relation/column/function grants, SECURITY DEFINER fixed search_path, two security-invoker financial views, real-ledger write privileges including column grants, 12 exact immutable trigger bindings, validated constraints, restrictive customer document policy, frozen 0009, zero confirmed payments and no PMS objects. Catalog inventory records policy/constraint/trigger counts. No migrations altered. The fresh test is not yet run; 3.3 not accepted, 3.4 not started. Scope is disposable PostgreSQL only; cloud not inspected. Archive could not be reopened via file search in this turn, so continued from previously recorded stage sequence; precise source wording not independently reverified.


## Stage 3.3 and 3.4 acceptance; stage 3.5 local HTTP launcher
- Exact d9ecec7231b88ec53fd457e466a4de735c5f6939: 27/27 returned workflow runs SUCCESS. Run 46638431832, job 142610960281: PASS pg_catalog (55 business tables FORCE RLS; 9 NOLOGIN roles; 12 immutable journal triggers; settlement frozen; no ledger writes/PMS objects), 0 pending. Disposable scope only.
- Stage 3.4 TEST PASS: run 46638431832 job 142610960870: 6 identical Git blob pairs; independently compared GitHub file listings of bundled/source modules at exact HEAD. Existing exact-HEAD scope guard and byte-comparison test already cover mirror equality; no duplicate parity mechanism or runtime changes required.
- Stage 3.5 CODE READY: added local launcher and runbook using the same four CI fixture subsets and pytest tests, fresh PostgreSQL 16 per suite, local UNIX Docker socket, loopback-only port, fresh generated fixture credentials, existing preflight, cleanup of only created container. On SentinelX Ubuntu read-only environment check: Docker socket permission denied, pytest absent, installed PostgreSQL binaries v18 only. No system rights changed and no live/cloud access. Full local execution NOT RUN; CI suite evidence is not launcher execution. Stage 3.6 not started.


### Stage 3.5 verification continuation
Exact dc61970c382d312a3cf9e8fd5942103bd60989a4: 27/27 returned CI runs SUCCESS. SentinelX confirmed launcher Git blob db96b475311415fc53873d2ae0c1b84c9f58c702, py_compile PASS, help PASS, and safe exit 2 with no Docker permission. To verify the launcher itself, added one job to the existing FLEX integration workflow using an ephemeral GitHub runner with its own local Docker daemon. It runs all four suites through the same launcher; no extra production service or database. Full local Ubuntu execution remains NOT RUN because Docker access is absent. Stage 3.5 acceptance awaits the new launcher job, stage 3.6 not started. No change to existing migrations or deployed QA.


## Stage 3.5 acceptance; stage 3.6 security headers
- Exact 4e65cf53e412fc52ec6a3456f90f0adb4f0db497: all 27 returned workflows SUCCESS. Integration run 46644089767 job 142630598147 executes local launcher itself: control plane 8, onboarding 8, catalog admin 21, partner portal 9; total 46 PASS on independent fresh PostgreSQL 16 containers. No cleanup warning in observed logs. Local Ubuntu still lacks Docker access; accepted reproducibility on isolated GitHub runner, not a claim of local Ubuntu execution.
- Stage 3.6 regression-only SHA 01514a7a79dc948a2e0e5c34b78a1bf6eca99b92 adds local HTTP header test across 13 response types. Existing code lacked shared CSP on JSON/redirect responses and several headers on identity-disabled response. Corrected by one shared response policy, applied to server helpers and delegated Better Auth responses (preserve multiple cookies), aligned Vercel Pragma and HTTPS-only HSTS (no includeSubDomains/preload), plus live disposable browser auth-response assertions. No account, payment, route permission, schema or UI redesign. CI red/green evidence still pending at this commit; 3.6 CODE READY, stage 4 not started.


## Stage 3.6 acceptance; stage 4.1 subscription lifecycle
- Exact 667e585b686155cbde940a10047ba5de78cc477d: 27/27 workflow runs SUCCESS. Red run 46645594988 job 142635862333 failed the local response header contract (missing CSP); fixed run 46645735483 job 142636350147 passes both header tests and 38 Node tests. Connected browser run 46645735197 job 142636349918 succeeded including actual auth headers, signed login, synthetic finance, persisted journal and registration replay. Stage 3 complete in CI; no live publication.
- Stage 4.1 CODE READY: new actual database HTTP scenario tests documented acceptance, activation idempotency, missing/invalid deadlines, cross-hotel and role refusal, grace notice, stale revision, suspend/resume, overlapping term refusal, contiguous next-term proposal, new price/package, immutable prior module snapshot, suppression of renewed term notice, terminal cancellation and actual ledger freeze. Existing policy remains: cancellation does not release an already reserved period. QA summary distinguishes awaiting acceptance from awaiting activation and explicitly shows no current term when only future/history terms exist; cancelled agreement retains prior activation evidence without presenting it as active now. No schema/payment/entitlement changes, no cloud. CI of these changes not yet verified. Continue stage 4 only after results.
