-- Narrow documented partial-package reduction, using the existing certificate
-- and journal. No inferred price per portion, no automatic refund, no tax rate.
-- The split is the retained gross value AFTER the separately documented DINING
-- reduction; taxes are explicit on that retained value. Other cases fail closed.
CREATE OR REPLACE FUNCTION owner_package_split_values(pid uuid,sid uuid,did uuid,reviewer uuid,ids uuid[])
RETURNS numeric[] LANGUAGE plpgsql STABLE AS $$
DECLARE src record; totals record; partial_count integer;
BEGIN
 SELECT e."sourceId" AS reservation_id,e."serviceDate" AS day,e."faceValueKgs" AS face,
        e."createdById" AS maker,r."checkIn" AS arrival,r."checkOut" AS departure
 INTO src FROM owner_revenue_source_events e
 JOIN reservations r ON r."propertyId"=e."propertyId" AND r.id=e."sourceId"
 JOIN properties p ON p.id=e."propertyId"
 JOIN stays s ON s."propertyId"=r."propertyId" AND s."reservationId"=r.id
 WHERE e."propertyId"=pid AND e.id=sid AND e.action='APPROVE_SOURCE'
 AND e."sourceType"='ROOM_NIGHT' AND r.status='CHECKED_OUT' AND s.status='CHECKED_OUT'
 AND (r."checkOut"-r."checkIn") BETWEEN 1 AND 730
 AND e."serviceDate">=r."checkIn" AND e."serviceDate"<r."checkOut"
 -- Exactly the existing allocate_nights integer allocation, including remainder.
 AND e."faceValueKgs"=trunc(r."totalKgs"::numeric/NULLIF(r."checkOut"-r."checkIn",0))
      + CASE WHEN (e."serviceDate"-r."checkIn")<
             mod(r."totalKgs"::numeric,NULLIF(r."checkOut"-r."checkIn",0)) THEN 1 ELSE 0 END
 AND ((s."actualCheckInAt" AT TIME ZONE 'UTC') AT TIME ZONE p.timezone)::date=r."checkIn"
 AND ((s."actualCheckOutAt" AT TIME ZONE 'UTC') AT TIME ZONE p.timezone)::date=r."checkOut"
 AND EXISTS(SELECT 1 FROM room_assignments a WHERE a."propertyId"=pid AND a."stayId"=s.id)
 AND NOT EXISTS(SELECT 1 FROM owner_revenue_source_events z WHERE z."propertyId"=pid AND z."reversesId"=e.id);
 IF NOT FOUND OR src.face<=0 OR src.maker=reviewer
 OR ids IS DISTINCT FROM owner_active_revenue_correction_ids(pid,sid)
 OR NOT EXISTS(SELECT 1 FROM staff_users u WHERE u.id=reviewer AND u."propertyId"=pid
       AND u.role='OWNER' AND u."isActive")
 OR NOT EXISTS(SELECT 1 FROM owner_revenue_evidence_documents d
       WHERE d.id=did AND d."propertyId"=pid AND d."uploadedById"<>reviewer
         AND d."documentDate" BETWEEN src.day AND owner_finance_property_day(pid)
         AND encode(digest(d.content,'sha256'),'hex')=d.sha256)
 OR EXISTS(SELECT 1 FROM guest_folio_charges f
      WHERE f."propertyId"=pid AND f."reservationId"=src.reservation_id
        AND f.status IN ('OPEN','PAID') AND f."amountKgs">0)
 THEN RETURN NULL; END IF;
 IF NOT EXISTS(SELECT 1 FROM dining_entitlements d WHERE d."propertyId"=pid
     AND d."reservationId"=src.reservation_id AND d.status='ACTIVE'
     AND d."serviceDate"=src.day)
 OR EXISTS(SELECT 1 FROM dining_entitlements d WHERE d."propertyId"=pid
     AND d."reservationId"=src.reservation_id AND d.status='ACTIVE'
     AND (d."serviceDate"<src.arrival OR d."serviceDate">=src.departure))
 OR EXISTS(SELECT 1 FROM dining_entitlements d WHERE d."propertyId"=pid
     AND d."reservationId"=src.reservation_id AND d.status='ACTIVE'
     AND d."serviceDate"=src.day AND (NOT EXISTS(
       SELECT 1 FROM owner_package_meal_delivery_current m
       JOIN owner_revenue_correction_events c ON c."propertyId"=m."propertyId" AND c.id=m."correctionId"
       WHERE m."propertyId"=pid AND m."entitlementId"=d.id AND c."approvalId"=sid
         )))
 THEN RETURN NULL; END IF;
 IF EXISTS(SELECT 1 FROM owner_revenue_correction_events c
   LEFT JOIN owner_revenue_evidence_documents d ON d."propertyId"=c."propertyId" AND d.id=c."evidenceDocumentId"
   WHERE c."propertyId"=pid AND c."approvalId"=sid AND c.id=ANY(ids)
   AND (c.kind NOT IN ('PACKAGE_SPLIT','TAX_COMPONENT','DISCOUNT','CANCELLATION','REFUND')
     OR c.component NOT IN ('LODGING','DINING')
     OR (c.kind IN ('DISCOUNT','CANCELLATION','REFUND') AND c.component<>'DINING')
     OR (c.kind='REFUND' AND owner_revenue_partial_refund_event_id(pid,c.id,reviewer) IS NULL)
     OR (c.kind IN ('DISCOUNT','CANCELLATION') AND EXISTS(
          SELECT 1 FROM owner_revenue_correction_events z
          WHERE z."propertyId"=pid AND z."approvalId"=sid AND z.id=ANY(ids)
            AND z.kind IN ('PACKAGE_SPLIT','TAX_COMPONENT','REFUND')
            AND z."evidenceDocumentId"=c."evidenceDocumentId"))
     OR d.id IS NULL OR c."createdById"=reviewer OR d."uploadedById"=reviewer
     OR c."documentReference" IS DISTINCT FROM d."documentReference"
     OR c."documentDate" IS DISTINCT FROM d."documentDate"
     OR c."documentSha256" IS DISTINCT FROM d.sha256
     OR encode(digest(d.content,'sha256'),'hex') IS DISTINCT FROM d.sha256
     OR d."documentDate"<src.day OR d."documentDate">owner_finance_property_day(pid)
     OR (c.kind='TAX_COMPONENT' AND d.id<>did)
     OR (c.kind='PACKAGE_SPLIT' AND c.component='DINING' AND NOT EXISTS(
       SELECT 1 FROM owner_package_meal_delivery_current m
       WHERE m."propertyId"=pid AND m."correctionId"=c.id AND m."serviceDate"=src.day
         AND m."amountKgs"=c."amountKgs"))))
 THEN RETURN NULL; END IF;
 SELECT count(*)::int INTO partial_count
 FROM owner_package_meal_delivery_current m
 JOIN owner_revenue_correction_events c ON c."propertyId"=m."propertyId" AND c.id=m."correctionId"
 WHERE m."propertyId"=pid AND c."approvalId"=sid AND m."serviceDate"=src.day
   AND (m."servedAdults"<m."entitledAdults" OR m."servedChildren"<m."entitledChildren");
 SELECT COALESCE(sum("amountKgs") FILTER(WHERE kind='PACKAGE_SPLIT' AND component='LODGING'),0) AS lodging,
        COALESCE(sum("amountKgs") FILTER(WHERE kind='PACKAGE_SPLIT' AND component='DINING'),0) AS dining,
        COALESCE(sum("amountKgs") FILTER(WHERE kind='TAX_COMPONENT' AND component='LODGING'),0) AS lodging_tax,
        COALESCE(sum("amountKgs") FILTER(WHERE kind='TAX_COMPONENT' AND component='DINING'),0) AS dining_tax,
        COALESCE(sum("amountKgs") FILTER(WHERE kind IN ('DISCOUNT','CANCELLATION')),0) AS reduction,
        count(*) FILTER(WHERE kind IN ('DISCOUNT','CANCELLATION')) AS reduction_count,
        COALESCE(sum("amountKgs") FILTER(WHERE kind='REFUND'),0) AS refunded
 INTO totals FROM owner_revenue_correction_events c
 WHERE c."propertyId"=pid AND c."approvalId"=sid AND c.id=ANY(ids);
 -- A partial review alone proves quantities, never a monetary adjustment.
 -- Only one partial entitlement and one separate DINING reduction document
 -- are supported. Any refund must be matched cash evidence, not a second deduction.
 IF (partial_count=0 AND (totals.reduction_count<>0 OR totals.refunded<>0))
 OR (partial_count>0 AND (partial_count<>1 OR totals.reduction_count<>1
       OR totals.reduction<=0 OR totals.refunded>totals.reduction))
 OR totals.lodging+totals.dining+totals.reduction<>src.face
 OR totals.lodging_tax<=0 OR totals.dining_tax<=0
 OR totals.lodging_tax>=totals.lodging OR totals.dining_tax>=totals.dining
 THEN RETURN NULL; END IF;
 RETURN ARRAY[totals.lodging-totals.lodging_tax,totals.dining-totals.dining_tax,
              totals.lodging_tax+totals.dining_tax,src.face-totals.reduction];
