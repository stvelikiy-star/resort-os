-- Package meal delivery review: evidence only, never money movement or a posting.
-- Preserve all prior migrations and existing documents.
CREATE TABLE owner_package_meal_delivery_events (
 id uuid PRIMARY KEY,
 "propertyId" uuid NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
 "entitlementId" uuid NOT NULL REFERENCES dining_entitlements(id) ON DELETE RESTRICT,
 "correctionId" uuid NOT NULL,
 "documentId" uuid NOT NULL,
 action text NOT NULL,
 "reversesId" uuid,
 "reviewedById" uuid NOT NULL REFERENCES staff_users(id) ON DELETE RESTRICT,
 "servedAdults" integer NOT NULL,
 "servedChildren" integer NOT NULL,
 "entitledAdults" integer NOT NULL,
 "entitledChildren" integer NOT NULL,
 "serviceDate" date NOT NULL,
 "mealType" text NOT NULL,
 "amountKgs" numeric(20,4) NOT NULL,
 reason text NOT NULL,
 "createdAt" timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT owner_package_delivery_action_check CHECK (
   (action='RECORD' AND "reversesId" IS NULL) OR
   (action='REVERSE' AND "reversesId" IS NOT NULL)),
 CONSTRAINT owner_package_delivery_portion_check CHECK (
   "servedAdults">=0 AND "servedChildren">=0
   AND "servedAdults"<="entitledAdults" AND "servedChildren"<="entitledChildren"
   AND "servedAdults"+"servedChildren">0),
 CONSTRAINT owner_package_delivery_amount_check CHECK ("amountKgs">0),
 CONSTRAINT owner_package_delivery_reason_check CHECK (char_length(btrim(reason)) BETWEEN 8 AND 500),
 CONSTRAINT owner_package_delivery_property_id_unique UNIQUE ("propertyId",id),
 FOREIGN KEY ("propertyId","correctionId")
   REFERENCES owner_revenue_correction_events("propertyId",id) ON DELETE RESTRICT,
 FOREIGN KEY ("propertyId","documentId")
   REFERENCES owner_revenue_evidence_documents("propertyId",id) ON DELETE RESTRICT,
 FOREIGN KEY ("propertyId","reversesId")
   REFERENCES owner_package_meal_delivery_events("propertyId",id) ON DELETE RESTRICT
);
CREATE UNIQUE INDEX owner_package_delivery_reverse_once
 ON owner_package_meal_delivery_events ("reversesId") WHERE action='REVERSE';
CREATE INDEX owner_package_delivery_entitlement_idx
 ON owner_package_meal_delivery_events ("propertyId","entitlementId");
CREATE INDEX owner_package_delivery_correction_idx
 ON owner_package_meal_delivery_events ("propertyId","correctionId");

CREATE FUNCTION owner_package_delivery_validate() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
 ent record;
 corr record;
 doc record;
 src record;
 actor record;
 original record;
