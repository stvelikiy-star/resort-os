-- FLEX QA only: expose minimum membership/grant columns to a dedicated reader.
-- The API must require a verified SUPER_ADMIN MFA claim before setting the
-- transaction-local marker and switching to this NOLOGIN role.
BEGIN;

CREATE ROLE flex_super_admin_identity_reader NOLOGIN;
GRANT USAGE ON SCHEMA public TO flex_super_admin_identity_reader;
GRANT SELECT(subject_id,role,active,created_at,updated_at)
  ON flex_platform_memberships TO flex_super_admin_identity_reader;
GRANT SELECT(subject_id,hotel_id)
  ON flex_platform_hotel_grants TO flex_super_admin_identity_reader;
GRANT SELECT(id,display_name)
  ON flex_hotels TO flex_super_admin_identity_reader;

CREATE POLICY flex_super_admin_roster_memberships
  ON flex_platform_memberships FOR SELECT TO flex_super_admin_identity_reader
  USING (current_setting('flex.super_admin_mfa_verified',true)='true');
CREATE POLICY flex_super_admin_roster_grants
  ON flex_platform_hotel_grants FOR SELECT TO flex_super_admin_identity_reader
  USING (current_setting('flex.super_admin_mfa_verified',true)='true');
CREATE POLICY flex_super_admin_roster_hotels
  ON flex_hotels FOR SELECT TO flex_super_admin_identity_reader
  USING (current_setting('flex.super_admin_mfa_verified',true)='true');

COMMIT;