END;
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
   COALESCE(reduction=(SELECT "faceValueKgs" FROM owner_revenue_source_events WHERE "propertyId"=pid AND id=sid)
      -(owner_package_split_values(pid,sid,did,reviewer,ids))[4]
      AND tax=(owner_package_split_values(pid,sid,did,reviewer,ids))[3],false)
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

CREATE OR REPLACE FUNCTION owner_capture_package_certificate() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE snapshot uuid[]; vals numeric[];
BEGIN
 PERFORM owner_lock_revenue_posting(NEW."propertyId",NEW."sourceEventId");
 IF owner_package_source_requires_split(NEW."propertyId",NEW."sourceEventId") THEN
   vals:=owner_package_split_values(NEW."propertyId",NEW."sourceEventId",NEW."evidenceDocumentId",
         NEW."reviewedById",NEW."correctionEventIds");
   snapshot:=owner_package_delivery_snapshot(NEW."propertyId",NEW."sourceEventId");
   IF vals IS NULL OR NEW."policyVersion"<>'MARINA_PACKAGE_SAME_DAY_V1'
      OR NEW."grossAmountKgs"-NEW."reductionAmountKgs"<>vals[4] OR NEW."taxAmountKgs"<>vals[3]
      OR cardinality(snapshot)=0
      OR (NEW."packageDeliveryEventIds" IS NOT NULL AND NEW."packageDeliveryEventIds"<>snapshot)
   THEN RAISE EXCEPTION 'OWNER_PACKAGE_CERTIFICATION_INCOMPLETE' USING ERRCODE='23514'; END IF;
   NEW."packageDeliveryEventIds":=snapshot;
 ELSIF NEW."packageDeliveryEventIds" IS NOT NULL THEN
   RAISE EXCEPTION 'OWNER_PACKAGE_CERTIFICATION_INCOMPLETE' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION owner_package_posting_lines_match(pid uuid,posting uuid,c owner_revenue_accounting_certifications)
