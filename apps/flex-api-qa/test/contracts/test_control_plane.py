"""Existing real HTTP/RLS assertions executed against the shipped FLEX module."""
import marina_flex_control_plane_http_test as contract
from _flex_contract_support import require_disposable


class TestControlPlane(contract.RealHTTPIsolation):
    @classmethod
    def setUpClass(cls):
        require_disposable(owner_required=False)
        super().setUpClass()


    def test_invalid_hotel_uuid_returns_422_and_reads_are_repeatable(self):
        for resource in ("subscription", "invoices"):
            with self.subTest(resource=resource):
                invalid = self.get(f"/v1/hotels/not-a-uuid/{resource}", "administrator", mfa=True)
                self.assertEqual(invalid.status_code, 422, invalid.text)
                path = f"/v1/hotels/{contract.HOTEL_A}/{resource}"
                first = self.get(path, "owner-a")
                self.assertEqual(first.status_code, 200, first.text)
                self.assertEqual(self.get(path, "owner-a").json(), first.json())
                self.assertEqual(self.get(path, "owner-b").status_code, 404)

    def test_hotel_registry_offset_is_admin_only(self):
        path = "/v1/hotels"
        first = self.get(path, "administrator", mfa=True)
        self.assertEqual(first.status_code, 200, first.text)
        page = self.get(path+"?offset=1", "administrator", mfa=True)
        self.assertEqual(page.status_code, 200, page.text)
        self.assertEqual(page.json(), first.json()[1:])
        self.assertEqual(self.get(path+"?offset=100", "administrator", mfa=True).json(), [])
        for offset in ("-1", "1000001", "invalid"):
            self.assertEqual(self.get(path+"?offset="+offset, "administrator", mfa=True).status_code, 422)
        self.assertEqual(self.get(path+"?offset=1", "owner-a").status_code, 403)
