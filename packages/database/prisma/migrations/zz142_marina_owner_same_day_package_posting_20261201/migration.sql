-- Narrow package posting policy: one completed room night, fully delivered
-- same-day included meals, exact documented positive component taxes.
-- No inferred tax rate, discount allocation, cash refund, cross-date delivery
-- or other-service recognition. Existing historical rows remain immutable.
ALTER TABLE owner_revenue_accounting_certifications
 ADD COLUMN "packageDeliveryEventIds" uuid[],
 ADD CONSTRAINT owner_cert_package_snapshot_check CHECK (
   "packageDeliveryEventIds" IS NULL OR
   (cardinality("packageDeliveryEventIds")>0 AND "policyVersion"='MARINA_PACKAGE_SAME_DAY_V1'));

CREATE FUNCTION owner_package_source_requires_split(pid uuid,sid uuid)
RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT EXISTS(SELECT 1 FROM owner_revenue_source_events e
 WHERE e."propertyId"=pid AND e.id=sid AND e."sourceType"='ROOM_NIGHT'
 AND (EXISTS(SELECT 1 FROM dining_entitlements d
       WHERE d."propertyId"=pid AND d."reservationId"=e."sourceId" AND d.status='ACTIVE')
      OR EXISTS(SELECT 1 FROM owner_revenue_correction_events c
       WHERE c."propertyId"=pid AND c."approvalId"=sid AND c.kind='PACKAGE_SPLIT' AND c.action='RECORD'
       AND NOT EXISTS(SELECT 1 FROM owner_revenue_correction_events r
         WHERE r."propertyId"=pid AND r."reversesId"=c.id))))
$$;

CREATE FUNCTION owner_package_delivery_snapshot(pid uuid,sid uuid)
RETURNS uuid[] LANGUAGE sql STABLE AS $$
 SELECT COALESCE(array_agg(m.id ORDER BY m.id),ARRAY[]::uuid[])
 FROM owner_package_meal_delivery_current m JOIN owner_revenue_correction_events c
   ON c."propertyId"=m."propertyId" AND c.id=m."correctionId"
 WHERE m."propertyId"=pid AND c."approvalId"=sid AND c.kind='PACKAGE_SPLIT' AND c.component='DINING'
$$;

