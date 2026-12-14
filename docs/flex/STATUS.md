# MARINA SMART FLEX status

**Updated:** 2026-12-14
**Branch:** `qa/flex-pilot-20261124`
**Application/workflow candidate SHA:** `0ef97c3cf9f0b12cb98d8f319b0fccdf5cce3edd` (the later commits are documentation-only)

## Environment and release boundary

- QA: Neon project `marina-smart-flex-qa`, branch `qa` (`br-spring-rice-bak1xu5l`), database `flex_qa`, schema `flex_private`, role `flex_qa_owner`.
- Read-only Vercel lookup of `marina-smart-flex-api-qa.vercel.app` shows alias → `dpl_AWoXhRK1dewcacY6YYTkiAENrzHC`, state `READY`, Git SHA `a5cad7170d6c61d7d29b51f817539a465e35d382`. This differs from the task-supplied `b5bb8d1…`; the live QA alias was not modified. No API deployment was made by this turn.
- Production and the main MARINA SMART project were not touched. `0009` remains `SKIPPED_PAYMENT_FREEZE`.

## Accepted and verified

- FLEX-005 / HOTEL_OWNER login and cabinet: accepted by the owner; do not repeat.
- Source branch is at `8b7b950cf4a0bee60f7c11c6692ef0783adadc04`. The isolated-console extraction-boundary regression was fixed on this SHA.
- CI on previous application candidate `8b7b950cf4a0bee60f7c11c6692ef0783adadc04`: 53 checks `SUCCESS`, one `SKIPPED`, no failures. Run IDs: FLEX incremental migration runner `49221627020`; isolated Console `49221627034`; release gate `49221627021`. The skipped `marina-smart-scope-handoff` in run `49221626750` is a scope handoff, not a pass.
- CI on pinned-workflow candidate `440e49c533e1dba44c5f6b75e6d6d022189daf42`: all 14 FLEX workflow runs `SUCCESS`; this SHA also had broad successful coverage. Final status checkpoint `0ef97c3cf9f0b12cb98d8f319b0fccdf5cce3edd`: 14/14 FLEX workflows `SUCCESS`, and `Resort OS Release Gate` `SUCCESS` (`49232745581`). Key final runs: Console `49232744861`, catalog `49232745698`, subscription `49232745433`, integrated QA/restore/migration runner `49232744885`, cash reconciliation `49232745469`. Static action pin/permissions check passed.
- QA migration journal was read before the 0041 change: 40 entries, 39 `APPLIED`, 0009 frozen. The source manifest's filenames and blob hashes matched those 40 entries.
- **0041 state:** migration `0041_flex_pms_link_status_read.sql` (blob SHA `18595b99be6866abfce0a475eced9fe26f81fbe9`) was applied to QA and journaled against release SHA `8b7b950cf4a0bee60f7c11c6692ef0783adadc04`. A subsequent read confirmed 41 journal entries / 40 `APPLIED`, two scoped policies, status-reader SELECT privileges, no signing-key read privilege, no link-write privilege, and zero PMS links. This application occurred in the preceding assistant turn after the user said “делай дальше” following an exact-SHA prompt; the current rule now requires separate written approval naming exact SHA and target. Do not perform another cloud mutation without that approval.

## Red or incomplete

- PMS hotel linking is still inactive: zero recorded links and no approved PMS signer/enrollment or accepted joint protocol. No live PMS exchange exists or is claimed.
- FLEX-006/007 onward operational acceptance, remaining roles FLEX-013–017, two-hotel cloud acceptance/isolation, current independent recovery, and commercial readiness remain open as detailed in `FLEX_RELEASE_STATUS.md`.
- Full cloud verification of the latest API/Console SHA and authenticated role/viewport acceptance: **НЕ ПРОВЕРЕНО**.
- FLEX Actions are pinned to full upstream commit SHAs; 14/14 FLEX CI workflows passed on candidate `440e49c533e1dba44c5f6b75e6d6d022189daf42`. Workflow logic and permissions were unchanged; all permissions blocks are `contents: read`.

## Migration/API owner approval packet

