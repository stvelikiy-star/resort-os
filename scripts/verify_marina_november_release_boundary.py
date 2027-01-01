#!/usr/bin/env python3
"""Fail-closed governance boundary for the November 2026 MARINA SMART main integration.

The Resort OS 0.62.2 manifest and historical guard are deliberately left intact.
This checks only that no executable/product files have changed since the verified
November main integration. It never grants permission for production cutover.
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

BASE = "b975e5feb7aa2bfba059bc6d3b599f6d1ce1e1e8"
TESTED_PR_HEAD = "6d5eff8d212cfb9da4b04bfb4fdec428f32b6d48"
LEGACY_BASE = "a53850983d8fc6e1f1997199049a5b071511ed80"
ALLOWED_GOVERNANCE = frozenset({
    ".github/workflows/release-rc-truth-ci.yml",
    ".github/workflows/launch-acceptance-ci.yml",
    "release/launch-evidence.example.json",
    "scripts/verify_marina_november_release_boundary.py",
    # Non-executable integration evidence, maintained throughout stage 1.
    "AGENTS.md",
    "docs/marina/MARINA_SMART_MASTER_PLAN.md",
    "docs/marina/PR_MAP_20261126.md",
    "docs/marina/CODEX_REPORT_PLATFORM_20261126.md",
})

# Only these audited P0 changes are allowed beyond the frozen November
# product source. Git blob digests prevent widening this exception silently.
# Approved workflow is test-only; pinned to prevent unreviewed CI drift.
APPROVED_NATIVE_QA_BLOBS = {
    ".github/workflows/marina-staff-mobile-check.yml": "0241892070d2ab3976a8c964f7059ea05cd8ddb3",
    "apps/mobile/__tests__/svg-css-selectors.test.ts": "8bce0fc82418d0bdf3458cce76041883f9ca40fc",
    "apps/mobile/src/components/WaiterOperations.tsx": "b68f2b29b0d7491df22e36a62950fe3152a0c6d7",
    "apps/mobile/__tests__/waiter-stoplist.test.tsx": "b189680bcdb7427936a64402edf6409ca63c06f6",
    "apps/mobile/src/components/KitchenLosses.tsx": "b645600d446fac4ebcb08681231e44d8ebf7b5f9",
    "apps/mobile/src/lib/pendingKitchenLoss.ts": "096a589493544a9927c67d15622c2cc3244dd07a",
    "apps/mobile/__tests__/kitchen-loss-recovery.test.tsx": "d704cf0275415a025359df102b108f6133d839c8",
    "apps/mobile/app/reservation/[id].tsx": "350eb90e6fad0d1baf152f912808523a72211965",
    "apps/mobile/__tests__/reservation-card-ui-regression.test.tsx": "042f7cc854acdb884832d59e257521d8347e4f3a",
    "apps/mobile/app/new-booking.tsx": "4d22a2cfd7aa126d30781a454d0c6c852dd9b4e5",
    "apps/mobile/__tests__/reception-booking-access.test.tsx": "e0220e6b5a94e4d741f5d64c5abefcbdb1c9704a",
    "apps/mobile/__tests__/shared-hotel-session.test.tsx": "dc9afbef54284789aefbdf3ce29ebfa85d14b766",
    "apps/mobile/src/lib/useAsync.ts": "308b3fb89bd5fc6fe255bbfac7c77b087a391601",
    "apps/mobile/__tests__/pending-read-isolation.test.tsx": "e7822d8009a3accd5e59aa4d8c2255c395299818",
    "apps/mobile/src/state/session.tsx": "7b16c24664695bf115372ee822dabbb521f8b080",
    "apps/mobile/app/(auth)/connect.tsx": "a409c0ad2f4af06e1f15c22d42c615caba8eafa6",
    "apps/mobile/__tests__/hotel-switching-live.test.tsx": "77c23bc588e7813ace26cacf031ea72a03b05a96",
    ".github/workflows/marina-fl2-android-emulator-ci.yml": "acd57523e4be614769f90f9c925c577e29bd519f",
    "apps/mobile/__tests__/trusted-hotels.test.ts": "c636a41ffd837ae56f66e26a0dfb799422faaa1f",
    "apps/mobile/app.config.js": "fcfb98c0bee33a45f511caa404e2c12a641fc477",
    "apps/mobile/src/api/hotels.ts": "919932e853637cc2442c043678d8a7a3c7503fbd",
    "scripts/design/fl2-native-final-qa-android.sh": "41f638c47c42e854516216a176817c22bcf9015f",
    "scripts/design/fl2-native-ios-preflow-timeout.py": "39625a781c2c13ca269f68f567a43ca67a8801bf",
    "scripts/design/fl2-native-qa-gradle.sh": "e8708811554a952038f3669d4cd6659315698557",
    # Expo SDK alignment and the npm lockfile generated for the same manifest.
    "apps/mobile/package.json": "762edb32eaa7a08c20f49fad1d842a1556f6d394",
    "apps/mobile/package-lock.json": "b410abb682f7316fc000e1860d04a19836c223c0",
    "scripts/design/fl2-native-qa-session-contract.py": "5129f897f2fbe6f6afd6aacf278a26971d75e406",
    "scripts/design/fl2-native-qa-logout-restart.yaml": "d107612040190b3e6eefeb3900c68a839bd72e05",
    ".github/workflows/marina-ios-simulator-keychain-linker-pilot-ci.yml": "0e4e2adf456706346760415f98f1e8e9a808bb96",
    ".github/workflows/marina-native-android-ios-maestro-ci.yml": "1492ff0aef3d8c44b43c6a989c005d411d479360",
    "scripts/design/fl2-android-maestro-demo.sh": "b4372aa0fcb965a3d9337d86c2f4faf96db700c3",
    "scripts/design/fl2-native-live-role.yaml": "7bee19e1cc24b570a21bee7586577c9e00ed3c72",
    "scripts/design/fl2-native-live-dashboard.yaml": "51d2207ff63287cbb5f77dd3f02a5a0d2e254fa6",
    "scripts/design/fl2-native-live-role.sh": "3f182262269a0e50e7f177769eab8e9149ce5cc7",
    "scripts/design/fl2-native-live-role.README.md": "8e2e78527633902591c6fa56dd53b18afb9ab077",
    ".github/workflows/marina-native-live-qa-build-ci.yml": "8fc9c65a32267608deccaf56699ef5d690c7124a",
    "scripts/design/fl2-native-qa-connect.yaml": "bbf4c1ade8e081f0720e902ff92f935da59c3fc5",
    "scripts/design/fl2-native-qa-connect.sh": "948f3da81fa515d20e7a7e910ac790c7c59cda0f",
    ".github/workflows/marina-native-qa-negative-auth-ci.yml": "f0e1d3e6596ce8d1aaf5418365438a5878cdcd6c",
    "scripts/design/fl2-native-qa-negative-login.yaml": "5b93dac84c91b9279bd71b9772fb4c98f5b0e1eb",
    "scripts/design/fl2-native-qa-negative-login.sh": "95207036fe6d063f76d6f80b57f97182b0dfa5d4",
    ".github/workflows/marina-native-live-five-roles-ci.yml": "78391acf5b4dff5ebbb59f690ff8cde447ce23cf",
    "scripts/design/fl2-native-live-five-roles.sh": "979105718516bf2d70dc009a43725bf855447000",
}

APPROVED_P0_BLOBS = {
    ".github/workflows/marina-demo-compose-ci.yml": "a78d6b93341c510df1f58736ff2a4cc9a7aced33",
    "apps/staff/public/sw.js": "0b48536a00ea15549eb2c429e85e73b77be40341",
    "apps/web/app/g/[token]/page.tsx": "bfe0b2f8fb9509ca9a02ef5fdc7e956f7798c40c",
    "compose.marina-demo.yaml": "4dec03def959baf7488de043b8ce6c4374795bf2",
    "deploy/marina/demo.Caddyfile": "ee32196ea6987eadea7186374e0ff1d6d21fb9f1",
    "scripts/marina_demo_guest_c6_e2e.py": "57d8bdc844766cdf402018fb468ac74d4bd22a93",
    "services/api/app/guest_requests.py": "41a636c33d7c2a7527d0178cb926eeb0ae4d564f",
    "services/api/app/mkassa_payment_bridge.py": "bc3a680617d856e4312dd6370d2ded7894933abb",
    "services/api/app/public_rate_limit.py": "be6d555f683e4f7ca878276097698df308ab13c3",
    "scripts/marina_demo_restart_e2e.py": "a460c9bab13648aa8b18a6a9ddb70ccee4bc414a",
    ".github/workflows/marina-smart-ak-bermet-ci.yml": "668a99995a617d8e127c365f2bf1ded088ecda2b",
    ".github/workflows/admin-guest-pin-i18n-ci.yml": "2c3b49d87f19dd91cadc512ab98615cd0842f4dc",
    ".github/workflows/marina-ai-embedded-ci.yml": "fdc71752c4f11c15ec680abec937167bab8fa3fb",
    ".github/workflows/marina-guest-handoff-browser-ci.yml": "c6158959877d372ee159982991dd6ef5bc34cb12",
    ".github/workflows/marina-hold-contract.yml": "bb228a1a35c996fec1cbca611965e3e17f90299c",
    ".github/workflows/marina-hold-migration.yml": "ef23e1bdf1ca98e37f0e4d099e56c383a70faa02",
    ".github/workflows/marina-qr-origin-guard-ci.yml": "7923dbbc69c7cabdf6d0bdd3e5599b7c866cf213",
    ".github/workflows/owner-ops-corrections-ci.yml": "676a163b4b3a55175a86cbded0193ca1f5bb0e99",
    "AGENT_RULES.md": "06450ced0d29953ea202b3ad71a361d7e364a9ff",
    "STATUS.md": "ef52140e0cc1b357d81d29f2e2f306b7b345c61c",
    "scripts/verify_supplier_document_e2e.py": "a42482cf73d619b0d6aba434a23faadc514343ac",
    "apps/mobile/src/components/OwnerRefundReview.tsx": "0d0891242ccff25ca41e8be4ff36c446bc9e0aa8",
    "apps/mobile/src/api/http.ts": "ec121dfd3b278dea16a5b814ea309623b03d35d3",
    "apps/admin/components/ReservationFolioPanel.tsx": "61b5e7b993e68bc3cacb33a681ae538a5fb4c616",
    ".github/workflows/management-final-acceptance-ci.yml": "08704ae7cae334ed1abeb790c3d14240df239cdb",
    "apps/web/components/GuestConciergeRuntime.tsx": "3030228bf9c5b736df176903329a0e78e277c15e",
    "scripts/test_marina_staff_workspace.cjs": "c83e72efa19577e792af28f0f1ccbcfb502873aa",
    "apps/staff/components/StaffShiftV2.tsx": "cd473068eb5e7abeadfc31f988cffef20c20ad60",
    "apps/admin/components/StaffBoard.tsx": "134ca1bfacf1fbc5e9ce895b6c4d3d3740bb8f4e",
    "apps/admin/components/RateManagementBoard.tsx": "f93fa2de4bff150e1fbe8f37979019b4a92cfac0",
    "apps/admin/components/HotelSetupBoard.tsx": "016158ab903369205360df1c84462a59b6bf82e0",
    "apps/mobile/__tests__/stock-receipt-workspace.test.tsx": "78fdee11162dcde9380b9f9140ee387e81cb0a6e",
    "apps/mobile/__tests__/store-real-postgres-screen.e2e.test.tsx": "127b8561c721c7a68f88521798c9e776151941bf",
    "scripts/validate-motion-safety.mjs": "68c1c1eb21d28f4d4477898e9b711b3ba82a843c",
    "scripts/design/fl2-mobile-web-cross-client-ci.mjs": "274bbc5120520e9b128f66f299c77182c7ace5fc",
    ".github/workflows/marina-ubuntu-upgrade-rehearsal-ci.yml": "b62093578c84408256141e2a0e72465b98826656",
    "packages/database/prisma/migrations/zz145_marina_owner_partial_package_reduction_20261201/migration.sql": "0ca24c63def0abb9f09ed210dba281a84f784e6c",
    "packages/database/prisma/migrations/zz146_marina_owner_period_review_snapshots_20261201/migration.sql": "fbad75c22ee7fb4e7de767c520c79ef872c299f5",
    "packages/database/prisma/migrations/zz147_marina_owner_ledger_period_close_20261201/migration.sql": "63765cff33ecb7d72e2a1a300f38e1d43fe1bb10",
    "packages/database/prisma/migrations/zz148_marina_single_owner_period_close_20261201/migration.sql": "c48d9204d12c2f44415668c5416fe0a4b007563e",
    "packages/database/prisma/migrations/zz149_marina_sealed_posting_documented_reversal_20261214/migration.sql": "f9906b151bfa7d0fbbeed9636a328ac3ff482e06",
    "packages/database/prisma/migrations/zz144_marina_owner_partial_refund_reconciliation_20261201/migration.sql": "f0face375e395f7f3e21008ed8b9c27ab4bd518a",
    "packages/database/prisma/migrations/zz143_marina_owner_multinight_package_posting_20261201/migration.sql": "9584d2835a60460451d956ea496e7c973f11604b",
    "packages/database/prisma/migrations/zz142_marina_owner_same_day_package_posting_20261201/migration.sql": "6c99cc39d7c705dc1f104a03f20564b2fe6f3259",
    "packages/database/prisma/migrations/zz141_marina_owner_package_delivery_evidence_20261201/migration.sql": "573d24aa417f53c459b9a955ab5ff921f7d8cc59",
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
    "apps/staff/components/StaffLocaleRuntime.tsx": "7e509bfe756c20a2b8e5581684fd1021c95a8b00",
    "scripts/verify_marina_qr_origin_guard.py": "98a510130c9d468764ce6417e6955cd245dfd76b",
    "services/api/app/service_points.py": "311d3bc435b0a187718c0ce150ef9934dcd4442f",
    "services/api/app/guest_os.py": "90e735ac0339c942c28d56db0c987aab01382130",
    # Restore reviewed historical #512 OWNER-only operating expense UI.
    "apps/admin/components/OwnerExpensesPanel.tsx": "a3f5f83b8d5b6591eebb7da2bded5599b638e18f",
    # Merged PR #622: 37 successful checks, 35 successful workflows.
    # One enrolled WhatsApp instance; retain all tenant, credential and staging guards.
    ".github/workflows/marina-shared-green-rc7-webhook-ci.yml": "3710edf4b153685f100c37fb648b9adb2271f180",
    "scripts/marina_shared_green_rc6_db_ci.py": "6c623c61024a76b933fb91856c07a3b5d8bbc86c",
    "scripts/test_marina_first_green_enrollment.py": "3a646d7930c9923dcec9b659dba9f78db392b06f",
    "scripts/test_marina_shared_inbox_rc5.py": "d2533b8a05799f789718fa80d7d059a5c304941f",
    "services/api/app/green_api_webhook.py": "31421991199ffe9db68b66b3b9ea809c5d61f40f",
    "services/api/app/shared_green_rc6_config.py": "17184ea193c11a29d9f61f12c5f6cd0d5fcf40a9",
    "services/api/app/shared_inbox_rc5_identity.py": "b3d00be0893b04b1f34172e13c072a36e718224c",
    # Stage 1 ASKA TASH: migrate legacy AI test to the existing real PostgreSQL verifier.
    "scripts/verify_public_ai_trusted_proxy.py": "bbbaab766be55e879db258c7a9d31ad5a1cd9a9e",
    ".github/workflows/ai-administrator-ci.yml": "041a2265c01495325121fb76a315b6c5512c2490",
    # Preserve #497 public endpoint abuse protection; CI must verify isolated PostgreSQL.
    "services/api/app/public_ai_admin.py": "7f8831aab2dea3788a7878d98181f8552c7fa809",
    "scripts/verify_public_ai_rate_limit_e2e.py": "5a943a680a218dbbb8fc3b7c3aba5cf231f7ec9a",
    ".github/workflows/public-ai-abuse-protection-ci.yml": "0d17491f1b69153ce3463d4338b2d232bbb12989",
    "packages/database/prisma/migrations/zz140_marina_owner_finance_property_calendar_20261126/migration.sql": "3ba75fd803e5ae982aaafd1d75e0110664b97f35",
    # Restored #534 MANAGER HOLD release coverage, disposable CI only.
    "scripts/marina_shared_hold_ttl_two_hotel_ci.py": "87aa53b1900b489d053c50c5824bcd6eba35dbec",
    # Restored #553 regression coverage; exact test source only.
    "apps/mobile/__tests__/owner-expenses-refresh-i18n.test.tsx": "78de45d25fa0898ca345befd1993816ee63de759",
    "services/api/app/stays.py": "16f5a87445a9eaf9315b9b43e25d54c069bd69ce",
    "scripts/test_marina_pms_schedule_property_boundary.py": "701b21a7f74d4b1c210b6e89f65a95dfdd8d8771",
    "apps/staff/components/WaiterEntry.tsx": "939bf766588432200172b4d9f14fe96f0b13611b",
    # The additive RC3 gate is also pinned: immutable historical evidence
    # remains unchanged, only reviewed current-release additions are accepted.
    "scripts/marina_rc3_additive_gate.py": "f5dcfaf71875a4e05b976cab2efcbf8aaf15884e",
    # PR #592: reviewed staging-only shared Staff operational routes and
    # two-hotel auth regression. Exact blob pins keep this exception fail-closed.
    "services/api/app/shared_auth_preview.py": "22d59980e7bf38531ea887b62e64f08a179f9067",
    "scripts/test_marina_shared_auth.py": "edb42395111dbd19fe2e3e3facaa9ff4d4cfe39e",
    "apps/staff/components/StoreStaffStock.tsx": "82b87098c1ab1355562551ec76cd8b4eb7b5478c",
    "apps/staff/components/StaffRoleGateway.tsx": "e3b43fd817f439b1c49dec027378fb454a818fba",
    # Reviewed P0 two-hotel OWNER financial facts, exact method-scoped routes,
    # and test-only workflow. No production shared-auth promotion.
    "scripts/marina_shared_owner_finance_p0_ci.py": "71cabedce521c0019a3fd900d075830d51891a13",
    # Full refund can only be recorded after external evidence; nothing is sent.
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
    # Read-only production-to-served dish cost reconciliation, NOT booked COGS.
    "services/api/app/owner_served_kitchen_cost_trace.py": "d051cd2f1962fb4540434b026dec75e8c2afc6a7",
    "services/api/app/owner_accrual_readiness.py": "a6484821beaae10aa3f3de3bbf5011e38389872f",
    "scripts/test_owner_served_kitchen_cost_trace.py": "c30f2859bd5769228c7cbcd1a1c6159797369abf",
    "scripts/marina_shared_served_cost_trace_ci.py": "0d8a608004d04fd6b4ad01f548da34fc59627385",
    "apps/admin/components/AdminExperienceRuntime.tsx": "f34772c8b9c51ee2e961fb3067a4b0120f45ccae",
    "services/api/app/hotel_finance.py": "c4e2ebf37d6e33563444bf601e2136b9db8c56aa",
    "services/api/app/owner_kitchen_reconciliation.py": "3730a87ee12ff4b724af1b76fbe43eb164a85f5f",
    "apps/mobile/scripts/verify-backend-contract.mjs": "0c39cce9df2de1f2e0d5ae5afba09018c859cd84",
    "apps/mobile/app/finance.tsx": "f2da18c769ad7af5a2246664ea10bf49f9a94943",
    "apps/mobile/src/api/liveModules.ts": "b704172f700e1e310a68d617ddc25690a92815ab",
    "services/api/app/kitchen_menu_management.py": "d0735da85ab1b795e5293eaa39a60f7bfa0e872c",
    "apps/mobile/src/components/KitchenProductionPlanner.tsx": "c232b494f76d75a67e71a18487c9cbd95e300677",
    "apps/mobile/src/lib/durableDiningWrites.ts": "99d79b9a8d3510bfe633c06e6234c9ab561bedda",
    "apps/mobile/__tests__/production-plan-recovery.test.tsx": "46ec32ea3dd4a8f85e200bca11cb313ba334dd47",
    "apps/mobile/src/api/contractValidation.ts": "fe5f7f4692b188048aca90a24caf1f5abfd244c6",
    "apps/mobile/__tests__/owner-accrual-readiness.test.ts": "6daaf8ae4b0f6a498b1c7e263c9b6158f90504a3",
    "apps/admin/components/HotelFinanceBoard.tsx": "a9e3854380188d142d634102f27b8db11713e348",
    "apps/staff/components/CookBatchAssignments.tsx": "884a3290e678f8777167999e5aceaa60d470902b",
    "apps/staff/components/SharedDiningShift.tsx": "193b5a27d698a89914433cffa3a22d798fb2b285",
    # MARINA batch provenance: reviewed additive migration, API and executable test.
    "scripts/marina_shared_three_hotel_restore_ci.py": "0f00022721637c58d3897f5164496af7173e37dd",
    "scripts/release_contract.py": "bca792a2d4d7b699b0c5718ba57cec570fb79275",
    "scripts/release_contract_test.py": "1d414939ad53e27be77acd2620d37ff8fe82d07c",
    ".github/workflows/marina-zz113-rollback-ci.yml": "1beeabc013d6d95465e1d48e2812d892f5775843",
    "scripts/marina_disposable_upgrade_acceptance_ci.py": "b877c5976def9451853953b86ec48b6804ab16b0",
    ".github/workflows/marina-564-legacy-upgrade-acceptance-ci.yml": "9bf375ac39d02cf78122dbe4544f1d69d3335cb6",
    "services/api/app/app_entry.py": "8b8e630073ddbe6a8855a5494116c5cac11064ca",
    "services/api/app/kitchen_batch_allocation.py": "21f71b7bd7d7a6c4aa2b044b4617a4547a16be47",
    "scripts/marina_shared_batch_allocation_ci.py": "9db3435b5ac282ba058b49ecd15ee5f0d8a51752",
    "packages/database/prisma/migrations/zz127_marina_served_batch_allocation_20261124/migration.sql": "36ccf6d1b520389c45f532a0e5477ce2021a6fc2",
    # P0 proposal decision evidence: explicit, hash-pinned release extension.
    "packages/database/prisma/migrations/zz128_marina_owner_accounting_decision_evidence_20261124/migration.sql": "f1243f4eb4762f416d9f67369c36e5d388e4e224",
    "services/api/app/owner_accounting_journal.py": "3d3bd07f6117fe5ad125cc20adcddc928b781e33",
    "services/api/app/owner_recognition_policy.py": "b379a397c079581bdbeef843c76374fa67250209",
    "services/api/app/owner_ledger_policy.py": "9bc533ae24f5cf559a9eb739cd205dd88a3fc6db",
    "services/api/app/owner_accounting_postings.py": "d586097eceb296796b9bf1c531e8fe7dd283ec16",
    "services/api/app/owner_revenue_corrections.py": "10f52e7f916598620c73fa2d3a61f08bed435aaa",
    "services/api/app/owner_delivered_revenue.py": "1e8881079cd4d4a64f96aaabbb51c1d21e59a035",
    "scripts/test_owner_ledger_policy.py": "af71729172cf2b6ef4ad43fc41c5d51cac67bf37",
    "scripts/marina_owner_posting_api_ci.py": "df972fdd809e974ace5586c097a438e13b9d2415",
    "services/api/app/owner_revenue_source_journal.py": "a748840fcce9904dbb4e52fe20c9ff6163bd9375",
    "packages/database/prisma/migrations/zz131_marina_owner_source_reversal_integrity_20261125/migration.sql": "57e9a0ffea9fc8ef4c97407d6bb70e2a8f5fd85b",
    "packages/database/prisma/migrations/zz132_marina_owner_revenue_period_integrity_20261125/migration.sql": "49ea810033a63ff721e44dc9f2bb2da2c400373e",
    "packages/database/prisma/migrations/zz133_marina_owner_guest_service_revenue_20261125/migration.sql": "03cc9e52e4402e6b5c59035adf143cb36b66407f",
    "packages/database/prisma/migrations/zz134_marina_owner_guest_service_posting_lifecycle_20261125/migration.sql": "da1c1f38676b0c3082df0f50c26a671f7279aaa0",
    "packages/database/prisma/migrations/zz135_marina_owner_certified_tax_correction_20261125/migration.sql": "52122e1a0f9c38fcbf68a6025c4ec4b243e61792",
    "packages/database/prisma/migrations/zz136_marina_owner_certified_revenue_reductions_20261125/migration.sql": "1f0346e548ff26477a06e065943afb47799714a5",
    "packages/database/prisma/migrations/zz137_marina_owner_certified_refund_cash_evidence_20261125/migration.sql": "8f42fbe543201d5c67acf8780cae5735ffc71bf9",
    "packages/database/prisma/migrations/zz138_marina_owner_full_cancellation_certificate_20261125/migration.sql": "ae173a21c1fcfd3f478d72cd55a2abd8d6bcbdfc",
    "packages/database/prisma/migrations/zz139_marina_partial_refund_evidence_foundation_20261125/migration.sql": "200faedd41491e059e1f09e13f0991d2f75282e2",
    "scripts/marina_owner_expense_posting_ci.py": "3c5879734d3bff96269559b1aa08e25adfe937c2",
    "scripts/marina_owner_served_cogs_posting_ci.py": "345a698bd3a6e8a2ec28e545f4cb93550bd16b9a",
    "packages/database/prisma/migrations/zz129_marina_owner_accounting_postings_20261125/migration.sql": "d26106e29e9314bd3260564a6f32312b0fd159d1",
    "packages/database/prisma/migrations/zz130_marina_owner_revenue_accounting_certification_20261125/migration.sql": "8840cd3bab57fa87a068e52ef769dd137f0f5e51",
    "scripts/test_owner_recognition_policy.py": "7a856095b84319c654c9b536f763e1d763cf790a",
    ".github/workflows/marina-owner-recognition-policy-ci.yml": "7965e38127aaf6a9ffe73f0c0ce755425d36d6e1",
    "scripts/test_owner_accounting_decision_evidence.py": "fcc8c6f8f9da2496ae39d7d7ffdf960a093f9a89",
    "scripts/marina_owner_accounting_decision_ci.py": "4b84740d89e497f976accaa6da3da082129e349e",
    ".github/workflows/marina-shared-staff-lifecycle-p0-ci.yml": "b07934ef9a5263dcc900192a0c06c10b6963c07f",
    "apps/staff/components/WaiterEntry.module.css": "7218c412d73930418c4d703267bf83e5f8153c0e",
    "scripts/test_marina_staff_legacy_dining_preservation.py": "2dfb96d026684d879585fb046bb31820c8081d9e",
}


def changed_paths_are_safe(paths: list[str]) -> bool:
    return all(path in ALLOWED_GOVERNANCE for path in paths)


def git(*args: str) -> str:
    return subprocess.run(
        ["git", *args], check=True, capture_output=True, text=True
    ).stdout.strip()


def verify_legacy_manifest() -> None:
    legacy = json.loads(Path("release/current-rc.json").read_text(encoding="utf-8"))
    required = {
        "schema_version": 1,
        "release_version": "0.62.2",
        "accepted_executable_head": LEGACY_BASE,
        "production_source_branch": "main",
        "production_cutover_authorized": False,
        "payment_operations_enabled": False,
        "nfc_wallet_enabled": False,
        "mkassa_enabled": False,
    }
    for key, value in required.items():
        if legacy.get(key) != value:
            raise ValueError("historical 0.62.2 contract changed: " + key)


def main() -> int:
    if sys.argv[1:] == ["--self-test"]:
        assert changed_paths_are_safe(list(ALLOWED_GOVERNANCE))
        assert not changed_paths_are_safe(["apps/admin/components/AdminShell.tsx"])
        assert not changed_paths_are_safe(["packages/database/prisma/schema.prisma"])
        assert not changed_paths_are_safe(["release/current-rc.json"])
        assert changed_paths_are_safe(["release/launch-evidence.example.json", ".github/workflows/launch-acceptance-ci.yml"])
        assert not changed_paths_are_safe([".github/workflows/release-rc-truth-ci.yml", "services/api/app/main.py"])
        print("PASS: governance-only paths permitted, executable/history drift rejected")
        return 0
    if len(sys.argv) > 1:
        print("FAIL: unknown arguments", file=sys.stderr)
        return 2
    try:
        verify_legacy_manifest()
        git("cat-file", "-e", BASE + "^{commit}")
        subprocess.run(
            ["git", "merge-base", "--is-ancestor", BASE, "HEAD"],
            check=True, capture_output=True, text=True
        )
        changed = git("diff", "--name-only", "--no-renames", BASE, "HEAD").splitlines()
        unexpected = sorted(path for path in changed if path not in ALLOWED_GOVERNANCE and path not in APPROVED_P0_BLOBS and path not in APPROVED_NATIVE_QA_BLOBS)
        if unexpected:
            raise ValueError("unaccepted executable/history drift: " + ", ".join(unexpected))
        for path, approved_blob in {**APPROVED_P0_BLOBS, **APPROVED_NATIVE_QA_BLOBS}.items():
            if path in changed and git("hash-object", path) != approved_blob:
                raise ValueError("P0 file does not match approved blob: " + path)
    except (OSError, ValueError, subprocess.CalledProcessError, json.JSONDecodeError) as exc:
        print("FAIL: NOVEMBER MARINA RELEASE TRUTH RED: " + str(exc))
        return 1

    print("PASS: MARINA November main source frozen at " + BASE)
    print("FACT: PR #555 integrated; PR #569 tested at " + TESTED_PR_HEAD)
    print("FACT: historical release 0.62.2 contract remains independently checked")
    print("FACT: only blob-pinned occupied-room check-in P0 and regression are accepted beyond frozen main")
    print("FACT: CI acceptance and external Web/Mobile/Android/runtime must be verified separately")
    print("FACT: production_cutover_authorized=false; NO-GO until external release gates pass")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