-- Returns [net lodging, net dining, documented tax, gross receivable] or NULL.
-- Independent owner review of actual document content remains a human duty.
CREATE FUNCTION owner_package_split_values(pid uuid,sid uuid,did uuid,reviewer uuid,ids uuid[])
RETURNS numeric[] LANGUAGE plpgsql STABLE AS $$
DECLARE src record; totals record;
BEGIN
 SELECT e."sourceId" AS reservation_id,e."serviceDate" AS day,e."faceValueKgs" AS face,
        e."createdById" AS maker
 INTO src FROM owner_revenue_source_events e
 JOIN reservations r ON r."propertyId"=e."propertyId" AND r.id=e."sourceId"
 JOIN properties p ON p.id=e."propertyId"
 JOIN stays s ON s."propertyId"=r."propertyId" AND s."reservationId"=r.id
 WHERE e."propertyId"=pid AND e.id=sid AND e.action='APPROVE_SOURCE'
 AND e."sourceType"='ROOM_NIGHT' AND r.status='CHECKED_OUT' AND s.status='CHECKED_OUT'
 AND r."checkOut"=r."checkIn"+1 AND e."serviceDate"=r."checkIn" AND e."faceValueKgs"=r."totalKgs"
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
     AND d."reservationId"=src.reservation_id AND d.status='ACTIVE')
 OR EXISTS(SELECT 1 FROM dining_entitlements d WHERE d."propertyId"=pid
     AND d."reservationId"=src.reservation_id AND d.status='ACTIVE'
     AND (d."serviceDate"<>src.day OR NOT EXISTS(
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

CREATE FUNCTION owner_capture_package_certificate() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE snapshot uuid[]; vals numeric[];
BEGIN
 PERFORM owner_lock_revenue_posting(NEW."propertyId",NEW."sourceEventId");
 IF owner_package_source_requires_split(NEW."propertyId",NEW."sourceEventId") THEN
   vals:=owner_package_split_values(NEW."propertyId",NEW."sourceEventId",NEW."evidenceDocumentId",
         NEW."reviewedById",NEW."correctionEventIds");
   snapshot:=owner_package_delivery_snapshot(NEW."propertyId",NEW."sourceEventId");
   IF vals IS NULL OR NEW."policyVersion"<>'MARINA_PACKAGE_SAME_DAY_V1'
      OR NEW."reductionAmountKgs"<>0 OR NEW."taxAmountKgs"<>vals[3]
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
CREATE TRIGGER aa_owner_capture_package_certificate BEFORE INSERT ON owner_revenue_accounting_certifications
 FOR EACH ROW EXECUTE FUNCTION owner_capture_package_certificate();

-- Share the existing serialization lock for source, correction, certificate,
-- delivery review and posting. No delivery reversal under active posting.
CREATE FUNCTION owner_package_delivery_posting_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE sid uuid;
BEGIN
 SELECT "approvalId" INTO sid FROM owner_revenue_correction_events
 WHERE "propertyId"=NEW."propertyId" AND id=NEW."correctionId";
 IF sid IS NOT NULL THEN
   PERFORM owner_lock_revenue_posting(NEW."propertyId",sid);
   IF owner_revenue_has_active_posting(NEW."propertyId",sid) THEN
      RAISE EXCEPTION 'PACKAGE_DELIVERY_ACTIVE_POSTING_REQUIRES_REVERSAL' USING ERRCODE='23514';
   END IF;
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER aa_owner_package_delivery_posting_guard BEFORE INSERT ON owner_package_meal_delivery_events
 FOR EACH ROW EXECUTE FUNCTION owner_package_delivery_posting_guard();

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
       OR (c.kind='REFUND' AND owner_revenue_refund_payment_id(pid,c.id,reviewer) IS NULL)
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
 )
 AND CASE WHEN owner_package_source_requires_split(c."propertyId",c."sourceEventId")
      THEN c."policyVersion"='MARINA_PACKAGE_SAME_DAY_V1'
       AND c."packageDeliveryEventIds" IS NOT NULL
       AND c."packageDeliveryEventIds"=owner_package_delivery_snapshot(c."propertyId",c."sourceEventId")
      ELSE c."packageDeliveryEventIds" IS NULL END
$$;

CREATE FUNCTION owner_package_posting_lines_match(pid uuid,posting uuid,c owner_revenue_accounting_certifications)
RETURNS boolean LANGUAGE plpgsql STABLE AS $$
DECLARE vals numeric[];
BEGIN
 vals:=owner_package_split_values(pid,c."sourceEventId",c."evidenceDocumentId",c."reviewedById",c."correctionEventIds");
 IF vals IS NULL OR NOT owner_revenue_certificate_current(c)
    OR c."packageDeliveryEventIds" IS NULL OR c."taxAmountKgs"<>vals[3]
    OR c."netRevenueKgs"<>vals[1]+vals[2] OR c."grossAmountKgs"<>vals[4]
 THEN RETURN false; END IF;
 RETURN (SELECT count(*)=4
   AND count(*) FILTER(WHERE "accountCode"='1100' AND side='DEBIT' AND "amountKgs"=vals[4])=1
   AND count(*) FILTER(WHERE "accountCode"='4100' AND side='CREDIT' AND "amountKgs"=vals[1])=1
   AND count(*) FILTER(WHERE "accountCode"='4200' AND side='CREDIT' AND "amountKgs"=vals[2])=1
   AND count(*) FILTER(WHERE "accountCode"='2100' AND side='CREDIT' AND "amountKgs"=vals[3])=1
   FROM owner_accounting_posting_lines WHERE "propertyId"=pid AND "postingId"=posting);
END;
$$;

CREATE OR REPLACE FUNCTION validate_owner_certified_posted_split() RETURNS trigger AS $$
DECLARE
 p record;
 e record;
 c owner_revenue_accounting_certifications%ROWTYPE;
 debit_receivable numeric(20,4);
 credit_revenue numeric(20,4);
 credit_tax numeric(20,4);
 unexpected integer;
BEGIN
 SELECT * INTO p FROM owner_accounting_journal_proposals
  WHERE "propertyId"=NEW."propertyId" AND id=NEW."proposalId";
 IF NEW.action<>'POST' OR p."sourceType"<>'REVENUE_SOURCE' THEN
   RETURN NEW;
 END IF;
 SELECT * INTO e FROM owner_revenue_source_events
  WHERE "propertyId"=NEW."propertyId" AND id=p."sourceId";
 SELECT * INTO c FROM owner_revenue_accounting_certifications
  WHERE "propertyId"=NEW."propertyId" AND "sourceEventId"=p."sourceId"
    AND "policyVersion"=NEW."policyVersion";
 IF c.id IS NULL THEN
    RAISE EXCEPTION 'OWNER_REVENUE_DOCUMENT_CERTIFICATION_REQUIRED' USING ERRCODE='23514';
 END IF;
 IF c."packageDeliveryEventIds" IS NOT NULL THEN
    IF NOT owner_package_posting_lines_match(NEW."propertyId",NEW.id,c) THEN
      RAISE EXCEPTION 'OWNER_PACKAGE_POSTING_SPLIT_MISMATCH' USING ERRCODE='23514';
    END IF;
    RETURN NEW;
 END IF;
 SELECT
  coalesce(sum("amountKgs") FILTER (WHERE "accountCode"='1100' AND side='DEBIT'),0),
  coalesce(sum("amountKgs") FILTER (WHERE "accountCode"=(
    CASE e."sourceType" WHEN 'ROOM_NIGHT' THEN '4100'
      WHEN 'DINING_ORDER' THEN '4200' WHEN 'OTHER_SERVICE' THEN '4300' ELSE 'UNSUPPORTED' END) AND side='CREDIT'),0),
  coalesce(sum("amountKgs") FILTER (WHERE "accountCode"='2100' AND side='CREDIT'),0),
  count(*) FILTER(WHERE NOT (
     ("accountCode"='1100' AND side='DEBIT')
     OR ("accountCode"='2100' AND side='CREDIT')
     OR ("accountCode"=(CASE e."sourceType" WHEN 'ROOM_NIGHT' THEN '4100'
                        WHEN 'DINING_ORDER' THEN '4200' WHEN 'OTHER_SERVICE' THEN '4300' ELSE 'UNSUPPORTED' END)
          AND side='CREDIT')))
 INTO debit_receivable,credit_revenue,credit_tax,unexpected
 FROM owner_accounting_posting_lines
 WHERE "postingId"=NEW.id AND "propertyId"=NEW."propertyId";
 IF debit_receivable<>c."grossAmountKgs"-c."reductionAmountKgs"
    OR credit_revenue<>c."netRevenueKgs"
    OR credit_tax<>c."taxAmountKgs"
    OR unexpected<>0 THEN
    RAISE EXCEPTION 'OWNER_REVENUE_DOCUMENT_SPLIT_MISMATCH' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION check_owner_accounting_posting_commit() RETURNS trigger AS $$
DECLARE
 p owner_accounting_postings%ROWTYPE;
 n integer;
 debit_total numeric(24,4);
 credit_total numeric(24,4);
 mismatch_count integer;
 source_service_type text;
 expected_revenue_code text;
BEGIN
 IF TG_TABLE_NAME='owner_accounting_postings' THEN
   SELECT * INTO p FROM owner_accounting_postings WHERE id=NEW.id;
 ELSE
   SELECT * INTO p FROM owner_accounting_postings WHERE id=NEW."postingId";
 END IF;
 SELECT count(*)::integer,
        coalesce(sum("amountKgs") FILTER(WHERE side='DEBIT'),0),
        coalesce(sum("amountKgs") FILTER(WHERE side='CREDIT'),0)
 INTO n,debit_total,credit_total FROM owner_accounting_posting_lines
 WHERE "postingId"=p.id AND "propertyId"=p."propertyId";
 IF n<2 OR n>128 OR debit_total<=0 OR debit_total<>credit_total THEN
   RAISE EXCEPTION 'ACCOUNTING_POSTING_UNBALANCED' USING ERRCODE='23514';
 END IF;
 IF p.action='POST' THEN
   IF EXISTS(SELECT 1 FROM owner_accounting_journal_proposals pr
      WHERE pr.id=p."proposalId" AND pr."propertyId"=p."propertyId"
        AND pr."sourceType"='OPERATING_EXPENSE') THEN
     SELECT e."amountKgs" INTO debit_total
       FROM owner_accounting_journal_proposals pr
       JOIN owner_expenses e ON e.id=pr."sourceId" AND e."propertyId"=pr."propertyId"
       WHERE pr.id=p."proposalId" AND pr."propertyId"=p."propertyId";
     IF (SELECT COUNT(*) FROM owner_accounting_posting_lines l
          WHERE l."postingId"=p.id)<>2
         OR NOT EXISTS(SELECT 1 FROM owner_accounting_posting_lines l
               WHERE l."postingId"=p.id AND l."accountCode"='5200'
                 AND l.side='DEBIT' AND l."amountKgs"=debit_total)
         OR NOT EXISTS(SELECT 1 FROM owner_accounting_posting_lines l
               WHERE l."postingId"=p.id AND l."accountCode"='2200'
                 AND l.side='CREDIT' AND l."amountKgs"=debit_total)
     THEN
         RAISE EXCEPTION 'ACCOUNTING_POSTING_EXPENSE_ACCOUNT_POLICY_INVALID'
           USING ERRCODE='23514';
     END IF;
   ELSIF EXISTS(SELECT 1 FROM owner_accounting_journal_proposals pr
      WHERE pr.id=p."proposalId" AND pr."propertyId"=p."propertyId"
        AND pr."sourceType"='STOCK_CONSUMPTION') THEN
     SELECT owner_accounting_served_cogs_proof(
              pr."propertyId",pr."sourceId",pr."accountingDate")
       INTO debit_total
       FROM owner_accounting_journal_proposals pr
       WHERE pr.id=p."proposalId" AND pr."propertyId"=p."propertyId";
     IF debit_total IS NULL
         OR (SELECT COUNT(*) FROM owner_accounting_posting_lines l
              WHERE l."postingId"=p.id)<>2
         OR NOT EXISTS(SELECT 1 FROM owner_accounting_posting_lines l
               WHERE l."postingId"=p.id AND l."accountCode"='5100'
                 AND l.side='DEBIT' AND l."amountKgs"=debit_total)
         OR NOT EXISTS(SELECT 1 FROM owner_accounting_posting_lines l
               WHERE l."postingId"=p.id AND l."accountCode"='1300'
                 AND l.side='CREDIT' AND l."amountKgs"=debit_total)
     THEN
         RAISE EXCEPTION 'ACCOUNTING_POSTING_SERVED_COGS_ACCOUNT_POLICY_INVALID'
           USING ERRCODE='23514';
     END IF;
   ELSE
   -- Revenue posting: debit receivable for the source's exact face value;
   -- credit an approved revenue account and optional tax payable only.
   SELECT cert."grossAmountKgs"-cert."reductionAmountKgs",e."sourceType" INTO debit_total,source_service_type
     FROM owner_accounting_journal_proposals pr
     JOIN owner_revenue_source_events e ON e.id=pr."sourceId"
       AND e."propertyId"=pr."propertyId"
     JOIN owner_revenue_accounting_certifications cert
       ON cert."propertyId"=e."propertyId" AND cert."sourceEventId"=e.id
       AND cert."policyVersion"=p."policyVersion"
    WHERE pr.id=p."proposalId" AND pr."propertyId"=p."propertyId";
   IF EXISTS(SELECT 1 FROM owner_accounting_journal_proposals q
        JOIN owner_revenue_accounting_certifications c
          ON c."propertyId"=q."propertyId" AND c."sourceEventId"=q."sourceId"
        WHERE q.id=p."proposalId" AND q."propertyId"=p."propertyId"
          AND c."policyVersion"=p."policyVersion" AND c."packageDeliveryEventIds" IS NOT NULL) THEN
     IF NOT EXISTS(SELECT 1 FROM owner_accounting_journal_proposals q
        JOIN owner_revenue_accounting_certifications c
          ON c."propertyId"=q."propertyId" AND c."sourceEventId"=q."sourceId"
        WHERE q.id=p."proposalId" AND q."propertyId"=p."propertyId"
          AND c."policyVersion"=p."policyVersion"
          AND owner_package_posting_lines_match(p."propertyId",p.id,c)) THEN
       RAISE EXCEPTION 'OWNER_PACKAGE_POSTING_SPLIT_MISMATCH' USING ERRCODE='23514';
     END IF;
   ELSE
   expected_revenue_code := CASE source_service_type
     WHEN 'ROOM_NIGHT' THEN '4100'
     WHEN 'DINING_ORDER' THEN '4200' WHEN 'OTHER_SERVICE' THEN '4300' ELSE NULL END;
   IF expected_revenue_code IS NULL THEN
      RAISE EXCEPTION 'ACCOUNTING_POSTING_SERVICE_ACCOUNT_UNKNOWN' USING ERRCODE='23514';
   END IF;
   IF NOT EXISTS (
       SELECT 1 FROM owner_accounting_posting_lines l
       WHERE l."postingId"=p.id AND l."accountCode"='1100'
         AND l.side='DEBIT' AND l."amountKgs"=debit_total)
       OR NOT EXISTS (
       SELECT 1 FROM owner_accounting_posting_lines l
       WHERE l."postingId"=p.id AND l.side='CREDIT'
         AND l."accountCode"=expected_revenue_code)
       OR EXISTS (
       SELECT 1 FROM owner_accounting_posting_lines l
       WHERE l."postingId"=p.id AND NOT (
         (l.side='DEBIT' AND l."accountCode"='1100')
         OR (l.side='CREDIT' AND l."accountCode" IN (expected_revenue_code,'2100'))))
   THEN
       RAISE EXCEPTION 'ACCOUNTING_POSTING_REVENUE_ACCOUNT_POLICY_INVALID'
         USING ERRCODE='23514';
   END IF;
   END IF; -- ordinary vs package revenue

   END IF;
   SELECT count(*)::integer INTO mismatch_count FROM (
     (SELECT "lineNo","accountCode",side,"amountKgs"
      FROM owner_accounting_journal_proposal_lines
      WHERE "propertyId"=p."propertyId" AND "proposalId"=p."proposalId"
      EXCEPT ALL
      SELECT "lineNo","accountCode",side,"amountKgs"
      FROM owner_accounting_posting_lines WHERE "postingId"=p.id)
     UNION ALL
     (SELECT "lineNo","accountCode",side,"amountKgs"
      FROM owner_accounting_posting_lines WHERE "postingId"=p.id
      EXCEPT ALL
      SELECT "lineNo","accountCode",side,"amountKgs"
      FROM owner_accounting_journal_proposal_lines
      WHERE "propertyId"=p."propertyId" AND "proposalId"=p."proposalId")
   ) delta;
 ELSE
   SELECT count(*)::integer INTO mismatch_count FROM (
     (SELECT "lineNo","accountCode",side,"amountKgs"
      FROM owner_accounting_posting_lines WHERE "postingId"=p.id
      EXCEPT ALL
      SELECT "lineNo","accountCode",
             CASE side WHEN 'DEBIT' THEN 'CREDIT' ELSE 'DEBIT' END,"amountKgs"
      FROM owner_accounting_posting_lines WHERE "postingId"=p."reversesId")
     UNION ALL
     (SELECT "lineNo","accountCode",
             CASE side WHEN 'DEBIT' THEN 'CREDIT' ELSE 'DEBIT' END,"amountKgs"
      FROM owner_accounting_posting_lines WHERE "postingId"=p."reversesId"
      EXCEPT ALL
      SELECT "lineNo","accountCode",side,"amountKgs"
      FROM owner_accounting_posting_lines WHERE "postingId"=p.id)
   ) delta;
 END IF;
 IF mismatch_count<>0 THEN
   RAISE EXCEPTION 'ACCOUNTING_POSTING_LINES_SOURCE_OR_REVERSAL_MISMATCH'
     USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END;
$$ LANGUAGE plpgsql;
