"""Existing real HTTP/RLS assertions executed against the shipped FLEX module."""
import marina_flex_partner_portal_http_test as contract
from _flex_contract_support import require_disposable


class TestPartnerPortal(contract.ScopedCommercialParticipants):
    @classmethod
    def setUpClass(cls):
        require_disposable(owner_required=False)
        super().setUpClass()


class TestInvestmentProjection(contract.InvestmentProjectionTest):
    pass
