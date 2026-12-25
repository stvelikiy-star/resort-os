-- Synthetic platform expenses: no real money or PMS changes.
BEGIN;
CREATE TABLE flex_qa_platform_expense_events (
 event_id uuid PRIMARY KEY,
 kind text NOT NULL CHECK(kind IN ('EXPENSE','REVERSAL')),
 amount numeric(18,2) NOT NULL CHECK(amount>0 AND amount<1000000000000),
 description text NOT NULL CHECK(length(btrim(description)) BETWEEN 1 AND 500),
 reverses_event_id uuid,
 reference_kind text GENERATED ALWAYS AS ('EXPENSE'::text) STORED,
 created_by text NOT NULL CHECK(length(btrim(created_by)) BETWEEN 2 AND 180),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(event_id,amount,kind),
 UNIQUE(reverses_event_id),
 FOREIGN KEY(reverses_event_id,amount,reference_kind)
   REFERENCES flex_qa_platform_expense_events(event_id,amount,kind),
 CHECK((kind='EXPENSE' AND reverses_event_id IS NULL) OR
       (kind='REVERSAL' AND reverses_event_id IS NOT NULL AND reverses_event_id<>event_id))
);
ALTER TABLE flex_qa_platform_expense_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE flex_qa_platform_expense_events FORCE ROW LEVEL SECURITY;
CREATE TRIGGER flex_qa_platform_expense_immutable BEFORE UPDATE OR DELETE ON flex_qa_platform_expense_events
 FOR EACH ROW EXECUTE FUNCTION flex_reject_history_rewrite();
GRANT SELECT ON flex_qa_platform_expense_events TO flex_catalog_draft_writer;
GRANT INSERT(event_id,kind,amount,description,reverses_event_id,created_by) ON flex_qa_platform_expense_events TO flex_catalog_draft_writer;
CREATE POLICY flex_qa_platform_expense_admin_read ON flex_qa_platform_expense_events
 FOR SELECT TO flex_catalog_draft_writer USING(true);
CREATE POLICY flex_qa_platform_expense_admin_append ON flex_qa_platform_expense_events
 FOR INSERT TO flex_catalog_draft_writer
 WITH CHECK(created_by=NULLIF(current_setting('flex.actor_subject_id',true),''));
COMMIT;
