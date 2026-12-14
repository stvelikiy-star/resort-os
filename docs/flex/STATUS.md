# MARINA SMART FLEX status

## Current follow-up — 2026-12-14

- Observed branch head before the correction: `3517a56d008ec1f6a41d99c488503dbe085e3427`. The roster assertions and migration registry checks have since been corrected and passed on candidate `22784fbddb6b3a6f4b6622f19c5bb9f7fea07782`.
- CI on `3517a56d008ec1f6a41d99c488503dbe085e3427`: Catalog & Drafts `49259190505` failed its disposable PostgreSQL HTTP contract on two over-specific assertions; Integrated QA Restore and Scope `49259190203` failed stale 42-migration expectations; local-launcher job `151548539207` repeated the same two contract assertion failures. These were corrected and the full FLEX set subsequently passed, as recorded below.
- Migration 0043 remains unapplied in cloud QA. No API/Console deployment, cloud data write, real payment, owner acceptance, or Production action was performed.

## CI correction follow-up — 2026-12-14

- Intermediate `b1f78fe038e8d8bca85e125285b43a52400b1613`: 13/14 FLEX workflows succeeded; `MARINA FLEX Integrated QA Restore and Scope` run `49260648416` failed its PostgreSQL catalog guard, which expected 42 migrations / 41 applied. Release Gate `49260647750` succeeded. The migration runner and HTTP/catalog-drafts jobs passed.
- Corrected the catalog guard to 43/42 and its informational NOLOGIN-role count to 11. All 14 FLEX workflows and Release Gate then succeeded on code candidate `22784fbddb6b3a6f4b6622f19c5bb9f7fea07782`. FLEX run IDs: Catalog `49261854479`, Foundation `49261854604`, Console `49261854573`, QR `49261854416`, Signed Settlement `49261854693`, Invoice/Ledger `49261854461`, Subscription `49261854586`, Paid Renewal `49261854431`, Integrated Restore/Scope `49261854696`, Control Plane `49261855061`, Agent/Investor `49261854445`, Refund/Cash `49261854946`, Hotel Onboarding `49261855000`, Pricing `49261854527`; Release Gate `49261854491`.
- Final branch head before this status refresh, `37ee482d417bc457ea5065cf507ff1a1cfd1c52f`, passed all 14 FLEX workflows and Release Gate. Runs: Catalog `49263056629`, Foundation `49263056965`, Console `49263056903`, QR `49263056607`, Signed Settlement `49263057186`, Invoice/Ledger `49263056602`, Subscription `49263057083`, Paid Renewal `49263057250`, Integrated Restore/Scope `49263056581`, Control Plane `49263056945`, Agent/Investor `49263056655`, Refund/Cash `49263057176`, Hotel Onboarding `49263056631`, Pricing `49263056608`; Release Gate `49263056972`.
- CI ran against disposable infrastructure. Migration 0043 remains unapplied in cloud QA; API/Console are not deployed. This status refresh records the result and changes documentation only.

**Updated:** 2026-12-14
**Branch:** `qa/flex-pilot-20261124`
**Observed branch HEAD before the current code change:** `d702d842f84162e0b98fc54ad1f583a9b383f9ef`
**Environment:** isolated QA (Neon `marina-smart-flex-qa`, database `flex_qa`; Vercel QA project `marina-smart-flex-api-qa`). No Production work.

**Latest code candidate SHA:** `22784fbddb6b3a6f4b6622f19c5bb9f7fea07782` (14/14 FLEX workflows and Release Gate succeeded; run IDs above).
**Latest tested branch head:** `ef2f3617bdeac653657f5b70f9e996873f7a57ec` (documentation-only after the code candidate); 14/14 FLEX workflows and Release Gate succeeded. FLEX run IDs: Hotel Onboarding `49263983115`, Control Plane `49263982970`, QR `49263982849`, Signed Settlement `49263983021`, Refund/Cash `49263983343`, Foundation `49263982987`, Invoice/Ledger `49263982805`, Integrated Restore/Scope `49263982946`, Pricing `49263983314`, Agent/Investor `49263983305`, Paid Renewal `49263983039`, Subscription `49263982571`, Console `49263982712`, Catalog `49263982661`; Release Gate `49263983074`.
**Latest status-head CI:** `6960788764f417c0ca0494396737dc75b9f73692` passed all 14 FLEX workflows and Release Gate. FLEX run IDs: Control Plane `49272406615`, Paid Renewal `49272406981`, Invoice/Ledger `49272406622`, Console `49272406748`, Catalog `49272406742`, Subscription `49272406926`, Hotel Onboarding `49272406630`, Integrated Restore/Scope `49272406903`, QR `49272406830`, Agent/Investor `49272406685`, Refund/Cash `49272406735`, Signed Settlement `49272406746`, Pricing `49272406698`, Foundation `49272406669`; Release Gate `49272406755`.
**Current candidate:** SUPER_ADMIN hotel-grant editing for existing active HOTEL_OWNER memberships, behind MFA and append-only audit controls. Migration 0043 is not applied in cloud QA; no API/Console deployment was made.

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

SUPER_ADMIN hotel-access management is complete in disposable PostgreSQL and CI. The next cloud step is to apply migration 0043 and deploy API/Console to QA on an exact SHA after the separate written owner approval. No account creation, role assignment, or cloud acceptance is implied. Actual owner login, TOTP enrollment, agreement acceptance, cross-hotel acceptance, independent recovery, PMS approval, real-money policy, and launch decisions remain owner-controlled.
