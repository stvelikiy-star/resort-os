"""Existing real HTTP/RLS assertions executed against the shipped FLEX module."""
import marina_flex_catalog_admin_http_test as contract
from _flex_contract_support import require_disposable


class TestCatalogAdmin(contract.ActualDatabaseAdminHTTP):
    @classmethod
    def setUpClass(cls):
        require_disposable(owner_required=True)
        super().setUpClass()


    def test_19_finance_write_scope_validation_and_replay(self):
        path = "/v1/platform/synthetic-cash-journal"
        a, b = contract.HOTEL_A, contract.HOTEL_B
        agreement = self.get("/v1/platform/agreement-drafts?hotel_id=" + a).json()["agreements"][0]["id"]
        query = path + "?hotel_id=" + a + "&agreement_id=" + agreement
        before = self.get(query).json()
        payload = {"hotel_id": a, "agreement_id": agreement,
                   "expected_sequence": before["sequence"],
                   "event": {"kind": "PAYMENT", "event_id": "scope-regression",
                             "amount": "100.00", "payment_id": None}}
        self.assertEqual(self.client.post(path, json=payload).status_code, 401)
        self.assertEqual(self.post(path, payload, "owner-b").status_code, 403)
        self.assertEqual(self.post(path, {**payload, "hotel_id": b}).status_code, 404)
        self.assertEqual(self.post(path, {**payload, "agreement_id": "invalid"}).status_code, 422)
        self.assertEqual(self.post(path, {**payload, "event": {**payload["event"], "amount": "-1"}}).status_code, 422)
        self.assertEqual(self.get(query).json(), before)
        result = self.post(path, payload)
        self.assertEqual(result.status_code, 201, result.text)
        snapshot = result.json()
        self.assertEqual(snapshot["sequence"], before["sequence"] + 1)
        self.assertEqual(self.post(path, payload).json(), snapshot)
        self.assertEqual(self.get(query).json(), snapshot)
        self.assertFalse(snapshot["payments_enabled"])
        self.assertFalse(snapshot["subscription_activated"])
