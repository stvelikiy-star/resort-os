-- Read-only commercial link status; no trust enrollment, key access, PMS exchange or rights activation.
BEGIN;
GRANT SELECT(hotel_id,deployment_id,verified_at) ON flex_hotel_links TO flex_platform_admin_reader;
GRANT SELECT(deployment_id,state) ON flex_trusted_deployments TO flex_platform_admin_reader;
CREATE POLICY flex_admin_scoped_link_status ON flex_hotel_links
 FOR SELECT TO flex_platform_admin_reader
 USING(hotel_id=NULLIF(current_setting('flex.authorized_hotel_id',true),'')::uuid);
CREATE POLICY flex_admin_scoped_deployment_status ON flex_trusted_deployments
 FOR SELECT TO flex_platform_admin_reader
 USING(EXISTS(SELECT 1 FROM flex_hotel_links l WHERE l.deployment_id=flex_trusted_deployments.deployment_id));
COMMIT;
