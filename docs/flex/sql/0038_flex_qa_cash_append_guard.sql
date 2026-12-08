-- FLEX-011/012: protect the synthetic journal independently of HTTP replay.
BEGIN;
CREATE FUNCTION flex_validate_qa_cash_append() RETURNS trigger
LANGUAGE plpgsql VOLATILE SECURITY INVOKER AS $guard$
DECLARE
    e record;
    seq integer := 0;
    due numeric;
    remaining_cash numeric;
    receipt_credit numeric;
    applied numeric;
    receipts jsonb := '{}'::jsonb;
    receipt jsonb;
BEGIN
    PERFORM pg_advisory_xact_lock(hashtext('FLEX_CUSTOMER:' || NEW.hotel_id::text));
    SELECT p.subscription_term_total + p.implementation_total INTO due
      FROM flex_commercial_agreement_versions a
      JOIN flex_customer_agreement_acceptances c
        ON c.agreement_id=a.id AND c.hotel_id=a.hotel_id AND c.terms_digest=a.terms_digest
      JOIN flex_tariff_package_versions p ON p.id=a.source_offer_id AND p.hotel_id=a.hotel_id
     WHERE a.id=NEW.agreement_id AND a.hotel_id=NEW.hotel_id AND a.state='DRAFT';
    IF due IS NULL OR due<0 THEN
        RAISE EXCEPTION 'FLEX_QA_CASH_ACCEPTED_TERMS_REQUIRED' USING ERRCODE='23514';
    END IF;
    IF NEW.sequence <> 1 + COALESCE((SELECT max(sequence) FROM flex_qa_cash_events
          WHERE agreement_id=NEW.agreement_id),0) THEN
        RAISE EXCEPTION 'FLEX_QA_CASH_SEQUENCE' USING ERRCODE='23514';
    END IF;
    FOR e IN
        SELECT sequence,event_id,kind,amount,payment_id FROM flex_qa_cash_events
          WHERE agreement_id=NEW.agreement_id
        UNION ALL
        SELECT NEW.sequence,NEW.event_id,NEW.kind,NEW.amount,NEW.payment_id
        ORDER BY 1
    LOOP
        seq := seq+1;
        IF e.sequence<>seq OR e.amount IS NULL OR e.amount<=0 OR receipts ? e.event_id THEN
            RAISE EXCEPTION 'FLEX_QA_CASH_INVALID_HISTORY' USING ERRCODE='23514';
        END IF;
        IF e.kind='PAYMENT' AND e.payment_id IS NULL THEN
            applied := least(due,e.amount);
            due := due-applied;
            receipts := jsonb_set(receipts,ARRAY[e.event_id],
                jsonb_build_object('remaining',e.amount,'credit',e.amount-applied));
        ELSIF e.kind IN ('REFUND','CREDIT_APPLY') THEN
            receipt := receipts->e.payment_id;
            IF receipt IS NULL THEN
                RAISE EXCEPTION 'FLEX_QA_CASH_ORIGINAL_RECEIPT_REQUIRED' USING ERRCODE='23514';
            END IF;
            remaining_cash := (receipt->>'remaining')::numeric;
            receipt_credit := (receipt->>'credit')::numeric;
            IF e.kind='REFUND' THEN
                IF e.amount>remaining_cash THEN
                    RAISE EXCEPTION 'FLEX_QA_CASH_REFUND_LIMIT' USING ERRCODE='23514';
                END IF;
                applied := least(e.amount,receipt_credit);
                receipt_credit := receipt_credit-applied;
                remaining_cash := remaining_cash-e.amount;
                due := due+e.amount-applied;
            ELSE
                IF e.amount>receipt_credit OR e.amount>due THEN
                    RAISE EXCEPTION 'FLEX_QA_CASH_CREDIT_LIMIT' USING ERRCODE='23514';
                END IF;
                receipt_credit := receipt_credit-e.amount;
                due := due-e.amount;
            END IF;
            receipts := jsonb_set(receipts,ARRAY[e.payment_id],
                jsonb_build_object('remaining',remaining_cash,'credit',receipt_credit),false);
        ELSE
            RAISE EXCEPTION 'FLEX_QA_CASH_INVALID_OPERATION' USING ERRCODE='23514';
        END IF;
    END LOOP;
    RETURN NEW;
END $guard$;
DO $path$
BEGIN
    EXECUTE format('ALTER FUNCTION flex_validate_qa_cash_append() SET search_path TO pg_catalog, %I, pg_temp',current_schema());
END $path$;
REVOKE ALL ON FUNCTION flex_validate_qa_cash_append() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION flex_validate_qa_cash_append() TO flex_catalog_draft_writer;
CREATE TRIGGER flex_qa_cash_append_guard BEFORE INSERT ON flex_qa_cash_events
 FOR EACH ROW EXECUTE FUNCTION flex_validate_qa_cash_append();
COMMIT;
