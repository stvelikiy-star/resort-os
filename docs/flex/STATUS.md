# MARINA SMART FLEX status

**Updated:** 2026-12-14
**Branch:** `qa/flex-pilot-20261124`
**Branch HEAD before this status refresh:** `cc80d67308c22c857c872cabf0364cd7876fcb2d`
**Environment:** isolated QA (Neon `marina-smart-flex-qa`, database `flex_qa`; Vercel QA project `marina-smart-flex-api-qa`). No Production work.

## Accepted and verified

- FLEX-005 / HOTEL_OWNER login and cabinet: personally accepted by owner; not repeated.
- Migration 0039 was applied to QA and accepted by the owner on 2026-12-10 at SHA `5f75376`; do not reapply.
- Platform expense journal, partner/investor statements, and billing reconciliation: implemented and checked against a disposable database. This does not establish real payments, real profit, or commercial acceptance.
- Application candidate: `0ef97c3cf9f0b12cb98d8f319b0fccdf5cce3edd`; workflow pinning commit: `440e49c533e1dba44c5f6b75e6d6d022189daf42`; later commits through `27dbe2539baec0b383c947fcc3a839faf1b34609` are documentation-only. FLEX Actions are pinned to full SHAs; the permission blocks were statically checked as `contents: read`.
- CI on branch HEAD `ee5f2aaf0013fb82758b1478ec3a6a6a843d82da`: 14/14 FLEX workflows and the Resort OS Release Gate succeeded. FLEX run IDs: pricing `49233722846`, QR `49233723180`, paid renewal `49233722889`, hotel onboarding `49233722858`, signed settlement `49233723137`, refund/cash `49233722928`, control plane `49233722883`, foundation `49233722873`, Console `49233723185`, subscription `49233722957`, invoice ledger `49233723230`, integrated QA/restore/scope `49233723141`, agent/investor `49233723223`, catalog/drafts `49233722885`; Release Gate `49233723005`.
- MFA implementation and contract coverage exist in source/tests. A read-only QA query counted 2 auth users and 0 with TOTP enabled (0/2); the owner performs enrollment.
- 0009 remains `SKIPPED_PAYMENT_FREEZE`.
- SUPER_ADMIN read-only access roster implementation is in progress at candidate `cc80d67308c22c857c872cabf0364cd7876fcb2d` and follow-up `3dcb45b7e0a7b1b17239ecc3c9c8d3330e3da7c8`: explicit MFA gate, limited membership/role/hotel fields, NOLOGIN RLS reader, no write actions. RED-before/GREEN-after source contracts and focused local tests pass. Disposable install/restore passed. Integration CI `49246778842` exposed missing test imports and stale migration totals; run `49247624385` then found one remaining 41-row expectation in the PostgreSQL catalog contract. These are corrected in the next candidate; rerun CI is pending. Migration 0042 is not applied; API/Console are not deployed.
- CI on the branch HEAD before this status refresh (`27dbe2539baec0b383c947fcc3a839faf1b34609`): all 14 FLEX workflows and Resort OS Release Gate `SUCCESS`. Run IDs: pricing `49236157650`, renewal `49236158040`, invoice/ledger `49236157617`, Console `49236157703`, refund/cash `49236157610`, onboarding `49236157771`, foundation `49236157872`, integrated QA/restore `49236157604`, QR `49236157727`, catalog `49236157612`, agent/investor `49236157709`, signed settlement `49236158049`, subscription `49236157801`, control plane `49236157950`; Release Gate `49236157869`.

## Red / open / not verified

- Commercial launch: **NO-GO**. Cloud status provided for 2026-12-14: 4 hotels, 0 agreements accepted, 0 activations, 0 hotels `ACTIVE`.
- PMS has no recorded hotel links and no jointly approved signer, enrollment, or exchange protocol; live exchange is **НЕ ПРОВЕРЕНО**.
- Full live cloud acceptance of the latest code, authenticated role routes, two-hotel isolation, and all role/language/theme/viewport combinations: **НЕ ПРОВЕРЕНО**. Disposable-database and CI evidence is not cloud acceptance.
- FLEX-010 independent restore from an independent backup remains open. Snapshot quota blocks creating a fresh snapshot; the existing 2026-12-01 snapshot predates migration 0038. Same-project rehearsal is not independent-backup acceptance.
- Historical QA read confirmed migration 0041 had already been applied at release SHA `8b7b950cf4a0bee60f7c11c6692ef0783adadc04`; no new cloud mutation is authorized or proposed here. Current journal state was not re-read in this update.
- Current API alias was last read as READY on deployment `dpl_AWoXhRK1dewcacY6YYTkiAENrzHC`, Git SHA `a5cad7170d6c61d7d29b51f817539a465e35d382`. Current alias was not re-read in this update; newer code has not been deployed by this work.

## ЖДЁТ ВЛАДЕЛЬЦА

- Personally accept the actual agreement in a browser. On 2026-12-14, cloud evidence is 0 acceptances, 0 activations, and 0 of 4 hotels in `ACTIVE`; the agent must not sign or simulate acceptance.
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

Finish the SUPER_ADMIN access-roster contract on disposable PostgreSQL and CI, then record the exact candidate and workflow run IDs. Keep migration 0042 unapplied and API/Console undeployed. Next after that: continue to the next concrete open FLEX defect in plan order, with focused RED/GREEN contract evidence; owner-controlled cloud acceptance and the listed approvals remain separate gates.
