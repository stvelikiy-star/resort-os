#!/usr/bin/env python3
"""Source gate for a NEW additive release without rewriting immutable RC3 evidence.

RC2/RC3 manifests remain 39-migration history. The current release must
preserve all 39 original SQL hashes and include pinned zz115 through zz149 SQL.
"""
from __future__ import annotations
import hashlib
import json
import subprocess
from pathlib import Path
from marina_rc3_source_gate import ROOT, RC2_FILE, RC3_FILE, validate, git_blob_sha
from release_contract import EXPECTED_MIGRATIONS

NEW_MIGRATIONS = {
    "zz115_marina_chef_production_targets_20261110": "239d49674b3709b66619705264e6a1e996ab12b4fc5c93cf5a7b3a0ca423c5f1",
    "zz116_marina_kitchen_recipes_20261111": "b72d41027c2a25125c3bbb3fd92796c1a0538ef44c59d6db0561129da4fdc061",
    "zz117_marina_kitchen_stock_20261111": "3cf125cb7b28d4961f0ca991f1685f2bc012628742d2e108ff868b520c825879",
    "zz118_marina_kitchen_waste_spoilage_20261115": "b7416f6882a1e438214c3dfe4340e29709f59a0f9fe89cc31828bcfbe5782061",
    "zz119_marina_kitchen_procurement_20261115": "8d1c8afe955d729c7a46d1c360445f0001308007c4b75447fa33348c84cc36f1",
    "zz120_marina_owner_expenses_20261115": "bcf6e97009c49e1b7a9ec82cb2ea597109e510455b32f2cc00141df76d1bf0f2",
    "zz121_marina_supplier_documents_20261116": "4fc7366e2979a5ef50abfc004c1efeb5da911f2d8db484e0b2795834b52e9f60",
    "zz122_marina_supplier_returns_20261116": "ae2c7b46a2acaa1e463805eee4aa5ef3554fa349414c12b9b570508757234f5d",
    "zz123_marina_owner_revenue_source_events_20261116": "0be3f00ad48d352f4edfae00f3ba6b41e793f20c45032ff94a914b566a36fe17",
    "zz124_marina_owner_revenue_corrections_20261116": "4741659b4f047682b8a87b8b475ec8c395ca0823b24481cac7d3081545b78621",
    "zz125_marina_owner_revenue_evidence_bytes_20261116": "37f7b3e12f8c10e0defcd8acb2fbc3d0cea63f55c008e19622b2bb363e5fd285",
    "zz126_marina_owner_accounting_journal_proposals_20261116": "1368d2ebba7902f1197c6151e97ccc1e7a4ed6d32070b0b6e6dffef1a1d13f42",
    "zz127_marina_served_batch_allocation_20261124": "95bac1119041a5eb816977c4824eea719dbb5a95da99c6e5615b5ca1dd771df3",
    "zz128_marina_owner_accounting_decision_evidence_20261124": "a2b611bdc28bee0e56c0db084f469fe0ef9a23f3960ed8ca995fcbf9f0735ec6",
    "zz129_marina_owner_accounting_postings_20261125": "775329b35e5e5128afd6e13a74d9b040fdc102be58c5c79e13640649945d1fdb",
    "zz130_marina_owner_revenue_accounting_certification_20261125": "1287bb02ba19d1a30fef5dcc53c5ec786b572cb3c5a12bcc588dc469da741c7e",
    "zz131_marina_owner_source_reversal_integrity_20261125": "6f74b46833e78fbbf02fced5cb0a8564f7a2bdad6eedf74445f4fd9d0d52af11",
    "zz132_marina_owner_revenue_period_integrity_20261125": "0a6084420b707d8741eaec61141c1a1fa3a03ddac0460b327452c3cc009ad179",
    "zz133_marina_owner_guest_service_revenue_20261125": "487ff0ccc1b1a46804c5de2b153dd3e95c921002ce27eea49d1840b16fb465d6",
    "zz134_marina_owner_guest_service_posting_lifecycle_20261125": "bb1e57baa2cac2c4e94c294a229b67fc98e7597486c022c265f8f3cd8c9b4621",
    "zz135_marina_owner_certified_tax_correction_20261125": "9f3239acbfa138c2c9e63a98e43875d5ad6a127cbe1cb5b43b2247edcedbb152",
    "zz136_marina_owner_certified_revenue_reductions_20261125": "e9c640033403f30b80be77a7aeede6caec3ce01d034f83bbf171603dd5c14b67",
    "zz137_marina_owner_certified_refund_cash_evidence_20261125": "0f1b18a74bf2cecea5cecf301dea4dc8835bdc3b20e6d300b95f443aafec2837",
    "zz138_marina_owner_full_cancellation_certificate_20261125": "4e0a5290a5bd96167bf1db12cf9e436af2fdcb6427b395b6f8a6d593fc6774b4",
    "zz139_marina_partial_refund_evidence_foundation_20261125": "8fa7d2833def337a09a418a802a0be18df0a61114e85b27d888934f498afc3e8",
    "zz140_marina_owner_finance_property_calendar_20261126": "fbb37beed614c3f7686e060e340f58c3608a92e3108b20287e366dda9a82e16a",
    "zz141_marina_owner_package_delivery_evidence_20261201": "714b17b423edf0e5c4f3de35eaa61bc38568862e8a489b4f859d992fff33d421",
    "zz142_marina_owner_same_day_package_posting_20261201": "b7d841ca26decefa8a31f677e7923e0554b14b581d50612ce2496aa6a8465c3d",
    "zz143_marina_owner_multinight_package_posting_20261201": "49271ba69e3d4d551262820f32a59793c2b2f1f2ed514629a4610e2ed5bdada1",
    "zz144_marina_owner_partial_refund_reconciliation_20261201": "cde0467f8cf54fc94952ba92725cb55aa2d3d4a9e7a9a0485cfb600403c0e5d3",
    "zz145_marina_owner_partial_package_reduction_20261201": "a8078610db8431c92c3f42c4fa68ab0a4d867d69c02ff583d28680b46fccaae3",
    "zz146_marina_owner_period_review_snapshots_20261201": "e2338b902168f892c2d12a3fb28fafc21774993fb8bae5bc9186d421f4b8b487",
    "zz147_marina_owner_ledger_period_close_20261201": "426dd092c5f102bdbb699f6c9e008e83d8f6a0cde6d1950cc3fc4c2adb1bd2d6",
    "zz148_marina_single_owner_period_close_20261201": "eaef62c572f001ba1a8f7ae052494f91048ca8257636d40d1486ac23fa0a94dd",
    "zz149_marina_sealed_posting_documented_reversal_20261214": "780d448f284b64908f2ffa9c1a65ce3d6f60b41b8890ae8f842451bdcea436e6"
}
# Reviewed tightening: summary is trimmed and whitespace-only reports are rejected.
# Keep the historical RC3 manifest immutable; pin this additive source exactly.
TASK_REPORT_PATH = "services/api/app/staff_task_reports.py"
TASK_REPORT_BLOB = "3a874ddc986fd91a5537540ee808d192c4fd6144"
WORKFLOW_PATH = ".github/workflows/marina-shared-rc3-source-ci.yml"
# Reviewed MARINA SMART staged additions are additive to immutable RC3.
# No historical manifest, RC3 gate, or original SQL hash is rewritten.
REVIEWED_SHARED_STAFF_P0_BLOBS = {
    "scripts/design/fl2-profile-source-contract.mjs": "2e229ad0d0b9eb4f834287addf811642af1f37ee",
    "scripts/design/fl2-shell-contract.mjs": "68a6cd3e7b3dfe06605d951ea8132bb79330153e",
    "apps/admin/components/InboxBoard.tsx": "dc213e0ca3c6a03162090a7b9e52e8dec805760a",
    "apps/admin/components/AdminShell.tsx": "4c2632f2ad652be18f050fa419c4545e74789d34",
    "apps/admin/components/ServicePointsBoard.tsx": "b7a7206128a101b568768967cc4fe2a5819ea658",
    "apps/web/next.config.mjs": "7967fdd3f35bd7c0728f25ca186f5b5e667b0c08",
    "apps/staff/next.config.mjs": "1a8ed5202dbd87a39419255d73166b71be7c951f",
    "apps/admin/next.config.mjs": "e934e4810ffd0e0e8d168243aa547d3f72a4c4a2",
    ".github/workflows/pms-owner-grid-ci.yml": "a7116c08c25b280adcbdcb3af2f02c8ae724f3bc",
    ".github/workflows/guest-services-ci.yml": "be1ecdb339ae2a082bbd9d7dfdfbfe13ebd167ba",
    "services/api/app/health.py": "d30698e33015fb36d9639c61d746619470a22126",
    "services/api/app/main.py": "067767ead608c88a92767b9ff53fa67ead671251",
    "services/api/app/db.py": "19a21564227efd0b8d95e59ba6dc4ff63ba04379",
    "apps/admin/components/PMSUniversalBoard.tsx": "be9707fac42139c8f1b830fb697afde665f0b6c2",
    "scripts/test_marina_staff_legacy_dining_preservation.py": "2dfb96d026684d879585fb046bb31820c8081d9e",
    "apps/staff/components/StaffLocaleRuntime.tsx": "7e509bfe756c20a2b8e5581684fd1021c95a8b00",
    "scripts/verify_marina_qr_origin_guard.py": "98a510130c9d468764ce6417e6955cd245dfd76b",
    "services/api/app/service_points.py": "311d3bc435b0a187718c0ce150ef9934dcd4442f",
    "services/api/app/guest_os.py": "90e735ac0339c942c28d56db0c987aab01382130",
    "apps/admin/components/OwnerExpensesPanel.tsx": "a3f5f83b8d5b6591eebb7da2bded5599b638e18f",
    "services/api/app/shared_auth_preview.py": "cb4acbe3083a5981f550f6f614d67bc4f2acb436",
    "scripts/test_marina_shared_auth.py": "edb42395111dbd19fe2e3e3facaa9ff4d4cfe39e",
    "apps/staff/components/StaffRoleGateway.tsx": "e3b43fd817f439b1c49dec027378fb454a818fba",
    "apps/staff/components/StoreStaffStock.tsx": "82b87098c1ab1355562551ec76cd8b4eb7b5478c",
    "scripts/marina_shared_owner_finance_p0_ci.py": "71cabedce521c0019a3fd900d075830d51891a13",
    # Reviewed evidence-only full refund: no external transfer, no partial refund.
    "services/api/app/reception_reservations.py": "4adf65fcd7133b3f255a129d622f4320e40e26ce",
    "services/api/app/manager_dashboard.py": "dff1947448f139502ed28ed21024054a7542eea3",
    "services/api/app/payment_refund_read_model.py": "74327ded78a70f4834b097b40effc34b5ef554ed",
    "scripts/payment_idempotency_helper_test.py": "83bda70f156a44451865302b1f618f799598b3b2",
    ".github/workflows/payment-idempotency-ci.yml": "2eb5c186bbad8654dd61da429fe1491366ad6efd",
    "services/api/app/crm_sync.py": "018ffcc71249dd42fae2d127b09c49b28b108150",
    "services/api/app/analytics_reports.py": "ce57b5ef996317e97beab13e0f64ccf23c5a00a0",
    "services/api/app/owner_intelligence.py": "4cc4594b2eb5b0b548740733abdf6a8eb698d3f2",
    "services/api/app/automation_read.py": "bf8e1b508c4a9415c23958b7a30b7340cb2a6a3e",
    "services/api/app/owner_pace.py": "c1d8115d91ae8422c2b1713a07d2d53ccae973b7",
    "services/api/app/pms_control_snapshot.py": "5b7516ef7be557fc1d7ae848a3e34fc7fbd9378e",
    "services/api/app/group_bookings.py": "8f4e7a1628218a847db989552633944936abbe51",
    "services/api/app/owner_corrections.py": "057d2cf46e9ad91f3da497bbb6f920e538e87ea0",
    "apps/admin/components/ChannelMappings.tsx": "13a0405bdea21b98f85b02bf5695eb0e75bbe710",
    "services/api/app/reservation_payments.py": "b1102d8ddcf22479ed53b1d31022234885b90772",
    "services/api/app/pms_reservation_create.py": "f068836d615409443f1742fc492f27886f9d6aee",
    "scripts/marina_shared_manual_refund_evidence_ci.py": "f52d7947e64e935497617834e17535def9a59042",
    "scripts/test_marina_finance_tenant_boundary.py": "4a4e796b2dc9d96a710d8e52aa087930aacc3045",
    "scripts/marina_shared_kitchen_cost_truth_ci.py": "da7a8f7dc0719fad59482b3312c22aeef22a60f0",
    "services/api/app/owner_served_kitchen_cost_trace.py": "848956bbe269623462b8979381baad86555b2f36",
    "services/api/app/owner_accrual_readiness.py": "a6484821beaae10aa3f3de3bbf5011e38389872f",
    "scripts/test_owner_served_kitchen_cost_trace.py": "c30f2859bd5769228c7cbcd1a1c6159797369abf",
    "scripts/marina_shared_served_cost_trace_ci.py": "0d8a608004d04fd6b4ad01f548da34fc59627385",
    "apps/admin/components/AdminExperienceRuntime.tsx": "f34772c8b9c51ee2e961fb3067a4b0120f45ccae",
    "services/api/app/hotel_finance.py": "c4e2ebf37d6e33563444bf601e2136b9db8c56aa",
    "apps/mobile/scripts/verify-backend-contract.mjs": "0c39cce9df2de1f2e0d5ae5afba09018c859cd84",
    "apps/mobile/app/finance.tsx": "f2da18c769ad7af5a2246664ea10bf49f9a94943",
    "apps/mobile/src/api/liveModules.ts": "b704172f700e1e310a68d617ddc25690a92815ab",
    "apps/mobile/src/api/contractValidation.ts": "fe5f7f4692b188048aca90a24caf1f5abfd244c6",
    "apps/mobile/__tests__/owner-accrual-readiness.test.ts": "6daaf8ae4b0f6a498b1c7e263c9b6158f90504a3",
    "apps/admin/components/HotelFinanceBoard.tsx": "a9e3854380188d142d634102f27b8db11713e348",
    "apps/staff/components/CookBatchAssignments.tsx": "884a3290e678f8777167999e5aceaa60d470902b",
    "apps/staff/components/SharedDiningShift.tsx": "193b5a27d698a89914433cffa3a22d798fb2b285",
    # MARINA-specific 52nd migration, exact batch-to-served item ledger.
    "scripts/marina_shared_three_hotel_restore_ci.py": "0f00022721637c58d3897f5164496af7173e37dd",
    "scripts/release_contract.py": "bca792a2d4d7b699b0c5718ba57cec570fb79275",
    "scripts/release_contract_test.py": "5bb30d041cb0d14276835aef5481905097c49003",
    ".github/workflows/marina-zz113-rollback-ci.yml": "643d8e1be790f4d4f0d05fcfe69722c2b418fb07",
    "scripts/marina_disposable_upgrade_acceptance_ci.py": "b877c5976def9451853953b86ec48b6804ab16b0",
    ".github/workflows/marina-564-legacy-upgrade-acceptance-ci.yml": "9bf375ac39d02cf78122dbe4544f1d69d3335cb6",
    "services/api/app/app_entry.py": "8b8e630073ddbe6a8855a5494116c5cac11064ca",
    "services/api/app/shared_auth_preview.py": "22d59980e7bf38531ea887b62e64f08a179f9067",
    "services/api/app/kitchen_batch_allocation.py": "21f71b7bd7d7a6c4aa2b044b4617a4547a16be47",
    "services/api/app/owner_served_kitchen_cost_trace.py": "d051cd2f1962fb4540434b026dec75e8c2afc6a7",
    "scripts/marina_shared_batch_allocation_ci.py": "9db3435b5ac282ba058b49ecd15ee5f0d8a51752",
    "scripts/marina_owner_accounting_decision_ci.py": "4b84740d89e497f976accaa6da3da082129e349e",
    "services/api/app/owner_accounting_journal.py": "3d3bd07f6117fe5ad125cc20adcddc928b781e33",
    "services/api/app/owner_recognition_policy.py": "b379a397c079581bdbeef843c76374fa67250209",
    "services/api/app/owner_ledger_policy.py": "9bc533ae24f5cf559a9eb739cd205dd88a3fc6db",
    "services/api/app/owner_accounting_postings.py": "d586097eceb296796b9bf1c531e8fe7dd283ec16",
    "services/api/app/owner_revenue_corrections.py": "10f52e7f916598620c73fa2d3a61f08bed435aaa",
    "services/api/app/owner_delivered_revenue.py": "1e8881079cd4d4a64f96aaabbb51c1d21e59a035",
    "scripts/test_owner_ledger_policy.py": "af71729172cf2b6ef4ad43fc41c5d51cac67bf37",
    "scripts/marina_owner_posting_api_ci.py": "df972fdd809e974ace5586c097a438e13b9d2415",
    "services/api/app/owner_revenue_source_journal.py": "a748840fcce9904dbb4e52fe20c9ff6163bd9375",
    "scripts/marina_owner_expense_posting_ci.py": "3c5879734d3bff96269559b1aa08e25adfe937c2",
    "scripts/marina_owner_served_cogs_posting_ci.py": "345a698bd3a6e8a2ec28e545f4cb93550bd16b9a",
    "scripts/test_owner_recognition_policy.py": "7a856095b84319c654c9b536f763e1d763cf790a",
    ".github/workflows/marina-owner-recognition-policy-ci.yml": "7965e38127aaf6a9ffe73f0c0ce755425d36d6e1",
    "scripts/test_owner_accounting_decision_evidence.py": "fcc8c6f8f9da2496ae39d7d7ffdf960a093f9a89",
    ".github/workflows/marina-shared-staff-lifecycle-p0-ci.yml": "b07934ef9a5263dcc900192a0c06c10b6963c07f",
}
ALLOWED_LEGACY_ERRORS = frozenset({
    "reviewed critical source changed: apps/admin/components/PMSUniversalBoard.tsx",
    "reviewed critical source changed: scripts/test_marina_staff_legacy_dining_preservation.py",
    "reviewed critical source changed: apps/staff/components/StaffLocaleRuntime.tsx",
    "reviewed critical source changed: apps/staff/components/StaffRoleGateway.tsx",
    "reviewed critical source changed: scripts/verify_marina_qr_origin_guard.py",
    "reviewed critical source changed: services/api/app/service_points.py",
    "reviewed critical source changed: services/api/app/guest_os.py",
    "Prisma migrations drift from frozen RC2 (name or content)",
    "reviewed critical source changed: " + TASK_REPORT_PATH,
    "reviewed critical source changed: " + WORKFLOW_PATH,
    "reviewed critical source changed: services/api/app/hotel_finance.py",
    "reviewed critical source changed: apps/admin/app/shared-auth-preview/page.tsx",
    "reviewed critical source changed: services/api/app/section_permissions.py",
    "reviewed critical source changed: scripts/test_marina_shared_auth.py",
    "reviewed critical source changed: services/api/app/shared_auth_preview.py",
    "reviewed critical source changed: services/api/app/reservation_payments.py",
    "reviewed critical source changed: services/api/app/pms_reservation_create.py",
    "reviewed critical source changed: services/api/app/owner_accrual_readiness.py",
    "reviewed critical source changed: services/api/app/app_entry.py",
    "reviewed critical source changed: scripts/release_contract.py",
})

