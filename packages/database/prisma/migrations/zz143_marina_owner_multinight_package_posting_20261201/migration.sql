-- Extend the already approved same-accounting-date package policy to each
-- night of a completed stay. Documents must reconcile to the existing
-- per-night source face; no claim that evenly allocated face is a quoted rate.
-- Different-day/checkout breakfast, partial delivery and unreviewed zero tax
-- remain unsupported. All certification/posting/reversal guards are retained.
CREATE OR REPLACE FUNCTION owner_package_split_values(pid uuid,sid uuid,did uuid,reviewer uuid,ids uuid[])
RETURNS numeric[] LANGUAGE plpgsql STABLE AS $$
DECLARE src record; totals record;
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
         AND m."servedAdults"=m."entitledAdults" AND m."servedChildren"=m."entitledChildren")))
 THEN RETURN NULL; END IF;
 IF EXISTS(SELECT 1 FROM owner_revenue_correction_events c
   LEFT JOIN owner_revenue_evidence_documents d ON d."propertyId"=c."propertyId" AND d.id=c."evidenceDocumentId"
   WHERE c."propertyId"=pid AND c."approvalId"=sid AND c.id=ANY(ids)
   AND (c.kind NOT IN ('PACKAGE_SPLIT','TAX_COMPONENT') OR c.component NOT IN ('LODGING','DINING')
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
         AND m."amountKgs"=c."amountKgs" AND m."servedAdults"=m."entitledAdults"
         AND m."servedChildren"=m."entitledChildren"))))
 THEN RETURN NULL; END IF;
 SELECT COALESCE(sum("amountKgs") FILTER(WHERE kind='PACKAGE_SPLIT' AND component='LODGING'),0) AS lodging,
        COALESCE(sum("amountKgs") FILTER(WHERE kind='PACKAGE_SPLIT' AND component='DINING'),0) AS dining,
        COALESCE(sum("amountKgs") FILTER(WHERE kind='TAX_COMPONENT' AND component='LODGING'),0) AS lodging_tax,
        COALESCE(sum("amountKgs") FILTER(WHERE kind='TAX_COMPONENT' AND component='DINING'),0) AS dining_tax
 INTO totals FROM owner_revenue_correction_events c
 WHERE c."propertyId"=pid AND c."approvalId"=sid AND c.id=ANY(ids);
 IF totals.lodging+totals.dining<>src.face OR totals.lodging_tax<=0 OR totals.dining_tax<=0
 OR totals.lodging_tax>=totals.lodging OR totals.dining_tax>=totals.dining
 THEN RETURN NULL; END IF;
 RETURN ARRAY[totals.lodging-totals.lodging_tax,totals.dining-totals.dining_tax,
              totals.lodging_tax+totals.dining_tax,src.face];
END;
$$;
