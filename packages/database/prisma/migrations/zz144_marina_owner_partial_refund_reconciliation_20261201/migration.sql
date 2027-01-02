-- Bind each independently reviewed external partial refund to exactly one
-- revenue correction and certificate. Cash is not a second revenue deduction.
-- Preserve the existing full-refund table, functions and immutable receipt.
CREATE TABLE owner_revenue_partial_refund_bindings (
 "propertyId" uuid NOT NULL,
 "correctionEventId" uuid NOT NULL,
 "partialRefundEventId" uuid NOT NULL UNIQUE REFERENCES owner_partial_refund_events(id) ON DELETE RESTRICT,
 "certificateId" uuid NOT NULL REFERENCES owner_revenue_accounting_certifications(id) ON DELETE RESTRICT,
 "createdAt" timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY ("propertyId","correctionEventId"),
 FOREIGN KEY ("propertyId","correctionEventId")
   REFERENCES owner_revenue_correction_events("propertyId",id) ON DELETE RESTRICT
);
CREATE TRIGGER owner_revenue_partial_refund_bindings_immutable
 BEFORE UPDATE OR DELETE ON owner_revenue_partial_refund_bindings
 FOR EACH ROW EXECUTE FUNCTION reject_owner_revenue_correction_mutation();

CREATE FUNCTION owner_revenue_partial_refund_event_id(pid uuid,cid uuid,reviewer uuid)
RETURNS uuid LANGUAGE sql STABLE AS $$
 WITH eligible AS (
 SELECT DISTINCT x.id
 FROM owner_revenue_correction_events c
 JOIN owner_revenue_source_events e ON e."propertyId"=c."propertyId" AND e.id=c."approvalId"
 JOIN properties p ON p.id=c."propertyId"
 JOIN owner_revenue_evidence_documents d ON d."propertyId"=c."propertyId" AND d.id=c."evidenceDocumentId"
 LEFT JOIN kitchen_orders o ON e."sourceType"='DINING_ORDER' AND o."propertyId"=e."propertyId" AND o.id=e."sourceId"
 LEFT JOIN guest_folio_charges f ON f."propertyId"=e."propertyId"
   AND f.id=o."folioChargeId" AND f."sourceType"='KITCHEN_ORDER' AND f."sourceId"=o.id
 LEFT JOIN operational_tasks t ON e."sourceType"='OTHER_SERVICE'
   AND t."propertyId"=e."propertyId" AND t.id=e."sourceId"
 JOIN reservations r ON r."propertyId"=e."propertyId"
   AND r.id=CASE e."sourceType" WHEN 'ROOM_NIGHT' THEN e."sourceId"
       WHEN 'DINING_ORDER' THEN f."reservationId" WHEN 'OTHER_SERVICE' THEN t."reservationId" END
 JOIN owner_partial_refund_events x ON x."propertyId"=r."propertyId" AND x."reservationId"=r.id
 JOIN payments pay ON pay.id=x."paymentId" AND pay."reservationId"=r.id
 WHERE c."propertyId"=pid AND c.id=cid AND c.kind='REFUND' AND c.action='RECORD'
   AND e.action='APPROVE_SOURCE'
   AND NOT EXISTS(SELECT 1 FROM owner_revenue_source_events z
     WHERE z."propertyId"=pid AND z."reversesId"=e.id)
   AND NOT EXISTS(SELECT 1 FROM owner_revenue_correction_events z
     WHERE z."propertyId"=pid AND z."reversesId"=c.id AND z.action='REVERSE')
   AND c."createdById"<>reviewer AND d."uploadedById"<>reviewer AND x."recordedById"<>reviewer
   AND c."amountKgs"=x."amountKgs"
   AND c."evidenceReference"=x."evidenceReference"
   AND x."evidenceDocumentId"=d.id
   AND c."documentReference"=d."documentReference" AND d."documentReference"=x."evidenceReference"
   AND c."documentDate"=d."documentDate"
   AND d."documentDate"=(x."refundedAt" AT TIME ZONE p.timezone)::date
   AND c."documentSha256"=d.sha256 AND encode(digest(d.content,'sha256'),'hex')=d.sha256
   AND pay.status='RECEIVED' AND pay.provider='MANAGER_MANUAL' AND pay."paidAt" IS NOT NULL
   AND x."refundedAt">=(pay."paidAt" AT TIME ZONE 'UTC') AND x."refundedAt"<=now()
   AND NOT EXISTS(SELECT 1 FROM owner_revenue_refund_bindings b WHERE b."paymentId"=pay.id)
   AND NOT EXISTS(SELECT 1 FROM owner_revenue_partial_refund_bindings b
     WHERE b."partialRefundEventId"=x.id AND (b."propertyId"<>pid OR b."correctionEventId"<>cid))
 )
 SELECT CASE WHEN count(*)=1 THEN (array_agg(id))[1] ELSE NULL END FROM eligible
