"""Existing real HTTP/RLS assertions executed against the shipped FLEX module."""
import marina_flex_catalog_admin_http_test as contract
from _flex_contract_support import require_disposable


class TestCatalogAdmin(contract.ActualDatabaseAdminHTTP):
    @classmethod
    def setUpClass(cls):
        require_disposable(owner_required=True)
        super().setUpClass()
