"""Foundation is a pure policy module, not an HTTP router."""
import marina_flex_foundation_contract_test as contract


class TestAccessRules(contract.AccessRules):
    pass


class TestMoneyRules(contract.MoneyRules):
    pass


class TestPlatformRoleIsolation(contract.PlatformRoleIsolation):
    pass