$$;

CREATE OR REPLACE FUNCTION owner_revenue_corrections_match_snapshot(
 pid uuid,sid uuid,did uuid,reviewer uuid,tax numeric,reduction numeric,ids uuid[])
RETURNS boolean LANGUAGE sql STABLE AS $$
 WITH active AS (
   SELECT c.*,e."sourceType" AS service_type,e."serviceDate" AS service_day,
          d.id AS doc_id,d."uploadedById" AS uploader,d."documentReference" AS doc_ref,
          d."documentDate" AS doc_day,d.sha256 AS doc_sha,
          encode(digest(d.content,'sha256'),'hex') AS actual_sha
   FROM owner_revenue_correction_events c
   JOIN owner_revenue_source_events e ON e."propertyId"=pid AND e.id=sid
   LEFT JOIN owner_revenue_evidence_documents d
     ON d."propertyId"=pid AND d.id=c."evidenceDocumentId"
   WHERE c."propertyId"=pid AND c."approvalId"=sid AND c.action='RECORD'
     AND NOT EXISTS(SELECT 1 FROM owner_revenue_correction_events r
       WHERE r."propertyId"=pid AND r."reversesId"=c.id AND r.action='REVERSE')
 )
 SELECT CASE WHEN owner_package_source_requires_split(pid,sid) THEN
   COALESCE(reduction=0 AND tax=(owner_package_split_values(pid,sid,did,reviewer,ids))[3],false)
 ELSE COALESCE(
   ids=owner_active_revenue_correction_ids(pid,sid)
   AND reduction=COALESCE((SELECT sum("amountKgs") FROM active
                            WHERE kind IN ('DISCOUNT','CANCELLATION')),0)
   AND (NOT EXISTS(SELECT 1 FROM active WHERE kind='TAX_COMPONENT')
        OR tax=(SELECT sum("amountKgs") FROM active WHERE kind='TAX_COMPONENT'))
   AND NOT EXISTS(SELECT 1 FROM active c WHERE
       c.kind NOT IN ('DISCOUNT','CANCELLATION','TAX_COMPONENT','REFUND')
       OR (c.kind='REFUND' AND
          (owner_revenue_refund_payment_id(pid,c.id,reviewer) IS NULL)
          = (owner_revenue_partial_refund_event_id(pid,c.id,reviewer) IS NULL))
       OR c.doc_id IS NULL OR c.uploader=reviewer OR c."createdById"=reviewer
       OR c."documentReference" IS DISTINCT FROM c.doc_ref
       OR c."documentDate" IS DISTINCT FROM c.doc_day
       OR (owner_finance_property_day(pid) IS NULL OR c."documentDate">owner_finance_property_day(pid))
       OR c."documentSha256" IS DISTINCT FROM c.doc_sha
       OR c.actual_sha IS DISTINCT FROM c.doc_sha
       OR (c.kind='TAX_COMPONENT' AND (c.doc_id<>did OR c.component IS DISTINCT FROM
            CASE c.service_type WHEN 'ROOM_NIGHT' THEN 'LODGING'
              WHEN 'DINING_ORDER' THEN 'DINING' WHEN 'OTHER_SERVICE' THEN 'OTHER' END))
       OR (c.kind IN ('DISCOUNT','CANCELLATION') AND
          (c."documentDate"<c.service_day OR c.component NOT IN ('UNALLOCATED',
            CASE c.service_type WHEN 'ROOM_NIGHT' THEN 'LODGING'
              WHEN 'DINING_ORDER' THEN 'DINING' WHEN 'OTHER_SERVICE' THEN 'OTHER' END)))
   ),false) END
$$;

