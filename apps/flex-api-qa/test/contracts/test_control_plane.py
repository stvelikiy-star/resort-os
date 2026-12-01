"""Existing real HTTP/RLS assertions executed against the shipped FLEX module."""
import marina_flex_control_plane_http_test as contract
from _flex_contract_support import require_disposable


class TestControlPlane(contract.RealHTTPIsolation):
    @classmethod
    def setUpClass(cls):
        require_disposable(owner_required=False)
        super().setUpClass()