BEGIN
 -- Serialize changes by correction and entitlement, including exact reversal.
 PERFORM pg_advisory_xact_lock(hashtextextended('package-delivery-correction:'||NEW."correctionId"::text,0));
 PERFORM pg_advisory_xact_lock(hashtextextended('package-delivery-entitlement:'||NEW."entitlementId"::text,0));
 SELECT "propertyId",role::text AS role,"isActive" AS active INTO actor
 FROM staff_users WHERE id=NEW."reviewedById";
 IF actor."propertyId" IS DISTINCT FROM NEW."propertyId"
 OR actor.role IS DISTINCT FROM 'OWNER' OR actor.active IS DISTINCT FROM true THEN
   RAISE EXCEPTION 'PACKAGE_DELIVERY_OWNER_REQUIRED' USING ERRCODE='23514';
 END IF;
 IF NEW.action='REVERSE' THEN
   SELECT * INTO original FROM owner_package_meal_delivery_events
    WHERE "propertyId"=NEW."propertyId" AND id=NEW."reversesId" AND action='RECORD';
   IF original.id IS NULL OR
     ROW(NEW."entitlementId",NEW."correctionId",NEW."documentId",
         NEW."servedAdults",NEW."servedChildren",NEW."entitledAdults",NEW."entitledChildren",
         NEW."serviceDate",NEW."mealType",NEW."amountKgs")
     IS DISTINCT FROM
     ROW(original."entitlementId",original."correctionId",original."documentId",
         original."servedAdults",original."servedChildren",original."entitledAdults",original."entitledChildren",
         original."serviceDate",original."mealType",original."amountKgs") THEN
      RAISE EXCEPTION 'PACKAGE_DELIVERY_REVERSAL_MISMATCH' USING ERRCODE='23514';
   END IF;
   RETURN NEW;
 END IF;
 SELECT * INTO ent FROM dining_entitlements
  WHERE id=NEW."entitlementId" AND "propertyId"=NEW."propertyId" FOR SHARE;
 SELECT * INTO corr FROM owner_revenue_correction_events
  WHERE id=NEW."correctionId" AND "propertyId"=NEW."propertyId" AND action='RECORD'
    AND kind='PACKAGE_SPLIT' AND component='DINING';
 SELECT * INTO src FROM owner_revenue_source_events
  WHERE id=corr."approvalId" AND "propertyId"=NEW."propertyId"
    AND action='APPROVE_SOURCE' AND "sourceType"='ROOM_NIGHT';
 SELECT * INTO doc FROM owner_revenue_evidence_documents
  WHERE id=NEW."documentId" AND "propertyId"=NEW."propertyId";
 IF ent.id IS NULL OR corr.id IS NULL OR src.id IS NULL OR doc.id IS NULL
    OR ent.status<>'ACTIVE' OR ent."reservationId"<>src."sourceId"
    OR NOT EXISTS (SELECT 1 FROM reservations r JOIN stays s
      ON s."propertyId"=r."propertyId" AND s."reservationId"=r.id
      WHERE r.id=ent."reservationId" AND r."propertyId"=NEW."propertyId"
        AND s.id=ent."stayId" AND r.status='CHECKED_OUT' AND s.status='CHECKED_OUT'
        AND ent."serviceDate" BETWEEN r."checkIn" AND r."checkOut")
    OR corr."evidenceDocumentId" IS DISTINCT FROM doc.id
    OR corr."documentReference" IS DISTINCT FROM doc."documentReference"
    OR corr."documentDate" IS DISTINCT FROM doc."documentDate"
    OR corr."documentSha256" IS DISTINCT FROM doc.sha256
    OR encode(digest(doc.content,'sha256'),'hex') IS DISTINCT FROM doc.sha256
    OR doc."uploadedById"=NEW."reviewedById" OR corr."createdById"=NEW."reviewedById"
    OR src."createdById"=NEW."reviewedById"
    OR owner_finance_property_day(NEW."propertyId") IS NULL
    OR ent."serviceDate">owner_finance_property_day(NEW."propertyId")
    OR doc."documentDate"<ent."serviceDate"
    OR doc."documentDate">owner_finance_property_day(NEW."propertyId")
    OR EXISTS(SELECT 1 FROM owner_revenue_correction_events r
       WHERE r."propertyId"=NEW."propertyId" AND r."reversesId"=corr.id)
    OR EXISTS(SELECT 1 FROM owner_revenue_source_events r
       WHERE r."propertyId"=NEW."propertyId" AND r."reversesId"=src.id)
    OR ROW(NEW."entitledAdults",NEW."entitledChildren",NEW."serviceDate",NEW."mealType",NEW."amountKgs")
       IS DISTINCT FROM ROW(ent."adultPortions",ent."childPortions",ent."serviceDate",ent."mealType",corr."amountKgs")
 THEN
   RAISE EXCEPTION 'PACKAGE_DELIVERY_EVIDENCE_INVALID' USING ERRCODE='23514';
 END IF;
 IF EXISTS(SELECT 1 FROM owner_package_meal_delivery_events e
   WHERE e."propertyId"=NEW."propertyId" AND e.action='RECORD'
     AND (e."entitlementId"=NEW."entitlementId" OR e."correctionId"=NEW."correctionId")
     AND NOT EXISTS(SELECT 1 FROM owner_package_meal_delivery_events r
       WHERE r."propertyId"=e."propertyId" AND r."reversesId"=e.id)) THEN
   RAISE EXCEPTION 'PACKAGE_DELIVERY_ALREADY_REVIEWED' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER owner_package_delivery_insert_guard
 BEFORE INSERT ON owner_package_meal_delivery_events
 FOR EACH ROW EXECUTE FUNCTION owner_package_delivery_validate();
CREATE TRIGGER owner_package_delivery_append_only
 BEFORE UPDATE OR DELETE ON owner_package_meal_delivery_events
 FOR EACH ROW EXECUTE FUNCTION reject_owner_revenue_evidence_mutation();

-- Historical records remain visible, but a changed/cancelled entitlement or
-- reversed underlying document/source cannot count as current proof.
CREATE VIEW owner_package_meal_delivery_current AS
 SELECT e.*
 FROM owner_package_meal_delivery_events e
 JOIN dining_entitlements d ON d.id=e."entitlementId" AND d."propertyId"=e."propertyId"
 JOIN owner_revenue_correction_events c ON c.id=e."correctionId" AND c."propertyId"=e."propertyId"
 JOIN owner_revenue_source_events s ON s.id=c."approvalId" AND s."propertyId"=e."propertyId"
 WHERE e.action='RECORD' AND d.status='ACTIVE'
   AND d."reservationId"=s."sourceId"
   AND ROW(d."adultPortions",d."childPortions",d."serviceDate",d."mealType")
       =ROW(e."entitledAdults",e."entitledChildren",e."serviceDate",e."mealType")
   AND NOT EXISTS(SELECT 1 FROM owner_package_meal_delivery_events r
      WHERE r."propertyId"=e."propertyId" AND r."reversesId"=e.id)
   AND NOT EXISTS(SELECT 1 FROM owner_revenue_correction_events r
      WHERE r."propertyId"=e."propertyId" AND r."reversesId"=c.id)
   AND NOT EXISTS(SELECT 1 FROM owner_revenue_source_events r
      WHERE r."propertyId"=e."propertyId" AND r."reversesId"=s.id);