RETURNS boolean LANGUAGE plpgsql STABLE AS $$
DECLARE vals numeric[];
BEGIN
 vals:=owner_package_split_values(pid,c."sourceEventId",c."evidenceDocumentId",c."reviewedById",c."correctionEventIds");
 IF vals IS NULL OR NOT owner_revenue_certificate_current(c)
    OR c."packageDeliveryEventIds" IS NULL OR c."taxAmountKgs"<>vals[3]
    OR c."netRevenueKgs"<>vals[1]+vals[2] OR c."grossAmountKgs"-c."reductionAmountKgs"<>vals[4]
 THEN RETURN false; END IF;
 RETURN (SELECT count(*)=4
   AND count(*) FILTER(WHERE "accountCode"='1100' AND side='DEBIT' AND "amountKgs"=vals[4])=1
   AND count(*) FILTER(WHERE "accountCode"='4100' AND side='CREDIT' AND "amountKgs"=vals[1])=1
   AND count(*) FILTER(WHERE "accountCode"='4200' AND side='CREDIT' AND "amountKgs"=vals[2])=1
   AND count(*) FILTER(WHERE "accountCode"='2100' AND side='CREDIT' AND "amountKgs"=vals[3])=1
   FROM owner_accounting_posting_lines WHERE "propertyId"=pid AND "postingId"=posting);
END;
$$;