CREATE FUNCTION owner_validate_partial_refund_binding() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE cert owner_revenue_accounting_certifications%ROWTYPE;
BEGIN
 SELECT * INTO cert FROM owner_revenue_accounting_certifications
 WHERE id=NEW."certificateId" AND "propertyId"=NEW."propertyId";
 IF NOT FOUND OR NOT COALESCE(NEW."correctionEventId"=ANY(cert."correctionEventIds"),false)
 OR NOT EXISTS(SELECT 1 FROM owner_revenue_correction_events c
    WHERE c."propertyId"=NEW."propertyId" AND c.id=NEW."correctionEventId"
      AND c."approvalId"=cert."sourceEventId")
 OR owner_revenue_partial_refund_event_id(NEW."propertyId",NEW."correctionEventId",cert."reviewedById")
     IS DISTINCT FROM NEW."partialRefundEventId"
 THEN RAISE EXCEPTION 'OWNER_PARTIAL_REFUND_BINDING_INVALID' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER owner_validate_partial_refund_binding
 BEFORE INSERT ON owner_revenue_partial_refund_bindings
 FOR EACH ROW EXECUTE FUNCTION owner_validate_partial_refund_binding();

CREATE OR REPLACE FUNCTION owner_bind_certified_refund_payments() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE c record; payment_id uuid; event_id uuid;
BEGIN
 FOR c IN SELECT id FROM owner_revenue_correction_events
   WHERE "propertyId"=NEW."propertyId" AND id=ANY(NEW."correctionEventIds") AND kind='REFUND'
 LOOP
   payment_id:=owner_revenue_refund_payment_id(NEW."propertyId",c.id,NEW."reviewedById");
   event_id:=owner_revenue_partial_refund_event_id(NEW."propertyId",c.id,NEW."reviewedById");
   IF (payment_id IS NULL)=(event_id IS NULL) THEN
      RAISE EXCEPTION 'OWNER_REFUND_PAYMENT_PROOF_REQUIRED' USING ERRCODE='23514';
   ELSIF payment_id IS NOT NULL THEN
      INSERT INTO owner_revenue_refund_bindings
        ("propertyId","correctionEventId","paymentId","certificateId")
      VALUES(NEW."propertyId",c.id,payment_id,NEW.id);
   ELSE
      INSERT INTO owner_revenue_partial_refund_bindings
        ("propertyId","correctionEventId","partialRefundEventId","certificateId")
      VALUES(NEW."propertyId",c.id,event_id,NEW.id);
   END IF;
 END LOOP;
 RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION owner_revenue_certificate_current(c owner_revenue_accounting_certifications)
RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT owner_revenue_corrections_match_snapshot(
  c."propertyId",c."sourceEventId",c."evidenceDocumentId",c."reviewedById",
  c."taxAmountKgs",c."reductionAmountKgs",
  COALESCE(c."correctionEventIds",
    CASE WHEN c."taxCorrectionEventId" IS NULL THEN ARRAY[]::uuid[]
         ELSE ARRAY[c."taxCorrectionEventId"] END))
 AND NOT EXISTS (
   SELECT 1 FROM owner_revenue_correction_events r
   WHERE r."propertyId"=c."propertyId" AND r.id=ANY(c."correctionEventIds")
      AND r.kind='REFUND'
      AND NOT EXISTS(SELECT 1 FROM owner_revenue_refund_bindings b
        WHERE b."propertyId"=c."propertyId" AND b."certificateId"=c.id
        AND b."correctionEventId"=r.id AND b."paymentId"=
         owner_revenue_refund_payment_id(c."propertyId",r.id,c."reviewedById"))
      AND NOT EXISTS(SELECT 1 FROM owner_revenue_partial_refund_bindings b
        WHERE b."propertyId"=c."propertyId" AND b."certificateId"=c.id
        AND b."correctionEventId"=r.id AND b."partialRefundEventId"=
         owner_revenue_partial_refund_event_id(c."propertyId",r.id,c."reviewedById"))
 )
 AND CASE WHEN owner_package_source_requires_split(c."propertyId",c."sourceEventId")
      THEN c."policyVersion"='MARINA_PACKAGE_SAME_DAY_V1'
       AND c."packageDeliveryEventIds" IS NOT NULL
       AND c."packageDeliveryEventIds"=owner_package_delivery_snapshot(c."propertyId",c."sourceEventId")
      ELSE c."packageDeliveryEventIds" IS NULL END
$$;