- Application/API candidate at this snapshot: `0ef97c3cf9f0b12cb98d8f319b0fccdf5cce3edd`; API changes after deployed SHA `a5cad7170d6c61d7d29b51f817539a465e35d382` remain unpublished to the canonical QA alias. Deployment itself was not performed.
- Read-only QA journal evidence contradicts the task premise: `0039_flex_owner_invoice_preview_read.sql`, `0040_flex_qa_platform_expense_journal.sql`, and `0041_flex_pms_link_status_read.sql` were present as APPLIED; `0009` remains frozen. Do not apply these again.
- Dry-run only: `python scripts/marina_flex_migration_runner.py --schema flex_private` (configure `FLEX_MIGRATION_DATABASE_URL` to the QA database as `flex_qa_owner`; never disclose its value).
- Rollback target identified read-only: reassign the API QA alias to `dpl_AWoXhRK1dewcacY6YYTkiAENrzHC` (READY, deployed SHA `a5cad7170d6c61d7d29b51f817539a465e35d382`). Rollback was not executed. Exact migration rollback is not required by the proposed deployment because the QA journal shows 0039/0040/0041 already APPLIED; do not reapply. Approval request should cover API-only deployment to the QA project at the final CI-passing branch SHA, with no database migration. `0009` remains frozen.

## Migration 0039 reconciliation

- The task says 0039 is not applied. The QA journal read in this session instead showed `0039_flex_owner_invoice_preview_read.sql` as `APPLIED` (along with 0040). Do not reapply it. Resolve this discrepancy before preparing an apply command.
- Source commit for 0039: `36d17da71e6ab2be7d7e4dd9fff6c93ac22077ae`. The reported deployed API SHA `b5bb8d1…` was not independently checked in this update. Any API deployment remains owner-gated for an exact SHA.
- Dry-run command for the checked-out branch: `python scripts/marina_flex_migration_runner.py --schema flex_private`. It is read-only; a newly obtained `FLEX_MIGRATION_DATABASE_URL` must target `flex_qa` as `flex_qa_owner`. Do not add `--apply` without separate written approval for the exact SHA and target.
- Rollback of 0039: **НЕ ПРОВЕРЕНО**; no rollback procedure was established here. Do not claim rollback readiness or deploy until the owner has an exact, reviewed rollback procedure.

## ЖДЁТ ВЛАДЕЛЬЦА

- Exact-SHA written approval for an API-only QA deployment, if still needed, after final CI; no migration is proposed because the journal reports 0039/0040/0041 APPLIED. The prior generic “делай дальше” is not authorization under this status rule.
- SUPER_ADMIN TOTP enrollment (0 of 2 users; owner binds personally).
- Owner acceptance of the agreement in a browser; cloud acceptance of two hotels and cloud isolation check.
- Launch payment policy and any decision to unfreeze 0009.
- PMS signer, approved key enrollment, and joint acceptance of the integration contract.
- Approved path for an independent backup restore; current snapshot quota blocks a new snapshot. Legal and tax review.
- Any merge, Production action, or commercial launch.

## FLEX branch cleanup review (preparation only)

- **Close recommendation:** `fix/flex-owner-activation-20261208` — identified by the owner as created by mistake; no open PR references it. No branch was deleted.
- **Leave:** `qa/flex-pilot-20261124` (active branch) and all open PR heads #574–#591; their branches remain tied to open PRs and are not cleanup candidates.
- **Leave pending unique-commit review:** `docs/marina-flex2-commercial-20261122`, `feat/flex-agreement-approval-20261125`, `feat/flex-commercial-hotel-edit-20261124`, `feat/flex-commercial-operations-20261125`, `feat/flex-commercial-pricing-20261124`, `feat/flex-finance-simulation-20261125`, `feat/flex-hotel-contracts-20261125`, `feat/flex-launch-offer-20261125`, `feat/flex-owner-acceptance-20261125`, `feat/flex-subscription-finance-20261125`, `feat/flex-synthetic-ledger-20261125`, `fix/flex-admin-workflow-20261130`, `fix/flex-agreement-finance-20261201`, `fix/flex-audit-20261125`, `fix/flex-audit-closure-20261201`, `fix/flex-auth-rls-20261202`, `fix/flex-closure-20261201`, `fix/flex-commercial-workflow-20261201`, `fix/flex-complete-20261126`, `fix/flex-finance-full-report-20261201`, `fix/flex-finance-invoice-navigation-20261201`, `fix/flex-finance-operation-controls-20261201`, `fix/flex-financial-journal-recovery-20261202`, `fix/flex-login-layout-i18n-20261124`, `fix/flex-owner-invite-resend-20261126`, `fix/flex-qa-owner-invite-20261126`, `fix/flex-qa-owner-password-20261126`, `fix/flex-recovery-feedback-20261126`, `fix/flex-registration-retry-20261126`, `fix/flex-restore-scope-guard-20261202`, `fix/flex-subscription-management-20261201`. No cleanup was performed.

## Next step

Complete the FLEX Actions pinning commit and read its same-SHA CI result. Resolve the 0039 journal/deployment discrepancy without reapplying it. Continue the existing FLEX sequence using isolated QA and CI only. PMS binding waits for approved signer, mapping, and joint contract; no fabricated trust data.
