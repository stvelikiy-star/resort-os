"""Existing real HTTP/RLS assertions executed against the shipped FLEX module."""
import marina_flex_partner_portal_http_test as contract
from _flex_contract_support import require_disposable


class TestPartnerPortal(contract.ScopedCommercialParticipants):
    @classmethod
    def setUpClass(cls):
        require_disposable(owner_required=False)
        super().setUpClass()


    def test_read_replay_and_unauthorized_summary(self):
        self.assertEqual(self.client.get("/v1/platform/partner-earnings-summary").status_code, 401)
        path = "/v1/partner/me/earnings?period=month"
        first = self.get(path, "sales-1")
        self.assertEqual(first.status_code, 200, first.text)
        self.assertEqual(self.get(path, "sales-1").json(), first.json())
        self.assertEqual(self.get("/v1/platform/partner-earnings-summary?period=invalid",
                                  "administrator", mfa=True).status_code, 422)


class TestInvestmentProjection(contract.InvestmentProjectionTest):
    pass
