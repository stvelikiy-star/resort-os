-- FLEX QA: MFA-gated management of existing HOTEL_OWNER hotel grants only.
-- No account creation, role changes, owner activation, money, or PMS access.
BEGIN;

CREATE ROLE flex_super_admin_access_writer NOLOGIN;
DO $runtime_grant$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='flex_qa_read_runtime') THEN
    EXECUTE 'GRANT flex_super_admin_access_writer TO flex_qa_read_runtime WITH INHERIT FALSE, SET TRUE';
  END IF;
END
$runtime_grant$;
GRANT USAGE ON SCHEMA public TO flex_super_admin_access_writer;
GRANT SELECT(subject_id,role,active) ON flex_platform_memberships
  TO flex_super_admin_access_writer;
GRANT SELECT(subject_id,hotel_id), INSERT(subject_id,hotel_id,granted_by),
  DELETE ON flex_platform_hotel_grants TO flex_super_admin_access_writer;
GRANT SELECT(id,display_name) ON flex_hotels TO flex_super_admin_access_writer;
GRANT INSERT ON flex_audit_events TO flex_super_admin_access_writer;

CREATE POLICY flex_super_admin_access_memberships
  ON flex_platform_memberships FOR SELECT TO flex_super_admin_access_writer
  USING (current_setting('flex.super_admin_mfa_verified',true)='true');
CREATE POLICY flex_super_admin_access_grants_read
  ON flex_platform_hotel_grants FOR SELECT TO flex_super_admin_access_writer
  USING (current_setting('flex.super_admin_mfa_verified',true)='true');
CREATE POLICY flex_super_admin_access_grants_insert
  ON flex_platform_hotel_grants FOR INSERT TO flex_super_admin_access_writer
  WITH CHECK (
    current_setting('flex.super_admin_mfa_verified',true)='true'
    AND granted_by=NULLIF(current_setting('flex.actor_subject_id',true),'')
    AND EXISTS (
      SELECT 1 FROM flex_platform_memberships m
      WHERE m.subject_id=flex_platform_hotel_grants.subject_id
        AND m.role='HOTEL_OWNER' AND m.active
    )
  );
CREATE POLICY flex_super_admin_access_grants_delete
  ON flex_platform_hotel_grants FOR DELETE TO flex_super_admin_access_writer
  USING (
    current_setting('flex.super_admin_mfa_verified',true)='true'
    AND EXISTS (
      SELECT 1 FROM flex_platform_memberships m
      WHERE m.subject_id=flex_platform_hotel_grants.subject_id
        AND m.role='HOTEL_OWNER' AND m.active
    )
  );
CREATE POLICY flex_super_admin_access_hotels
  ON flex_hotels FOR SELECT TO flex_super_admin_access_writer
  USING (current_setting('flex.super_admin_mfa_verified',true)='true');
CREATE POLICY flex_super_admin_access_audit
  ON flex_audit_events FOR INSERT TO flex_super_admin_access_writer
  WITH CHECK (
    current_setting('flex.super_admin_mfa_verified',true)='true'
    AND platform_subject_id=NULLIF(current_setting('flex.actor_subject_id',true),'')
    AND action='HOTEL_OWNER_GRANTS_REPLACED'
    AND resource_type='platform_membership'
  );

COMMIT;
