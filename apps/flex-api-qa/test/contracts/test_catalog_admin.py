"""Existing real HTTP/RLS assertions executed against the shipped FLEX module."""
import asyncio
import asyncpg
import os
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


    def test_20_subscription_lifecycle_and_contiguous_renewal(self):
        """Actual persisted API state, no real subscription or money mutation."""
        hotel = contract.HOTEL_B
        today = contract.datetime.now(contract.ZoneInfo("Asia/Bishkek")).date()
        day = contract.timedelta(days=1)
        plans_path = "/v1/platform/subscription-plans?hotel_id=" + hotel
        activation = "/v1/platform/synthetic-activations"
        lifecycle = "/v1/platform/qa-subscription-lifecycle"
        acceptance = "/v1/platform/documented-acceptances"
        notices = "/v1/platform/subscription-notices"

        def created(path, body):
            response = self.post(path, body)
            self.assertEqual(response.status_code, 201, response.text)
            return response.json()

        def new_contract(start, title, months=1, kind="BASE"):
            offer = created("/v1/platform/tariff-packages", {
                "hotel_id":hotel,"package_kind":kind,"title":title,
                "period_start":start.isoformat(),"skus":[],
                "commercial_policy_version":3,"term_months":months,
                "discount_pct":"0","trial_days":5,"include_implementation":False,
                "standard_term_discount":False})
            agreement = created("/v1/platform/agreement-drafts",
                                {"hotel_id":hotel,"offer_id":offer["id"]})
            key = {"hotel_id":hotel,"agreement_id":agreement["id"],
                   "terms_digest":agreement["terms_digest"]}
            created("/v1/platform/agreement-internal-approvals",
                    {**key,"acknowledged":True})
            return key, offer

        def plan(key):
            response = self.get(plans_path)
            self.assertEqual(response.status_code,200,response.text)
            return next(x for x in response.json() if x["agreement_id"]==key["agreement_id"])

        def accept(key, reference):
            evidence = {**key,"document_ref":reference,"signed_on":today.isoformat()}
            self.assertEqual(self.post(acceptance,{**evidence,"signed_on":(today+day).isoformat()}).status_code,422)
            saved=created(acceptance,evidence)
            self.assertFalse(saved["payments_enabled"])
            self.assertEqual(self.post(acceptance,evidence).json(),saved)
            self.assertEqual(self.post(acceptance,{**evidence,"document_ref":"different evidence"}).status_code,409)

        def event(key, revision, action, reason, end=None):
            return {"hotel_id":key["hotel_id"],"agreement_id":key["agreement_id"],
                    "expected_revision":revision,"action":action,"reason":reason,
                    "grace_end_exclusive":end.isoformat() if end else None}

        key, offer = new_contract(today-day, "Lifecycle current")
        self.assertEqual(plan(key)["term_state"],"NOT_ACTIVATED")
        self.assertEqual(self.post(activation,key).status_code,409)
        self.assertEqual(self.post(lifecycle,event(key,0,"CANCEL","Not activated")).status_code,404)
        accept(key,"CI-LIFECYCLE-001")
        self.assertEqual(self.post(activation,{**key,"hotel_id":contract.HOTEL_A}).status_code,409)
        self.assertEqual(self.post(activation,key,"owner-b").status_code,403)
        self.assertEqual(self.post(activation,{**key,"terms_digest":"0"*64}).status_code,409)
        active=created(activation,key)
        self.assertEqual(self.post(activation,key).json(),active)
        current=plan(key)
        self.assertEqual((current["term_state"],current["lifecycle_state"],current["lifecycle_revision"]),("CURRENT","NORMAL",0))
        self.assertGreater(current["term_days_remaining"],0)
        self.assertEqual(current["enforcement"],"OFF")
        self.assertFalse(current["subscription_activated"])
        self.assertFalse(current["payments_enabled"])
        self.assertEqual(current["sku_snapshot"],plan(key)["sku_snapshot"])

        # Negative actions do not consume revisions or write history.
        self.assertEqual(self.post(lifecycle,event(key,0,"RESUME","Already normal")).status_code,409)
        self.assertEqual(self.post(lifecycle,event(key,0,"GRACE","Missing deadline")).status_code,422)
        self.assertEqual(self.post(lifecycle,event(key,0,"GRACE","Past deadline",today)).status_code,422)
        self.assertEqual(self.post(lifecycle,event(key,0,"SUSPEND","Unexpected deadline",today+day)).status_code,422)
        self.assertEqual(self.post(lifecycle,event(key,0,"SUSPEND","Owner denied"),"owner-b").status_code,403)
        self.assertEqual(self.post(lifecycle,{**event(key,0,"SUSPEND","Cross hotel"),"hotel_id":contract.HOTEL_A}).status_code,404)
        self.assertEqual(plan(key)["lifecycle_revision"],0)

        grace=event(key,0,"GRACE","CI grace",today+7*day)
        saved=created(lifecycle,grace)
        self.assertEqual(self.post(lifecycle,grace).json(),saved)
        self.assertEqual(plan(key)["lifecycle_state"],"GRACE")
        self.assertEqual(plan(key)["lifecycle_revision"],1)
        messages=self.get(notices)
        self.assertEqual(messages.status_code,200,messages.text)
        self.assertEqual(messages.json()["delivery"],"IN_APP_ONLY")
        self.assertTrue(any(x["agreement_id"]==key["agreement_id"] and x["kind"]=="GRACE_END" and x["days_remaining"]==7 for x in messages.json()["notices"]))
        self.assertEqual(self.post(lifecycle,event(key,0,"CANCEL","Stale revision")).status_code,409)
        suspended=created(lifecycle,event(key,1,"SUSPEND","CI suspension"))
        self.assertEqual(suspended["revision"],2)
        self.assertEqual(plan(key)["lifecycle_state"],"SUSPENDED")
        self.assertEqual(self.post(lifecycle,event(key,2,"GRACE","Invalid transition",today+day)).status_code,409)
        created(lifecycle,event(key,2,"RESUME","CI recovery"))
        self.assertEqual(plan(key)["lifecycle_state"],"NORMAL")

        # Overlapping terms cannot activate, even when independently accepted.
        overlap,_=new_contract(today,"Lifecycle overlap")
        accept(overlap,"CI-LIFECYCLE-OVERLAP")
        self.assertEqual(self.post(activation,overlap).status_code,409)
        self.assertEqual(plan(overlap)["term_state"],"NOT_ACTIVATED")

        # Renewal starts exactly at the previous exclusive end and has its own
        # version, price and evidence; old module snapshot never changes.
        next_start=contract.date.fromisoformat(current["period_end_exclusive"])
        preview=plan(key)["renewal_preview"]
        self.assertEqual(preview["period_start"],next_start.isoformat())
        self.assertEqual(preview["state"],"PROPOSAL_ONLY")
        renewal,_=new_contract(next_start,"Lifecycle renewal",kind="BUSINESS")
        accept(renewal,"CI-LIFECYCLE-RENEWAL")
        created(activation,renewal)
        self.assertEqual(plan(renewal)["term_state"],"SCHEDULED")
        self.assertEqual(plan(renewal)["implementation_total"],"0.00")
        self.assertEqual(plan(key)["sku_snapshot"],current["sku_snapshot"])
        self.assertEqual(plan(key)["renewal_preview"]["state"],"TERM_ALREADY_RESERVED")
        self.assertFalse(any(x["agreement_id"]==key["agreement_id"] and x["kind"]=="TERM_END" for x in self.get(notices).json()["notices"]))

        cancelled=event(key,3,"CANCEL","CI cancellation")
        final=created(lifecycle,cancelled)
        self.assertEqual(self.post(lifecycle,cancelled).json(),final)
        history=plan(key)
        self.assertEqual(history["lifecycle_state"],"CANCELLED")
        self.assertEqual([x["action"] for x in history["lifecycle_history"]],["GRACE","SUSPEND","RESUME","CANCEL"])
        self.assertEqual([x["revision"] for x in history["lifecycle_history"]],[1,2,3,4])
        self.assertEqual(self.post(lifecycle,event(key,4,"RESUME","Cancelled terminal")).status_code,409)
        self.assertEqual(self.post(activation,overlap).status_code,409)
        self.assertEqual(plan(renewal)["lifecycle_state"],"NORMAL")
        self.assertEqual(plan(key)["lifecycle_revision"],4)
        self.assertFalse(history["payments_enabled"])
        self.assertFalse(history["subscription_activated"])

        async def verify():
            con=await contract.asyncpg.connect(contract.os.environ["FLEX_TEST_DB_OWNER_URL"])
            try:
                self.assertEqual(await con.fetchval("SELECT count(*) FROM flex_qa_subscription_activations WHERE hotel_id=$1",contract.uuid.UUID(hotel)),2)
                self.assertEqual(await con.fetchval("SELECT count(*) FROM flex_qa_subscription_lifecycle WHERE agreement_id=$1",contract.uuid.UUID(key["agreement_id"])),4)
                self.assertEqual(await con.fetchval("SELECT count(*) FROM flex_confirmed_payments"),0)
                self.assertEqual(await con.fetchval("SELECT count(*) FROM flex_subscriptions"),2)
            finally: await con.close()
        contract.asyncio.run(verify())

    def test_21_financial_center_gross_refunds_and_net(self):
        """Independent accounting totals for each hotel; never add the two bases."""
        from decimal import Decimal
        path="/v1/platform/commercial-center"
        self.assertEqual(self.get(path,who="owner-a").status_code,403)
        response=self.get(path)
        self.assertEqual(response.status_code,200,response.text)
        center=response.json()
        self.assertFalse(center["payments_enabled"])
        self.assertFalse(center["payouts_enabled"])
        for key in ("test_plan_totals","test_journal_totals"):
            values=center[key]
            self.assertEqual(Decimal(values["gross_simulated_receipts"])-Decimal(values["total_simulated_refunds"]),Decimal(values["net_simulated_cash"]))
            basis="test_plan" if key=="test_plan_totals" else "test_journal_totals"
            for field in ("gross_simulated_receipts","total_simulated_refunds","net_simulated_cash","outstanding","credit"):
                self.assertEqual(Decimal(values[field]),sum((Decimal(row[basis][field]) for row in center["rows"] if row[basis]),Decimal("0.00")))
        hotel=next(row for row in center["rows"] if row["id"]==contract.HOTEL_A)
        self.assertGreater(Decimal(hotel["test_journal_totals"]["gross_simulated_receipts"]),0)
        self.assertGreater(Decimal(hotel["test_journal_totals"]["total_simulated_refunds"]),0)


    def test_22_analytics_daily_reconciliation(self):
        from decimal import Decimal
        from datetime import date, timedelta
        path="/v1/platform/commercial-analytics"
        self.assertEqual(self.get(path,who="owner-a").status_code,403)
        for period in ("day","week","month"):
            response=self.get(path+"?period="+period)
            self.assertEqual(response.status_code,200,response.text)
            data=response.json()
            self.assertEqual(data["period"],period)
            self.assertEqual(data["mode"],"SYNTHETIC_QA_ONLY")
            first,last=map(date.fromisoformat,(data["period_start"],data["period_end"]))
            expected=[(first+timedelta(days=n)).isoformat() for n in range((last-first).days+1)]
            daily=data["daily_cash"]
            self.assertEqual([r["day"] for r in daily],expected)
            for key in ("receipts","refunds","net"):
                self.assertEqual(sum((Decimal(r[key]) for r in daily),Decimal("0.00")),Decimal(data["cash"][key]))
            self.assertEqual(sum(r["event_count"] for r in daily),data["cash"]["event_count"])
            for row in daily:
                self.assertEqual(Decimal(row["receipts"])-Decimal(row["refunds"]),Decimal(row["net"]))
            self.assertEqual(data["hotel_counts"]["total"],sum(data["hotel_counts"][k] for k in ("active","pending","archived")))
            self.assertIsNone(data["actual_profit"])
            self.assertIsNone(data["actual_revenue"])
            self.assertFalse(data["payments_enabled"])
            self.assertFalse(data["payouts_enabled"])


    def test_23_super_admin_access_roster_is_mfa_only_read_only_and_rls_scoped(self):
        path="/v1/platform/access-roster"
        self.assertEqual(self.client.get(path).status_code,401)
        self.assertEqual(self.get(path,who="owner-a").status_code,403)
        self.assertEqual(self.get(path,mfa=False).status_code,403)
        response=self.get(path)
        self.assertEqual(response.status_code,200,response.text)
        data=response.json()
        self.assertEqual(set(data),{"mode","members","available_hotels","payments_enabled","payouts_enabled"})
        self.assertEqual(data["mode"],"QA_READ_ONLY")
        self.assertFalse(data["payments_enabled"])
        self.assertFalse(data["payouts_enabled"])
        available_ids=[x["hotel_id"] for x in data["available_hotels"]]
        self.assertTrue({contract.HOTEL_A,contract.HOTEL_B}.issubset(set(available_ids)))
        self.assertEqual(len(available_ids),len(set(available_ids)))
        by_subject={row["subject_id"]:row for row in data["members"]}
        self.assertIn("administrator",by_subject)
        self.assertEqual(by_subject["owner-a"]["hotels"],[{"hotel_id":contract.HOTEL_A,"hotel_name":"Hotel A"}])
        self.assertEqual(by_subject["owner-b"]["hotels"],[{"hotel_id":contract.HOTEL_B,"hotel_name":"Hotel B"}])
        for row in data["members"]:
            self.assertEqual(set(row),{"subject_id","role","active","created_at","updated_at","hotels"})
            self.assertIsInstance(row["active"],bool)
            self.assertIsInstance(row["hotels"],list)
            self.assertNotIn("email",row)

        async def verify_database_boundary():
            con=await asyncpg.connect(os.environ["FLEX_DATABASE_URL"])
            try:
                async with con.transaction(readonly=True):
                    await con.execute("SET LOCAL ROLE flex_super_admin_identity_reader")
                    hidden=await con.fetchval("SELECT count(*) FROM flex_platform_memberships")
                    self.assertEqual(hidden,0)
                    await con.execute("SELECT set_config('flex.super_admin_mfa_verified','true',true)")
                    visible=await con.fetchval("SELECT count(*) FROM flex_platform_memberships")
                    self.assertGreaterEqual(visible,4)
                    for table in ("flex_platform_memberships","flex_platform_hotel_grants","flex_hotels"):
                        self.assertFalse(await con.fetchval("SELECT has_table_privilege(current_user,$1,'INSERT')",table))
                        self.assertFalse(await con.fetchval("SELECT has_table_privilege(current_user,$1,'UPDATE')",table))
                        self.assertFalse(await con.fetchval("SELECT has_table_privilege(current_user,$1,'DELETE')",table))
            finally:
                await con.close()
        asyncio.run(verify_database_boundary())


    def test_24_super_admin_can_replace_only_existing_active_owner_hotel_grants(self):
        path="/v1/platform/access-roster/owner-a/hotel-grants"
        self.assertEqual(self.client.put(path,json={"hotel_ids":[contract.HOTEL_A]}).status_code,401)
        self.assertEqual(self.client.put(path,json={"hotel_ids":[contract.HOTEL_A]},headers=self.auth(mfa=False)).status_code,403)
        self.assertEqual(self.client.put(path,json={"hotel_ids":[contract.HOTEL_A]},headers=self.auth("owner-a")).status_code,403)
        self.assertEqual(self.post("/v1/platform/access-roster/owner-a/hotel-grants",
            {"hotel_ids":[contract.HOTEL_A]},who="owner-a").status_code,405)
        self.assertEqual(self.client.put(path,json={"hotel_ids":[contract.HOTEL_A,contract.HOTEL_A]},headers=self.auth()).status_code,422)
        # The authenticated administrator cannot target its own membership;
        # a different unknown identity is reported as not found.
        self.assertEqual(self.client.put("/v1/platform/access-roster/administrator/hotel-grants",
            json={"hotel_ids":[contract.HOTEL_A]},headers=self.auth()).status_code,409)
        self.assertEqual(self.client.put("/v1/platform/access-roster/missing-subject/hotel-grants",
            json={"hotel_ids":[contract.HOTEL_A]},headers=self.auth()).status_code,404)
        unchanged=next(row for row in self.get("/v1/platform/access-roster").json()["members"] if row["subject_id"]=="owner-a")
        self.assertEqual(unchanged["hotels"],[{"hotel_id":contract.HOTEL_A,"hotel_name":"Hotel A"}])

        payload={"hotel_ids":[contract.HOTEL_A,contract.HOTEL_B]}
        added=self.client.put(path,json=payload,headers=self.auth())
        self.assertEqual(added.status_code,200,added.text)
        self.assertEqual(added.json(),{"mode":"QA_ACCESS_UPDATED","subject_id":"owner-a",
            "hotels":[{"hotel_id":contract.HOTEL_A,"hotel_name":"Hotel A"},
                      {"hotel_id":contract.HOTEL_B,"hotel_name":"Hotel B"}],
            "payments_enabled":False,"payouts_enabled":False})
        self.assertEqual(self.client.put(path,json=payload,headers=self.auth()).json(),added.json())
        async def audit_count():
            con=await asyncpg.connect(os.environ["FLEX_TEST_DB_OWNER_URL"])
            try:
                return await con.fetchval("SELECT count(*) FROM flex_audit_events WHERE platform_subject_id='administrator' AND action='HOTEL_OWNER_GRANTS_REPLACED' AND resource_id='owner-a'")
            finally: await con.close()
        self.assertEqual(asyncio.run(audit_count()),1)

        restored=self.client.put(path,json={"hotel_ids":[contract.HOTEL_A]},headers=self.auth())
        self.assertEqual(restored.status_code,200,restored.text)
        roster=self.get("/v1/platform/access-roster").json()
        owner=next(row for row in roster["members"] if row["subject_id"]=="owner-a")
        self.assertEqual(owner["hotels"],[{"hotel_id":contract.HOTEL_A,"hotel_name":"Hotel A"}])
        self.assertEqual(asyncio.run(audit_count()),2)

        async def verify_database_boundary():
            con=await asyncpg.connect(os.environ["FLEX_DATABASE_URL"])
            try:
                async with con.transaction(readonly=True):
                    await con.execute("SET LOCAL ROLE flex_super_admin_access_writer")
                    self.assertEqual(await con.fetchval("SELECT count(*) FROM flex_platform_memberships"),0)
                    self.assertFalse(await con.fetchval("SELECT has_table_privilege(current_user,'flex_platform_memberships','UPDATE')"))
                    self.assertFalse(await con.fetchval("SELECT has_table_privilege(current_user,'flex_platform_hotel_grants','UPDATE')"))
                    self.assertFalse(await con.fetchval("SELECT has_table_privilege(current_user,'flex_audit_events','UPDATE')"))
                    self.assertFalse(await con.fetchval("SELECT has_table_privilege(current_user,'flex_audit_events','DELETE')"))
            finally: await con.close()
        asyncio.run(verify_database_boundary())
