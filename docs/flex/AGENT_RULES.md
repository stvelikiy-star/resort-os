# FLEX agent rules

## Scope and workflow

- Work only in `stvelikiy-star/resort-os`, branch `qa/flex-pilot-20261124`. Do not create branches, force-push, merge, or touch PR #615, the main MARINA SMART project, KÖL, or other projects.
- Before changing code, fetch the branch and read `FLEX_RELEASE_STATUS.md` and `FLEX_DEFECT_REGISTER.md`. Keep the defect register append-only. Before pushing, fetch again and check for new commits.
- Do not repeat accepted checks or run a full audit. Do not add extra agents or broad test suites. For a code defect, add a focused contract test, demonstrate RED then GREEN, and append evidence to the defect register.
- Update `STATUS.md` in every commit that changes project state. Keep it factual and distinguish CI/disposable-database evidence from cloud QA evidence.

## Owner-only actions

- Do not apply cloud database migrations, deploy the API, change environment variables, touch Production, move real money, issue payments, pay out funds, merge, or launch commercially without the owner's separate written approval naming the exact SHA and target.
- Keep migration `0009` as `SKIPPED_PAYMENT_FREEZE`. Never unfreeze it.
- Do not enable MFA for SUPER_ADMIN; the owner binds TOTP personally. Do not accept agreements as the owner, create users or customer facts, or claim cloud acceptance without the owner's action/evidence.
- Do not delete or rename repository files or branches without owner approval. Do not bypass or weaken CI, RLS, roles, audit, or other security controls.
- Do not expose secret values; refer only to environment-variable names. Do not invent data, pricing, contracts, or approvals. Mark unknown evidence `НЕ ПРОВЕРЕНО`.

## Required owner gates

Record as `ЖДЁТ ВЛАДЕЛЬЦА` until explicitly completed:

- Any new cloud database migration or API/Console deployment: exact-SHA written approval and target are required. Migration 0039 was applied and accepted by the owner on 2026-12-10 at SHA `5f75376`; do not reapply it.
- SUPER_ADMIN TOTP enrollment; owner binds it personally.
- Owner's browser acceptance of the agreement, cloud acceptance of two hotels, and cloud cross-hotel isolation acceptance.
- Launch payment policy and any decision about migration 0009.
- PMS signer and trust enrollment; independent restore from backup (snapshot quota currently blocks it); legal and tax review.
- Any merge, Production deployment, or commercial launch.
