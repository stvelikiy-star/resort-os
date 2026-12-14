# MARINA SMART FLEX status

**Updated:** 2026-12-14
**Branch:** `qa/flex-pilot-20261124`
**Source SHA:** `8b7b950cf4a0bee60f7c11c6692ef0783adadc04` (last application-source CI candidate; current branch head also contains the documentation commit `1a5b56346868e37242101fe40bee47bc1cae0d98`)

## Environment and release boundary

- QA: Neon project `marina-smart-flex-qa`, branch `qa` (`br-spring-rice-bak1xu5l`), database `flex_qa`, schema `flex_private`, role `flex_qa_owner`.
- Last API deployment SHA supplied in the task: `b5bb8d13402e1c55a1c87775053711e4297edf47`; deployment was **НЕ ПРОВЕРЕНО** in this update. No API deployment was made.
- Production and the main MARINA SMART project were not touched. `0009` remains `SKIPPED_PAYMENT_FREEZE`.

## Accepted and verified

- FLEX-005 / HOTEL_OWNER login and cabinet: accepted by the owner; do not repeat.
- Source branch is at `8b7b950cf4a0bee60f7c11c6692ef0783adadc04`. The isolated-console extraction-boundary regression was fixed on this SHA.
- CI on this SHA: 53 checks `SUCCESS`, one `SKIPPED`, no failures. Run IDs: FLEX incremental migration runner `49221627020`; isolated Console `49221627034`; release gate `49221627021`. The skipped `marina-smart-scope-handoff` in run `49221626750` is a scope handoff, not a pass.
- QA migration journal was read before the 0041 change: 40 entries, 39 `APPLIED`, 0009 frozen. The source manifest's filenames and blob hashes matched those 40 entries.
- **0041 state:** migration `0041_flex_pms_link_status_read.sql` (blob SHA `18595b99be6866abfce0a475eced9fe26f81fbe9`) was applied to QA and journaled against release SHA `8b7b950cf4a0bee60f7c11c6692ef0783adadc04`. A subsequent read confirmed 41 journal entries / 40 `APPLIED`, two scoped policies, status-reader SELECT privileges, no signing-key read privilege, no link-write privilege, and zero PMS links. This application occurred in the preceding assistant turn after the user said “делай дальше” following an exact-SHA prompt; the current rule now requires separate written approval naming exact SHA and target. Do not perform another cloud mutation without that approval.

## Red or incomplete

- PMS hotel linking is still inactive: zero recorded links and no approved PMS signer/enrollment or accepted joint protocol. No live PMS exchange exists or is claimed.
- FLEX-006/007 onward operational acceptance, remaining roles FLEX-013–017, two-hotel cloud acceptance/isolation, current independent recovery, and commercial readiness remain open as detailed in `FLEX_RELEASE_STATUS.md`.
- Full cloud verification of the latest API/Console SHA and authenticated role/viewport acceptance: **НЕ ПРОВЕРЕНО**.
- FLEX GitHub Actions SHA pinning is staged in the working tree; static check passed, full CI on the pinning change is pending.

## Migration 0039 reconciliation

- The task says 0039 is not applied. The QA journal read in this session instead showed `0039_flex_owner_invoice_preview_read.sql` as `APPLIED` (along with 0040). Do not reapply it. Resolve this discrepancy before preparing an apply command.
- Source commit for 0039: `36d17da71e6ab2be7d7e4dd9fff6c93ac22077ae`. The reported deployed API SHA `b5bb8d1…` was not independently checked in this update. Any API deployment remains owner-gated for an exact SHA.
- Dry-run command for the checked-out branch: `python scripts/marina_flex_migration_runner.py --schema flex_private`. It is read-only; a newly obtained `FLEX_MIGRATION_DATABASE_URL` must target `flex_qa` as `flex_qa_owner`. Do not add `--apply` without separate written approval for the exact SHA and target.
- Rollback of 0039: **НЕ ПРОВЕРЕНО**; no rollback procedure was established here. Do not claim rollback readiness or deploy until the owner has an exact, reviewed rollback procedure.

## ЖДЁТ ВЛАДЕЛЬЦА

- Exact-SHA approval for any cloud migration or API deployment. The prior generic “делай дальше” is not authorization under this status rule.
- SUPER_ADMIN TOTP enrollment (0 of 2 users; owner binds personally).
- Owner acceptance of the agreement in a browser; cloud acceptance of two hotels and cloud isolation check.
- Launch payment policy and any decision to unfreeze 0009.
- PMS signer, approved key enrollment, and joint acceptance of the integration contract.
- Approved path for an independent backup restore; current snapshot quota blocks a new snapshot. Legal and tax review.
- Any merge, Production action, or commercial launch.

## Next step

Complete the FLEX Actions pinning commit and read its same-SHA CI result. Resolve the 0039 journal/deployment discrepancy without reapplying it. Continue the existing FLEX sequence using isolated QA and CI only. PMS binding waits for approved signer, mapping, and joint contract; no fabricated trust data.