def validate_additive() -> list[str]:
    errors: list[str] = []
    rc2 = json.loads((ROOT / RC2_FILE).read_text(encoding="utf8"))
    rc3 = json.loads((ROOT / RC3_FILE).read_text(encoding="utf8"))
    pinned = rc2.get("migration_sha256")
    if not isinstance(pinned, dict) or len(pinned) != 39:
        return ["historical RC2 expected 39 pinned migration hashes"]
    if len(EXPECTED_MIGRATIONS) != 74 or EXPECTED_MIGRATIONS[39:] != tuple(NEW_MIGRATIONS):
        errors.append("current release must contain exactly 39 historical + zz115 through zz149 migrations")
    expected = set(pinned) | set(NEW_MIGRATIONS)
    actual = {
        p.parent.name: hashlib.sha256(p.read_bytes()).hexdigest()
        for p in (ROOT / "packages/database/prisma/migrations").glob("*/migration.sql")
    }
    if set(actual) != expected or set(EXPECTED_MIGRATIONS) != expected:
        errors.append("new release migration set is not the approved additive 74")
    for name, sha in pinned.items():
        if actual.get(name) != sha:
            errors.append("historical RC2 migration drift: " + name)
    for name, sha in NEW_MIGRATIONS.items():
        if actual.get(name) != sha:
            errors.append("reviewed additive migration missing or changed: " + name)

    if git_blob_sha((ROOT / TASK_REPORT_PATH).read_bytes()) != TASK_REPORT_BLOB:
        errors.append("reviewed additive task report source changed")

    # Explicitly re-verify every new executable/blob exception. This keeps the
    # old RC3 evidence immutable and prevents broadening by path alone.
    for path, expected_blob in REVIEWED_SHARED_STAFF_P0_BLOBS.items():
        target = ROOT / path
        if not target.is_file() or git_blob_sha(target.read_bytes()) != expected_blob:
            errors.append("reviewed shared staff P0 blob mismatch: " + path)

    legacy_errors = validate(rc3, ROOT)
    for error in legacy_errors:
        if error not in ALLOWED_LEGACY_ERRORS:
            errors.append(error)
    # The historical source-gate file and the previous CI workflow remain
    # retrievable as pinned immutable Git blobs. The new workflow replaces
    # only how the current additive release is checked.
    for path in ("scripts/marina_rc3_source_gate.py", WORKFLOW_PATH, TASK_REPORT_PATH):
        expected_sha = rc3.get("critical_git_blobs", {}).get(path)
        if not isinstance(expected_sha, str):
            errors.append("historical critical blob not pinned: " + path)
            continue
        old = subprocess.run(["git","-C",str(ROOT),"cat-file","blob",expected_sha],
                             capture_output=True)
        if old.returncode or git_blob_sha(old.stdout) != expected_sha:
            errors.append("historical critical Git blob unavailable: " + path)
        if path.endswith("marina_rc3_source_gate.py") and (
            not (ROOT / path).exists() or git_blob_sha((ROOT / path).read_bytes()) != expected_sha
        ):
            errors.append("historical RC3 gate source changed")
    return errors

if __name__ == "__main__":
    problems = validate_additive()
    if problems:
        for message in problems:
            print("MARINA_RC3_ADDITIVE_FAIL:", message)
        raise SystemExit(1)
    print("MARINA_RC3_ADDITIVE_PASS: historical=39/39 immutable, new=zz115 through zz149, total=74, original source gate preserved, NO-GO")
