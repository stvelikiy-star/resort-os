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
