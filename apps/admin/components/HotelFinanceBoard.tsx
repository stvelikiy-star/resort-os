"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import OwnerExpensesPanel from "./OwnerExpensesPanel";

type ReservationLedgerItem = {
  reservation_id: string;
  booking_number: string;
  status: "GUARANTEED" | "CHECKED_IN" | "CHECKED_OUT" | "CANCELLED" | string;
  check_in: string;
  check_out: string;
  guest_name?: string | null;
  guest_phone?: string | null;
  room_code?: string | null;
  total_kgs: number;
  received_kgs: number;
  remaining_kgs: number;
  overpaid_kgs: number;
  received_payment_count: number;
  last_received_at?: string | null;
  balance_stage: "PRE_ARRIVAL" | "IN_HOUSE" | "CHECKED_OUT_BALANCE" | "CANCELLED" | string;
};

type FinanceResponse = {
  owner_partial_refund_review_enabled?: true;
  scope: {
    internal_only: boolean;
    payment_collection: string;
    manager_decides_prepayment: boolean;
    automated_acquiring_required: boolean;
    accounting_report: boolean;
  };
  range: { from: string; to: string; timezone: string; currency: string };
  period_payments: {
    received_kgs: number;
    received_count: number;
    pending_created_kgs: number;
    pending_created_count: number;
    failed_count: number;
    cancelled_count: number;
  };
  received_by_method: Array<{ method: string; amount_kgs: number; payment_count: number }>;
  received_by_day: Array<{ local_date: string; amount_kgs: number; payment_count: number }>;
  active_reservations_snapshot: {
    reservation_count: number;
    booked_total_kgs: number;
    received_kgs: number;
    outstanding_kgs: number;
  };
  receivables_snapshot: {
    debtor_count: number;
    outstanding_kgs: number;
    checked_out_count: number;
    checked_out_kgs: number;
    in_house_count: number;
    in_house_kgs: number;
    pre_arrival_count: number;
    pre_arrival_kgs: number;
  };
  debtors: ReservationLedgerItem[];
  reservation_ledger: ReservationLedgerItem[];
  finance_exceptions: {
    snapshot: {
      overpaid_count: number;
      overpaid_kgs: number;
      cancelled_with_received_count: number;
      cancelled_with_received_kgs: number;
    };
    overpaid_reservations: ReservationLedgerItem[];
    cancelled_with_received: ReservationLedgerItem[];
  };
  awaiting_prepayment_snapshot: {
    request_count: number;
    required_kgs: number;
    received_kgs: number;
    remaining_kgs: number;
  };
  refunded_snapshot_all_time: { amount_kgs: number; payment_count: number };
  /** Present for OWNER only; never returned by Core to MANAGER. */
  /** Source-backed OWNER candidates, never booked or cash-paid amounts as revenue. */
  owner_ledger_period_coverage?: LedgerCoverage;
  owner_ledger_closed_period?: { from_date: string; to_date: string; status: 'POSTED_LEDGER_CLOSED'; scope: 'POSTED_LEDGER_ONLY'; period_sealed: true; closed_ledger_revenue_kgs: string; closed_ledger_expenses_kgs: string; closed_ledger_profit_kgs: string; recognized_profit_kgs: null; postings?: Array<{
    id: string; accounting_date: string; action: "POST" | "REVERSE";
    lines: Array<{line_no: number; account_code: string; side: "DEBIT" | "CREDIT"; amount_kgs: string}>;
  }> };
  owner_accrual_readiness_snapshot?: {
    documented_source_corrections:{
      recorded_corrections_count:number;
      reversed_corrections_count:number;
      active_by_kind_kgs:{
        DISCOUNT:string;PACKAGE_SPLIT:string;CANCELLATION:string;
        REFUND:string;TAX_COMPONENT:string;
      };
      metadata_only_documents_not_independently_verified:true;
      server_verified_document_bytes_count:number;
      missing_document_bytes_count:number;
      all_recorded_document_bytes_available:boolean;
      document_issuer_authenticity_independently_verified:false;
      refunds_are_cash_evidence_not_recognized_revenue:true;
      recognized_revenue_kgs:null;recognized_profit_kgs:null;
      status:'SOURCE_CORRECTIONS_NOT_ACCOUNTING_POSTINGS';
    };
    source_approval_journal:{
      approval_events_count:number;
      reversal_events_count:number;
      active_room_nights_count:number;
      active_served_dining_count:number;
      active_source_face_value_kgs:string;
      status:'SOURCE_APPROVAL_NOT_ACCOUNTING_RECOGNITION';
      recognized_revenue_kgs:null;
      recognized_profit_kgs:null;
    };
    delivered_revenue_sources:{
      accommodation:{
        qualified_reservations:number;
        delivered_booked_nights_count:number;
        allocated_booking_face_value_kgs:string;
        excluded_reservations_count:number;
      };
      dining:{
        served_orders_count:number;
        single_source_folio_linked_candidate_kgs:string;
        excluded_orders_count:number;
      };
      recognition:{
        recognized_total_revenue_kgs:null;
        status:'SERVICE_DELIVERY_CANDIDATES_NOT_ACCOUNTING_POSTINGS';
        cash_received_as_revenue:false;
        automatic_posting:false;
      };
    };
    posted_owner_obligations:{
      posted_total_kgs:string;
      non_stock_obligations_candidate_kgs:string;
      stock_overlap_review_kgs:string;
      matching_supplier_invoice_count:number;
    };
    kitchen_cost_movements:{
      production_cost_candidate_kgs:string;
      loss_cost_candidate_kgs:string;
    };
    served_kitchen_cost_trace?:{
      status:"CANDIDATE_NOT_RECOGNIZED";
      matching_basis:string;
      batch_to_order_link_verified:false;
      served_cost_is_accounting_cogs:false;
      totals:{
        production_cost_kgs:string;
        proportional_served_cost_candidate_kgs:string;
        unallocated_production_cost_candidate_kgs:string;
        served_without_same_day_production_portions:number;
      };
      items:Array<{
        menu_item_id:string;service_date:string;meal_type_count:number;
        prepared_portions:number;deducted_portions:number;served_portions:number;
        potentially_matched_portions:number;
        served_without_same_day_production_portions:number;
        produced_not_matched_to_served_portions:number;
        production_cost_kgs:string;proportional_served_cost_candidate_kgs:string;
        unallocated_production_cost_candidate_kgs:string;batch_match_verified:false;
      }>;
      limitations:string;
      operator_attested_batch_links?:{
        status:"OPERATOR_RECORDED_NOT_ACCOUNTING_POSTED";
        cost_is_recognized_cogs:false;
        attribution_source:string;
        order_items:number;
        fully_attributed_order_items:number;
        served_portions:number;
        attributed_portions:number;
        unattributed_served_portions:number;
        attributed_cost_kgs:string;
        allocations:Array<{
          id:string;order_id:string;order_item_id:string;
          production_target_id:string;portions:number;cost_kgs:string;source:string;
        }>;
      };
    };
    revenue_source_candidates:{
      served_dining_face_value_kgs:string;
      served_without_linked_folio_count:number;
      checked_out_booked_total_kgs:string;
    };
    recognition:{
      recognized_revenue_kgs:null;
      recognized_expenses_kgs:null;
      recognized_profit_kgs:null;
      completeness_verified:false;
      status:"REQUIRES_APPROVED_RECOGNITION_LEDGER";
      blockers:string[];
    };
  };
  owner_supplier_stock_snapshot?: {
    inventory: {
      real_book_inventory_value_kgs: string | null;
      sample_book_inventory_value_kgs: string | null;
      valuation_status: "MOVEMENT_BASED" | "RECONCILIATION_REQUIRED";
      linked_source: {
        legacy_invoice_vs_stock_cost_delta_kgs: string;
        source_mismatch_count: number;
      };
    };
    supplier_documents: {
      gross_obligations_kgs: string;
      manual_settlements_kgs: string;
      recent_settlements?: Array<{
        id: string;
        amount_kgs: string;
        paid_on: string;
        supplier_name: string;
        document_reference: string;
      }>;
      credit_notes_kgs: string;
      outstanding_payables_kgs: string;
      return_stock_carrying_cost_kgs: string;
      return_credit_minus_stock_cost_kgs: string;
      payables_status: "RECORDED_OBLIGATIONS_BALANCED" | "RECONCILIATION_REQUIRED";
    };
    financial_truth: {
      recognized_profit_kgs: null;
      is_recognized_profit_complete: false;
      stock_receipts_are_expenses: false;
    };
  };
  recent_payments: Array<{
    id: string;
    amount_kgs: number;
    refunded_kgs?: number | null;
    remaining_received_kgs?: number | null;
    refund_history?: Array<{refunded_at: string; amount_kgs: string; status: "RECORDED"}>;
    method: string;
    status: string;
    provider?: string | null;
    external_ref?: string | null;
    note?: string | null;
    recorded_by_staff_id?: string | null;
    paid_at?: string | null;
    created_at: string;
    request_id?: string | null;
    reservation_id?: string | null;
    booking_number?: string | null;
    guest_name?: string | null;
  }>;
};

function dateOnly(value: Date) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function monthStart(value: Date) {
  return new Date(value.getFullYear(), value.getMonth(), 1);
}

const money = (value: number) => `${new Intl.NumberFormat("ru-RU").format(Number(value || 0))} сом`;
/** Do not coerce missing/invalid reconciliation values to zero, and avoid float rounding. */
const exactSom = (value: string | null | undefined) => {
  if (value === null) return "Требуется сверка";
  const m = typeof value === "string" ? /^(-?)(\d+)(?:\.(\d{1,4}))?$/.exec(value) : null;
  if (!m) return "Нет подтверждённых данных";
  const whole = m[2].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const fraction = (m[3] || "").replace(/0+$/, "");
  return (m[1] === "-" ? "−" : "") + whole + (fraction ? "," + fraction : "") + " сом";
};

const balanceLabel: Record<string, string> = {
  PRE_ARRIVAL: "До заезда",
  IN_HOUSE: "Проживает",
  CHECKED_OUT_BALANCE: "Выехал с долгом",
  CANCELLED: "Отменена",
};

const reservationStatusLabel: Record<string, string> = {
  GUARANTEED: "GUARANTEED",
  CHECKED_IN: "CHECKED IN",
  CHECKED_OUT: "CHECKED OUT",
  CANCELLED: "CANCELLED",
};

type LedgerCoverage = {
  scope: "PROPERTY_SCOPED_READ_ONLY_PERIOD_DIAGNOSTIC";
  period: { from: string; to: string };
  counts: Record<string, number>;
  blockers: string[];
  package_split_documented_candidates_kgs?: { lodging: string; dining: string; other: string };
  package_document_balance_kgs?: { unclassified: string; excess: string; documented_discount?: string };
  package_allocation_verified?: false;
  posted_ledger_subtotals: {
    posting_line_count: number; revenue_kgs: string; expense_cogs_kgs: string; contribution_kgs: string;
  };
  period_completeness_verified: false;
  recognized_profit_kgs: null;
};


/** QA-only document handoff. The server independently authorizes each OWNER. */
async function readFinanceSummary(from: string, to: string): Promise<FinanceResponse> {
  const params = new URLSearchParams({ from_date: from, to_date: to });
  const response = await fetch(`/core/api/v1/admin/finance/summary?${params}`, { cache: "no-store" });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof body.detail === "string" ? body.detail : "Не удалось загрузить внутренние финансы");
  if (body.range?.from !== from || body.range?.to !== to) throw new Error("Не удалось загрузить внутренние финансы");
  return body;
}

function PartialRefundPanel({payments, onRecorded, clearRecorded, readSummary}: {
  payments: FinanceResponse["recent_payments"]; onRecorded: (message: string) => void; clearRecorded: () => void; readSummary: () => Promise<FinanceResponse>;
}) {
  const [refreshedPayments, setRefreshedPayments] = useState<FinanceResponse["recent_payments"] | null>(null);
  const receipts = (refreshedPayments ?? payments).filter(p => p.status === "RECEIVED" && p.provider === "MANAGER_MANUAL" && p.reservation_id);
  const eligible = receipts.filter(p => typeof p.remaining_received_kgs === "number" && p.remaining_received_kgs > 0);
  const [paymentId, setPaymentId] = useState("");
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [documentDate, setDocumentDate] = useState("");
  const [stamp, setStamp] = useState("");
  const [reason, setReason] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [packet, setPacket] = useState("");
  const [verifiedPacket, setVerifiedPacket] = useState("");
  const [documentInfo, setDocumentInfo] = useState("");
  const [documentLink, setDocumentLink] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [externalDone, setExternalDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const uploadIdentity = useRef<{key:string; id:string; eventId:string} | null>(null);
  const base = "/core/api/v1/admin/finance/owner";
  const payment = eligible.find(p => p.id === paymentId);
  async function json(url: string, payload?: unknown) {
    const response = await fetch(url, payload === undefined ? {cache:"no-store"} : {
      method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload), cache:"no-store"
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(typeof body.detail?.code === "string" ? body.detail.code : "HTTP " + response.status);
    return body;
  }
  function invalidate(value: string) {
    setPacket(value); setVerifiedPacket(""); setDocumentInfo(""); setDocumentLink(""); setConfirmed(false);
  }
  async function prepare() {
    if (busy) return;
    setBusy(true); setError(""); setMessage(""); clearRecorded();
    try {
      const n = Number(amount);
      const ref = reference.trim().replace(/\s+/g," ");
      if (!externalDone || !payment?.reservation_id || !Number.isSafeInteger(n) || n <= 0 || typeof payment.remaining_received_kgs !== "number" || n > payment.remaining_received_kgs ||
          ref.length < 8 || ref.length > 150 || reason.trim().length < 8 || !documentDate ||
          !stamp || !/(Z|[+-]\d{2}:\d{2})$/.test(stamp) || !Number.isFinite(Date.parse(stamp)) ||
          !file || file.size < 16 || file.size > 2*1024*1024 ||
          !["application/pdf","image/png","image/jpeg"].includes(file.type)) throw new Error("Проверьте сумму, дату, документ и причину");
      const bytes = new Uint8Array(await file.arrayBuffer());
      const digest = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)), b => b.toString(16).padStart(2,"0")).join("");
      const key = JSON.stringify([payment.id,n,ref,documentDate,stamp,reason.trim(),digest,file.name,file.type]);
      if (uploadIdentity.current?.key !== key) uploadIdentity.current = {key,id:crypto.randomUUID(),eventId:crypto.randomUUID()};
      const identity = uploadIdentity.current;
      let binary = "";
      for (const b of bytes) binary += String.fromCharCode(b);
      await json(base+"/revenue-evidence", {
        id:identity.id, document_reference:ref, document_date:documentDate,
        file_name:file.name, media_type:file.type, sha256:digest, content_base64:btoa(binary)
      });
      invalidate(JSON.stringify({id:identity.eventId,reservation_id:payment.reservation_id,payment_id:payment.id,
        evidence_document_id:identity.id,amount_kgs:n,refunded_at:new Date(stamp).toISOString(),
        reason:reason.trim(),external_refund_already_completed:true}));
      setMessage("Документ сохранён. Передайте код проверки второму OWNER защищённым способом.");
    } catch (e) {setError(e instanceof Error ? e.message : "Ошибка");}
    finally {setBusy(false);}
  }
  function readPacket() {
    const p = JSON.parse(packet);
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!p || ![p.id,p.reservation_id,p.payment_id,p.evidence_document_id].every(v => typeof v === "string" && uuid.test(v)) ||
      !Number.isSafeInteger(p.amount_kgs) || p.amount_kgs <= 0 || p.amount_kgs > 2147483647 ||
      typeof p.reason !== "string" || p.reason.length < 8 || p.reason.length > 500 ||
      typeof p.refunded_at !== "string" || !/(Z|[+-]\d{2}:\d{2})$/.test(p.refunded_at) ||
      !Number.isFinite(Date.parse(p.refunded_at)) || p.external_refund_already_completed !== true) throw new Error("Некорректный код проверки");
    return {id:p.id,reservation_id:p.reservation_id,payment_id:p.payment_id,evidence_document_id:p.evidence_document_id,
      amount_kgs:p.amount_kgs,reason:p.reason,refunded_at:p.refunded_at,external_refund_already_completed:true};
  }
  async function inspect() {
    if (busy) return;
    setBusy(true); setError(""); setMessage(""); clearRecorded(); setVerifiedPacket(""); setConfirmed(false);
    setDocumentInfo(""); setDocumentLink("");
    try {
      const p = readPacket();
      const doc = await json(base+"/revenue-evidence/"+p.evidence_document_id);
      const receipt = receipts.find(item => item.id === p.payment_id && item.reservation_id === p.reservation_id);
      if (!receipt || p.amount_kgs > receipt.amount_kgs) throw new Error("Платёж не найден в текущем списке или сумма неверна");
      if (typeof receipt.remaining_received_kgs !== "number") throw new Error("Остаток платежа не подтверждён сервером");
      setDocumentInfo([receipt.booking_number || receipt.id,money(p.amount_kgs),p.refunded_at,p.reason,doc.document_reference,doc.document_date,doc.sha256,"Доступный остаток: "+money(receipt.remaining_received_kgs),...(p.amount_kgs > receipt.remaining_received_kgs ? ["Сумма превышает текущий остаток. Сервер разрешит только точный повтор уже записанной операции, иначе отклонит запрос."] : [])].join(" · "));
      setDocumentLink(base+"/revenue-evidence/"+p.evidence_document_id+"/content");
      setVerifiedPacket(packet);
    } catch (e) {setError(e instanceof Error ? e.message : "Ошибка");}
    finally {setBusy(false);}
  }
  async function approve() {
    if (busy || !confirmed || verifiedPacket !== packet) return;
    setBusy(true); setError(""); setMessage(""); clearRecorded();
    try {
      const result = await json(base+"/accounting-journal/partial-refunds",readPacket());
      invalidate("");
      onRecorded("Возврат зафиксирован. Возвращено: "+money(result.refunded_kgs)+" · Остаток: "+money(result.remaining_received_kgs));
    } catch (e) {
      const failure = e instanceof Error ? e.message : "Ошибка";
      if (failure === "PARTIAL_REFUND_INDEPENDENT_DOCUMENT_REQUIRED") {
        invalidate(packet);
        setError("Нужен доступный документ от другого OWNER. Передайте код независимому владельцу.");
        return;
      }
      setError(failure);
      if (failure === "PARTIAL_REFUND_EVIDENCE_CONFLICT") {
        invalidate(packet);
        try {
          const request = readPacket();
          const summary = await readSummary();
          setRefreshedPayments(summary.recent_payments);
          const current = summary.recent_payments.find(item =>
            item.id === request.payment_id && item.reservation_id === request.reservation_id);
          const remaining = current?.status === "RECEIVED" && current.provider === "MANAGER_MANUAL"
            ? current.remaining_received_kgs : null;
          if (typeof remaining !== "number") throw new Error("Остаток недоступен");
          const balance = "Доступный остаток: "+money(remaining)+".";
          setError(request.amount_kgs > remaining
            ? "Возврат не зафиксирован. Сумма превышает текущий остаток. "+balance
            : failure+". "+balance);
        } catch {
          setError(failure+". Актуальный остаток не удалось подтвердить.");
        }
      }
    }
    finally {setBusy(false);}
  }
  return <section className="finance-section" data-testid="owner-partial-refund-panel">
    <div className="section-head"><h2>Частичный возврат · QA</h2></div>
    <p>Только документальное подтверждение уже выполненного внешнего возврата. Система не переводит деньги.</p>
    {eligible.length > 0 ? <fieldset disabled={busy}>
      <legend>OWNER 1 · документ</legend>
      <label>Платёж <select value={paymentId} onChange={e=>setPaymentId(e.target.value)}>
        <option value="">Выберите платёж</option>
        {eligible.map(p=><option key={p.id} value={p.id}>{p.booking_number || p.id} · Остаток: {money(p.remaining_received_kgs ?? 0)}</option>)}
      </select></label>
      <label>Сумма возврата <input type="number" min="1" max={payment?.remaining_received_kgs ?? undefined} step="1" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
      <label>Номер документа <input maxLength={150} value={reference} onChange={e=>setReference(e.target.value)}/></label>
      <label>Дата документа (часовой пояс отеля) <input type="date" value={documentDate} onChange={e=>setDocumentDate(e.target.value)}/></label>
      <label>Время возврата с часовым поясом <input placeholder="2026-11-25T15:30:00+06:00" value={stamp} onChange={e=>setStamp(e.target.value)}/></label>
      <label>Причина <textarea maxLength={500} value={reason} onChange={e=>setReason(e.target.value)}/></label>
      <label>PDF, PNG, JPEG · до 2 МБ <input type="file" accept="application/pdf,image/png,image/jpeg" onChange={e=>setFile(e.target.files?.[0] || null)}/></label>
      <label><input type="checkbox" checked={externalDone} onChange={e=>setExternalDone(e.target.checked)}/>Возврат уже выполнен вне платформы</label>
      <button type="button" className="btn" disabled={!externalDone} onClick={()=>void prepare()}>Сохранить документ</button>
    </fieldset> : <p>Нет платежей с подтверждённым остатком для нового возврата.</p>}
    <fieldset disabled={busy}>
      <legend>OWNER 2 · независимая проверка</legend>
      <label>Код проверки <textarea value={packet} onChange={e=>invalidate(e.target.value)}/></label>
      <button type="button" className="btn" onClick={()=>void inspect()}>Проверить документ</button>
      {verifiedPacket && verifiedPacket===packet && <>
        <p>{documentInfo}</p><a href={documentLink} target="_blank" rel="noopener noreferrer">Открыть подтверждающий документ</a>
        <label><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>Я проверил документ и подтверждаю выполненный внешний возврат</label>
        <button type="button" className="btn primary" disabled={!confirmed} onClick={()=>void approve()}>Подтвердить возврат</button>
      </>}
    </fieldset>
    {error && <p role="alert" className="error-box">{error}</p>}
    {message && <p role="status">{message}</p>}
  </section>;
}

type PeriodReviewItem = {
  id: string; from_date: string; to_date: string; reason: string; created_at: string;
  snapshot: { period_close_preparation: { operational_reconciliation_blockers: string[] };
    posted_ledger_subtotals: { revenue_kgs: string; expense_cogs_kgs: string; contribution_kgs: string } };
};

function OwnerPeriodClosePanel({fromDate,toDate,onClosed}: {fromDate:string;toDate:string;onClosed:()=>void}) {
  const [reviews,setReviews] = useState<PeriodReviewItem[]>([]);
  const [selected,setSelected] = useState("");
  const [reason,setReason] = useState("");
  const [attested,setAttested] = useState(false);
  const [busy,setBusy] = useState(false);
  const [loaded,setLoaded] = useState(false);
  const [error,setError] = useState("");
  const [message,setMessage] = useState("");
  const action = useRef<{key:string;id:string}|null>(null);
  const busyRef = useRef(false);
  const base = "/core/api/v1/admin/finance/owner/accounting-journal";
  const review = reviews.find(r=>r.id===selected);
  const blockers = review?.snapshot?.period_close_preparation?.operational_reconciliation_blockers;
  async function request(path:string,payload?:unknown) {
    const res = await fetch(base+path,payload===undefined?{cache:"no-store"}:{
      method:"POST",cache:"no-store",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)
    });
    const body = await res.json().catch(()=>({}));
    if(!res.ok) {
      const code = body.detail?.code;
      const messages:Record<string,string> = {
        OWNER_PERIOD_INDEPENDENT_REVIEW_REQUIRED:"При нескольких активных собственниках закрытие требует другого OWNER, не создавшего сверку.",
        OWNER_PERIOD_RECONCILIATION_CHANGED:"Данные изменились или имеются расхождения. Создайте новую сверку.",
        PERIOD_NOT_ELAPSED:"Можно закрывать только завершившийся период.",
        OWNER_ACCOUNTING_POSTING_DISABLED:"Бухгалтерский журнал не активирован.",
        OWNER_PERIOD_CLOSE_CONFLICT:"Период уже закрыт или операция конфликтует с предыдущей."
      };
      throw new Error((typeof code==="string" && messages[code]) || (typeof code==="string"?code:"HTTP "+res.status));
    }
    return body;
  }
  async function refresh() {
    const body = await request("/period-reviews?"+new URLSearchParams({from_date:fromDate,to_date:toDate}));
    if(!Array.isArray(body.items)) throw new Error("Сервер не вернул список сверок");
    setReviews(body.items.filter((r:PeriodReviewItem)=>r.from_date===fromDate && r.to_date===toDate));
    setLoaded(true);
  }
  function identity(key:string) {
    if(action.current?.key!==key) action.current={key,id:crypto.randomUUID()};
    return action.current.id;
  }
  async function run(kind:"load"|"review"|"close") {
    if(busyRef.current) return;
    busyRef.current=true; setBusy(true);setError("");setMessage("");
    try {
      if(kind==="load") {await refresh();return;}
      const why=reason.trim().replace(/\s+/g," ");
      if(why.length<8 || why.length>500) throw new Error("Укажите причину от 8 до 500 символов");
      if(kind==="review") {
        const result=await request("/period-reviews",{id:identity(JSON.stringify([kind,fromDate,toDate,why])),from_date:fromDate,to_date:toDate,reason:why});
        setAttested(false);await refresh();setSelected(result.id);setMessage("Сверка сохранена. Проверьте расхождения перед закрытием.");
      } else {
        if(!review || !attested || !Array.isArray(blockers) || blockers.length!==0) throw new Error("Закрытие недоступно: требуется сверка без расхождений");
        const result=await request("/period-close",{id:identity(JSON.stringify([kind,review.id,why])),review_id:review.id,reason:why,document_completeness_attested:true});
        if(result.status!=="POSTED_LEDGER_CLOSED" || result.period_sealed!==true) throw new Error("Сервер не подтвердил закрытие");
        setMessage("Бухгалтерский журнал периода закрыт.");setAttested(false);onClosed();
      }
      action.current=null;
    } catch(e) {setError(e instanceof Error?e.message:"Ошибка операции");}
    finally {busyRef.current=false;setBusy(false);}
  }
  return <section className="finance-section" data-testid="owner-period-close-panel">
    <div className="section-head"><h2>Закрытие бухгалтерского периода</h2><span>{fromDate} — {toDate}</span></div>
    <p>Сохраните сверку, устраните расхождения и подтвердите полноту документов. Закрывается бухгалтерский журнал, не окончательная прибыль предприятия. Единственный активный OWNER может подтвердить свою сверку; при нескольких активных OWNER требуется независимое подтверждение.</p>
    <fieldset disabled={busy}>
      <label>Обоснование операции <textarea value={reason} maxLength={500} onChange={e=>{setReason(e.target.value);setAttested(false);}}/></label>
      <button type="button" className="btn" onClick={()=>void run("load")}>Загрузить сверки</button>
      <button type="button" className="btn" disabled={reason.trim().length<8} onClick={()=>void run("review")}>Создать сверку</button>
      {loaded && <label>Сохранённая сверка <select value={selected} onChange={e=>{setSelected(e.target.value);setAttested(false);}}>
        <option value="">Выберите сверку</option>
        {reviews.map(r=><option key={r.id} value={r.id}>{r.created_at} · {r.reason}</option>)}
      </select></label>}
      {review && <>
        <div className="finance-state-grid">
          <div><span>Выручка журнала</span><strong>{exactSom(review.snapshot?.posted_ledger_subtotals?.revenue_kgs)}</strong></div>
          <div><span>Расходы и себестоимость</span><strong>{exactSom(review.snapshot?.posted_ledger_subtotals?.expense_cogs_kgs)}</strong></div>
          <div><span>Результат журнала</span><strong>{exactSom(review.snapshot?.posted_ledger_subtotals?.contribution_kgs)}</strong></div>
        </div>
        {Array.isArray(blockers) ? (blockers.length ? <div role="alert">Расхождения: <ul>{blockers.map((b,i)=><li key={i}>{b}</li>)}</ul></div> : <p>По сохранённой сверке операционных расхождений нет. Сервер повторно проверит актуальные данные.</p>) : <p>Данные сверки недоступны.</p>}
        <label><input type="checkbox" checked={attested} disabled={!Array.isArray(blockers)||blockers.length!==0} onChange={e=>setAttested(e.target.checked)}/>Подтверждаю полноту первичных документов за период</label>
        <button type="button" className="btn primary" disabled={!attested||!Array.isArray(blockers)||blockers.length!==0||reason.trim().length<8} onClick={()=>void run("close")}>Закрыть журнал периода</button>
      </>}
    </fieldset>
    {error && <p role="alert" className="error-box">{error}</p>}
    {message && <p role="status">{message}</p>}
  </section>;
}

export default function HotelFinanceBoard() {
  const now = useMemo(() => new Date(), []);
  const [fromDate, setFromDate] = useState(() => dateOnly(monthStart(now)));
  const [toDate, setToDate] = useState(() => dateOnly(now));
  const [data, setData] = useState<FinanceResponse | null>(null);
  const [ledger, setLedger] = useState<LedgerCoverage | null>(null);
  const [recordedRefund, setRecordedRefund] = useState<{from: string; to: string; message: string} | null>(null);
  const loadSequence = useRef(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const sequence = ++loadSequence.current;
    setLoading(true);
    setError(null);
    setLedger(null);
    try {
      const summary = await readFinanceSummary(fromDate, toDate);
      if (sequence !== loadSequence.current) return;
      setData(summary);
      const result = summary.owner_ledger_period_coverage;
      if (summary.owner_accrual_readiness_snapshot && result?.scope === "PROPERTY_SCOPED_READ_ONLY_PERIOD_DIAGNOSTIC"
        && result.period?.from === summary.range.from && result.period?.to === summary.range.to
        && result.period_completeness_verified === false && result.recognized_profit_kgs === null
        && result.posted_ledger_subtotals && result.counts) setLedger(result);
    } catch (cause) {
      if (sequence === loadSequence.current) setError(cause instanceof Error ? cause.message : "Ошибка загрузки внутренних финансов");
    } finally {
      if (sequence === loadSequence.current) setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => { void load(); return () => { loadSequence.current++; }; }, [load]);

  const closedPeriod = data?.owner_accrual_readiness_snapshot && data.owner_ledger_closed_period?.status === 'POSTED_LEDGER_CLOSED' && data.owner_ledger_closed_period.period_sealed === true && data.owner_ledger_closed_period.scope === 'POSTED_LEDGER_ONLY' && data.owner_ledger_closed_period.from_date === fromDate && data.owner_ledger_closed_period.to_date === toDate ? data.owner_ledger_closed_period : null;
  const reportCurrent = Boolean(data && !loading && !error && data.range.from === fromDate && data.range.to === toDate);

  return <main className="work-shell hotel-finance-shell">
    <div className="work-head">
      <div>
        <p className="eyebrow">PMS · внутренний контроль</p>
        <h1>Финансы отеля</h1>
        <p className="subtitle">Платёжные факты, долги и исключения из Resort Core. Это внутренний операционный контроль, не бухгалтерский отчёт и не автоматический эквайринг.</p>
      </div>
      <button className="btn" onClick={load} disabled={loading}>{loading ? "Обновляю…" : "Обновить"}</button>
    </div>

    <section className="finance-notice">
      <strong>Предоплата и способ оплаты остаются решением OWNER / MANAGER.</strong>
      <span>Система хранит только явно записанные условия и подтверждённые факты Payment. AI/n8n не подтверждают оплату и не создают финансовые записи напрямую.</span>
    </section>

    <section className="finance-filters" aria-label="Период внутреннего отчёта">
      <label><span>С</span><input type="date" value={fromDate} onChange={(event) => { setRecordedRefund(null); setFromDate(event.target.value); }} /></label>
      <label><span>По</span><input type="date" value={toDate} onChange={(event) => { setRecordedRefund(null); setToDate(event.target.value); }} /></label>
      <button className="btn primary" onClick={load} disabled={loading}>Показать период</button>
      {reportCurrent && data && <small>Границы периода считаются по часовому поясу отеля: {data.range.timezone}</small>}
    </section>

    {error && <div className="error-box">{error}</div>}
    {loading && <div className="loading">Загрузка финансов…</div>}
    {data && <div hidden={!reportCurrent} style={{display: reportCurrent ? "contents" : "none"}}>
      {reportCurrent && ledger && data.owner_partial_refund_review_enabled === true && <>
        {recordedRefund && recordedRefund.from === fromDate && recordedRefund.to === toDate &&
          <p role="status">{recordedRefund.message}</p>}
        <PartialRefundPanel payments={data.recent_payments} readSummary={() => readFinanceSummary(fromDate, toDate)} clearRecorded={() => setRecordedRefund(null)}
          onRecorded={message => {
            setRecordedRefund({from: fromDate, to: toDate, message});
            void load();
          }}/>
      </>}
      {reportCurrent && ledger && data.owner_accrual_readiness_snapshot && !closedPeriod && <OwnerPeriodClosePanel key={fromDate+":"+toDate} fromDate={fromDate} toDate={toDate} onClosed={()=>void load()}/>}
      {data.owner_accrual_readiness_snapshot && <OwnerExpensesPanel fromDate={fromDate} toDate={toDate} onRecorded={()=>void load()}/>}
      <section className="finance-kpis">
        <article><span>Получено за период</span><strong>{money(data.period_payments.received_kgs)}</strong><small>{data.period_payments.received_count} записей Payment.status=RECEIVED</small></article>
        <article><span>Общий долг</span><strong>{money(data.receivables_snapshot.outstanding_kgs)}</strong><small>{data.receivables_snapshot.debtor_count} броней с остатком</small></article>
        <article><span>Долг после выезда</span><strong>{money(data.receivables_snapshot.checked_out_kgs)}</strong><small>{data.receivables_snapshot.checked_out_count} CHECKED_OUT</small></article>
        <article><span>Стоимость активных броней</span><strong>{money(data.active_reservations_snapshot.booked_total_kgs)}</strong><small>{data.active_reservations_snapshot.reservation_count} GUARANTEED / CHECKED_IN</small></article>
      </section>

      {ledger && data.owner_accrual_readiness_snapshot && ledger.period.from === data.range.from && ledger.period.to === data.range.to &&
        <section className="finance-split-grid" data-testid="owner-ledger-period-coverage">
          <article className="finance-section">
            <div className="section-head"><h2>OWNER · бухгалтерский журнал</h2><span>{closedPeriod ? 'Журнал периода закрыт' : 'Период не закрыт'}</span></div>
            {closedPeriod && <p className="finance-footnote">Закрытый журнал доступен только для просмотра. Для сверки другого периода выберите даты.</p>}
            {closedPeriod?.postings && <section aria-label="История проводок">
              <h3>История проводок</h3>
              {closedPeriod.postings.length === 0 ? <p>В этом периоде нет проводок.</p> : <ul>
                {closedPeriod.postings.map(posting => <li key={posting.id}>
                  <time dateTime={posting.accounting_date}>{posting.accounting_date}</time>
                  {" · "}<strong>{posting.action === "REVERSE" ? "Сторно" : "Проводка"}</strong>
                  <ul>{posting.lines.map(line => <li key={line.line_no}>
                    {line.account_code}{" · "}<span>{line.side === "DEBIT" ? "Дебет" : "Кредит"}</span>
                    {" · "}{exactSom(line.amount_kgs)}
                  </li>)}</ul>
                </li>)}
              </ul>}
            </section>}
            <div className="finance-state-grid">
              <div><span>Проведённая выручка</span><strong>{exactSom(ledger.posted_ledger_subtotals.revenue_kgs)}</strong></div>
              <div><span>Проведённые расходы и себестоимость</span><strong>{exactSom(ledger.posted_ledger_subtotals.expense_cogs_kgs)}</strong></div>
              <div><span>Промежуточный результат журнала</span><strong>{exactSom(ledger.posted_ledger_subtotals.contribution_kgs)}</strong></div>
              {closedPeriod && <>
                <div><span>Закрытая выручка журнала</span><strong>{exactSom(closedPeriod.closed_ledger_revenue_kgs)}</strong></div>
                <div><span>Закрытые расходы журнала</span><strong>{exactSom(closedPeriod.closed_ledger_expenses_kgs)}</strong></div>
                <div><span>Прибыль закрытого журнала</span><strong>{exactSom(closedPeriod.closed_ledger_profit_kgs)}</strong></div>
              </>}
              <div><span>Итоговая прибыль предприятия</span><strong>Требуется полная сверка</strong></div>
              {ledger.counts.partial_refund_verified_count !== undefined && <>
                <div><span>Фактические частичные возвраты</span><strong>{exactSom(String(ledger.counts.partial_refund_amount_kgs ?? 0))}</strong></div>
                <div><span>Возвраты, сверенные с выручкой</span><strong>{exactSom(String(ledger.counts.partial_refund_verified_amount_kgs ?? 0))}</strong></div>
                <div><span>Возвраты без бухгалтерской сверки</span><strong>{exactSom(String(ledger.counts.partial_refund_unverified_amount_kgs ?? 0))}</strong></div>
                <div><span>Сверено частичных возвратов</span><strong>{ledger.counts.partial_refund_verified_count} / {ledger.counts.partial_refund_event_count ?? "—"}</strong></div>
              </>}
            </div>
          </article>
          <article className="finance-section">
            <div className="section-head"><h2>OWNER · сверка периода</h2><span>Проверенные / ожидаемые</span></div>
            <div className="finance-state-grid">
              {([["Проживание","lodging"],["Ресторан","dining"],["Дополнительные услуги","other_service"],["Расходы","expense"],["Себестоимость","cogs"],["Возвраты","refund_payment"]] as const).map(([label,key]) =>
                <div key={key}><span>{label}</span><strong>{ledger.counts[key+"_verified"] ?? "—"} / {ledger.counts[key+"_expected"] ?? "—"}</strong></div>)}
              <div><span>Права на включённое питание</span><strong>{ledger.counts.package_entitlement_count ?? "—"}</strong></div>
              <div><span>Брони с включённым питанием</span><strong>{ledger.counts.package_related_reservation_count ?? "—"}</strong></div>
              <div><span>Связанные права на питание вне периода</span><strong>{ledger.counts.package_entitlement_outside_period_count ?? "—"}</strong></div>
              <div><span>Документы разбивки пакетов</span><strong>{ledger.counts.package_split_evidence_count ?? "—"}</strong></div>
              {ledger.counts.package_fully_reviewed_count !== undefined && <>
                <div><span>Полностью оказанное питание</span><strong>{ledger.counts.package_fully_reviewed_count}</strong></div>
                <div><span>Частично оказанное питание</span><strong>{ledger.counts.package_partially_delivered_count ?? "—"}</strong></div>
                <div><span>Питание без подтверждения</span><strong>{ledger.counts.package_unreviewed_entitlement_count ?? "—"}</strong></div>
                <div><span>Подтверждённые порции</span><strong>{ledger.counts.package_reviewed_portions_count ?? "—"}</strong></div>
                <div><span>Недопоставленные взрослые порции</span><strong>{ledger.counts.package_reviewed_missing_adult_portions ?? "—"}</strong></div>
                <div><span>Недопоставленные детские порции</span><strong>{ledger.counts.package_reviewed_missing_child_portions ?? "—"}</strong></div>
                <div><span>Порции без подтверждения</span><strong>{ledger.counts.package_unreviewed_portions_count ?? "—"}</strong></div>
                {Boolean(ledger.counts.package_partially_delivered_count) && <div><span>Перерасчёт частично оказанных услуг</span><strong>Требуется сверка</strong></div>}
              </>}
              {ledger.package_split_documented_candidates_kgs && (ledger.package_allocation_verified === false ||
                (ledger.package_allocation_verified === true && (ledger.counts.package_document_source_count ?? 0) > 0)) && <>
                <div><span>Разбивка пакетов: проживание</span><strong>{exactSom(ledger.package_split_documented_candidates_kgs.lodging)}</strong></div>
                <div><span>Разбивка пакетов: питание</span><strong>{exactSom(ledger.package_split_documented_candidates_kgs.dining)}</strong></div>
                <div><span>Разбивка пакетов: другие услуги</span><strong>{exactSom(ledger.package_split_documented_candidates_kgs.other)}</strong></div>
                {ledger.package_document_balance_kgs && <>
                  <div><span>Суммы пакетов совпали по документам</span><strong>{ledger.counts.package_document_balanced_count ?? "—"} / {ledger.counts.package_document_source_count ?? "—"}</strong></div>
                  {ledger.package_document_balance_kgs.documented_discount !== undefined &&
                    <div><span>Документированные скидки по пакетам до налогов</span><strong>{exactSom(ledger.package_document_balance_kgs.documented_discount)}</strong></div>}
                  <div><span>Не распределено до налогов</span><strong>{exactSom(ledger.package_document_balance_kgs.unclassified)}</strong></div>
                  <div><span>Превышение суммы пакетов</span><strong>{exactSom(ledger.package_document_balance_kgs.excess)}</strong></div>
                </>}
                <div><span>Распределение пакетной выручки</span><strong>{ledger.package_allocation_verified ? "Подтверждено" : "Требуется сверка"}</strong></div>
              </>}
              <div><span>Возвраты без подтверждённой даты</span><strong>{ledger.counts.refund_undated_count ?? "—"}</strong></div>
            </div>
          </article>
        </section>}

      {data.owner_supplier_stock_snapshot &&
        data.owner_supplier_stock_snapshot.financial_truth.recognized_profit_kgs === null &&
        data.owner_supplier_stock_snapshot.financial_truth.is_recognized_profit_complete === false &&
        data.owner_supplier_stock_snapshot.financial_truth.stock_receipts_are_expenses === false &&
        <section className="finance-split-grid" data-testid="owner-supplier-stock-reconciliation">
          <article className="finance-section">
            <div className="section-head">
              <h2>OWNER · склад и себестоимость</h2>
              <span>Снимок движений, не прибыль</span>
            </div>
            <div className="finance-state-grid">
              <div><span>Стоимость запасов</span>
                <strong>{exactSom(data.owner_supplier_stock_snapshot.inventory.real_book_inventory_value_kgs)}</strong>
                <small>По сохранённым поступлениям и списаниям</small></div>
              <div><span>Возвраты поставщикам</span>
                <strong>{exactSom(data.owner_supplier_stock_snapshot.supplier_documents.return_stock_carrying_cost_kgs)}</strong>
                <small>Складская стоимость выбытия</small></div>
              <div><span>Старые приходы — разница с накладными</span>
                <strong>{exactSom(data.owner_supplier_stock_snapshot.inventory.linked_source.legacy_invoice_vs_stock_cost_delta_kgs)}</strong>
                <small>Не исправляется и не списывается автоматически</small></div>
              <div><span>Состояние оценки</span><strong>
                {data.owner_supplier_stock_snapshot.inventory.valuation_status === "MOVEMENT_BASED"
                  ? "По движениям" : "Требуется сверка"}</strong></div>
            </div>
          </article>
          <article className="finance-section">
            <div className="section-head"><h2>OWNER · поставщики</h2>
              <span>Не клиентские платежи и не прибыль</span></div>
            <div className="finance-state-grid">
              <div><span>Накладные</span><strong>{exactSom(data.owner_supplier_stock_snapshot.supplier_documents.gross_obligations_kgs)}</strong></div>
              <div><span>Зарегистрированные оплаты</span><strong>{exactSom(data.owner_supplier_stock_snapshot.supplier_documents.manual_settlements_kgs)}</strong></div>
              <div><span>Кредитовые корректировки</span><strong>{exactSom(data.owner_supplier_stock_snapshot.supplier_documents.credit_notes_kgs)}</strong></div>
              <div><span>Неоплаченная задолженность</span><strong>{exactSom(data.owner_supplier_stock_snapshot.supplier_documents.outstanding_payables_kgs)}</strong></div>
              <div><span>Разница кредита и стоимости возврата</span><strong>{exactSom(data.owner_supplier_stock_snapshot.supplier_documents.return_credit_minus_stock_cost_kgs)}</strong></div>
            </div>
            {!!data.owner_supplier_stock_snapshot.supplier_documents.recent_settlements?.length && <>
              <h3>Последние оплаты поставщикам</h3>
              <ul>
                {data.owner_supplier_stock_snapshot.supplier_documents.recent_settlements.map((payment) => (
                  <li key={payment.id}>
                    {payment.paid_on} · {payment.supplier_name} · {payment.document_reference} · {exactSom(payment.amount_kgs)}
                  </li>
                ))}
              </ul>
            </>}
            <p className="finance-footnote">
              Прибыль не рассчитана. Сначала нужна сверка признанной выручки,
              хозяйственных расходов и корректировок себестоимости.
            </p>
          </article>
        </section>}

      {data.owner_accrual_readiness_snapshot &&
        data.owner_accrual_readiness_snapshot.recognition.recognized_revenue_kgs === null &&
        data.owner_accrual_readiness_snapshot.recognition.recognized_expenses_kgs === null &&
        data.owner_accrual_readiness_snapshot.recognition.recognized_profit_kgs === null &&
        data.owner_accrual_readiness_snapshot.recognition.completeness_verified === false &&
        <section className="finance-split-grid" data-testid="owner-accrual-readiness">
          <article className="finance-section">
            <div className="section-head"><h2>OWNER · доходы и расходы</h2>
              <span>Источники для сверки, не прибыль</span></div>
            <div className="finance-state-grid">
              <div><span>Проведённые обязательства</span>
                <strong>{exactSom(data.owner_accrual_readiness_snapshot.posted_owner_obligations.posted_total_kgs)}</strong></div>
              <div><span>Хозяйственные расходы (кандидаты)</span>
                <strong>{exactSom(data.owner_accrual_readiness_snapshot.posted_owner_obligations.non_stock_obligations_candidate_kgs)}</strong></div>
              <div><span>Требуется сверка с запасами</span>
                <strong>{exactSom(data.owner_accrual_readiness_snapshot.posted_owner_obligations.stock_overlap_review_kgs)}</strong></div>
              <div><span>Совпадения накладных и расходов</span>
                <strong>{data.owner_accrual_readiness_snapshot.posted_owner_obligations.matching_supplier_invoice_count}</strong></div>
            </div>
          </article>
          <article className="finance-section">
            <div className="section-head"><h2>OWNER · признание выручки</h2>
              <span>Подтверждения ещё нет</span></div>
            <div className="finance-state-grid">
              <div><span>Себестоимость приготовления</span>
                <strong>{exactSom(data.owner_accrual_readiness_snapshot.kitchen_cost_movements.production_cost_candidate_kgs)}</strong></div>
              <div><span>Потери кухни</span>
                <strong>{exactSom(data.owner_accrual_readiness_snapshot.kitchen_cost_movements.loss_cost_candidate_kgs)}</strong></div>
              {data.owner_accrual_readiness_snapshot.served_kitchen_cost_trace && <>
                <div data-testid="owner-served-kitchen-cost-candidate">
                  <span>Расчётная себестоимость поданных блюд</span>
                  <strong>{exactSom(data.owner_accrual_readiness_snapshot.served_kitchen_cost_trace.totals.proportional_served_cost_candidate_kgs)}</strong>
                  <small>Пропорциональная оценка по блюду и дате. Не бухгалтерская себестоимость.</small>
                </div>
                <div><span>Не распределённая себестоимость приготовления</span>
                  <strong>{exactSom(data.owner_accrual_readiness_snapshot.served_kitchen_cost_trace.totals.unallocated_production_cost_candidate_kgs)}</strong>
                  <small>Без назначения на обслуженные заказы; сверка не завершена.</small>
                </div>
                <div><span>Поданные порции без производства в тот же день</span>
                  <strong>{data.owner_accrual_readiness_snapshot.served_kitchen_cost_trace.totals.served_without_same_day_production_portions}</strong>
                  <small>Требуется проверить другие даты приготовления и склад.</small>
                </div>
                {data.owner_accrual_readiness_snapshot.served_kitchen_cost_trace.operator_attested_batch_links && <>
                  <div data-testid="owner-operator-batch-attributed-cost">
                    <span>Стоимость порций, привязанных к партии</span>
                    <strong>{exactSom(data.owner_accrual_readiness_snapshot.served_kitchen_cost_trace.operator_attested_batch_links.attributed_cost_kgs)}</strong>
                    <small>Партии указаны сотрудником; не бухгалтерская проводка прибыли.</small>
                  </div>
                  <div>
                    <span>Порции без привязки к партии</span>
                    <strong>{data.owner_accrual_readiness_snapshot.served_kitchen_cost_trace.operator_attested_batch_links.unattributed_served_portions}</strong>
                    <small>Для полного учёта требуется распределить все поданные порции.</small>
                  </div>
                </>}
              </>}
              <div><span>Обслуженные заказы (не выручка)</span>
                <strong>{exactSom(data.owner_accrual_readiness_snapshot.revenue_source_candidates.served_dining_face_value_kgs)}</strong></div>
              <div><span>Брони после выезда (не выручка)</span>
                <strong>{exactSom(data.owner_accrual_readiness_snapshot.revenue_source_candidates.checked_out_booked_total_kgs)}</strong></div>
              <div><span>Подтверждённые ночи проживания (оценка)</span>
                <strong>{exactSom(data.owner_accrual_readiness_snapshot.delivered_revenue_sources.accommodation.allocated_booking_face_value_kgs)}</strong>
                <small>{data.owner_accrual_readiness_snapshot.delivered_revenue_sources.accommodation.delivered_booked_nights_count} ночей; {data.owner_accrual_readiness_snapshot.delivered_revenue_sources.accommodation.excluded_reservations_count} броней требуют сверки</small></div>
              <div><span>Обслуженные ресторанные заказы со сверенным folio</span>
                <strong>{exactSom(data.owner_accrual_readiness_snapshot.delivered_revenue_sources.dining.single_source_folio_linked_candidate_kgs)}</strong>
                <small>{data.owner_accrual_readiness_snapshot.delivered_revenue_sources.dining.excluded_orders_count} заказов требуют сверки; folio не суммируется повторно</small></div>
              <div><span>Подтверждённые источники (не бухгалтерская выручка)</span>
                <strong>{exactSom(data.owner_accrual_readiness_snapshot.source_approval_journal.active_source_face_value_kgs)}</strong>
                <small>{data.owner_accrual_readiness_snapshot.source_approval_journal.approval_events_count} утверждений; {data.owner_accrual_readiness_snapshot.source_approval_journal.reversal_events_count} отмен</small>
              </div>
              <div><span>Действующие подтверждённые источники</span>
                <strong>{data.owner_accrual_readiness_snapshot.source_approval_journal.active_room_nights_count} ночей · {data.owner_accrual_readiness_snapshot.source_approval_journal.active_served_dining_count} заказов</strong>
                <small>Это журнал подтверждений, а не проводки признанной выручки.</small></div>

              <div><span>Документальные корректировки (без признания выручки)</span>
                <strong>{data.owner_accrual_readiness_snapshot.documented_source_corrections.recorded_corrections_count} записей</strong>
                <small>{data.owner_accrual_readiness_snapshot.documented_source_corrections.reversed_corrections_count} отмен; {data.owner_accrual_readiness_snapshot.documented_source_corrections.server_verified_document_bytes_count} файлов проверены по SHA-256; {data.owner_accrual_readiness_snapshot.documented_source_corrections.missing_document_bytes_count} отсутствуют; подлинность издателя не подтверждена</small></div>
              <div><span>Скидки · отмены</span>
                <strong>{exactSom(data.owner_accrual_readiness_snapshot.documented_source_corrections.active_by_kind_kgs.DISCOUNT)} · {exactSom(data.owner_accrual_readiness_snapshot.documented_source_corrections.active_by_kind_kgs.CANCELLATION)}</strong></div>
              <div><span>Пакеты · налоговая составляющая</span>
                <strong>{exactSom(data.owner_accrual_readiness_snapshot.documented_source_corrections.active_by_kind_kgs.PACKAGE_SPLIT)} · {exactSom(data.owner_accrual_readiness_snapshot.documented_source_corrections.active_by_kind_kgs.TAX_COMPONENT)}</strong></div>
              <div><span>Возвраты (денежные документы, не выручка)</span>
                <strong>{exactSom(data.owner_accrual_readiness_snapshot.documented_source_corrections.active_by_kind_kgs.REFUND)}</strong></div>

            </div>
            <p className="finance-footnote">Прибыль недоступна: нет принятого журнала признания доходов и всех затрат.</p>
          </article>
        </section>}

      <section className="finance-split-grid">
        <article className="finance-section">
          <div className="section-head"><h2>Дебиторская задолженность</h2><span>Текущий снимок Core</span></div>
          <div className="finance-state-grid">
            <div><span>До заезда</span><strong>{money(data.receivables_snapshot.pre_arrival_kgs)}</strong><small>{data.receivables_snapshot.pre_arrival_count} броней</small></div>
            <div><span>Проживают</span><strong>{money(data.receivables_snapshot.in_house_kgs)}</strong><small>{data.receivables_snapshot.in_house_count} броней</small></div>
            <div><span>После выезда</span><strong>{money(data.receivables_snapshot.checked_out_kgs)}</strong><small>{data.receivables_snapshot.checked_out_count} броней</small></div>
            <div><span>Всего</span><strong>{money(data.receivables_snapshot.outstanding_kgs)}</strong><small>{data.receivables_snapshot.debtor_count} должников</small></div>
          </div>
        </article>

        <article className="finance-section">
          <div className="section-head"><h2>Финансовые исключения</h2><span>Требуют проверки менеджера</span></div>
          <div className="finance-state-grid">
            <div><span>Переплаты</span><strong>{data.finance_exceptions.snapshot.overpaid_count}</strong><small>{money(data.finance_exceptions.snapshot.overpaid_kgs)}</small></div>
            <div><span>Отменённые с оплатой</span><strong>{data.finance_exceptions.snapshot.cancelled_with_received_count}</strong><small>{money(data.finance_exceptions.snapshot.cancelled_with_received_kgs)}</small></div>
            <div><span>Awaiting payment</span><strong>{data.awaiting_prepayment_snapshot.request_count}</strong><small>{money(data.awaiting_prepayment_snapshot.remaining_kgs)} осталось</small></div>
            <div><span>Refunded all-time</span><strong>{data.refunded_snapshot_all_time.payment_count}</strong><small>{money(data.refunded_snapshot_all_time.amount_kgs)}</small></div>
          </div>
        </article>
      </section>

      <section className="finance-section">
        <div className="section-head"><h2>Должники</h2><span>GUARANTEED / CHECKED_IN / CHECKED_OUT · остаток &gt; 0</span></div>
        <div className="transaction-table-wrap">
          <table className="transaction-table">
            <thead><tr><th>Стадия</th><th>Гость / бронь</th><th>Номер</th><th>Проживание</th><th>Стоимость</th><th>Получено</th><th>Остаток</th></tr></thead>
            <tbody>
              {data.debtors.length === 0 ? <tr><td colSpan={7}>Должников по сохранённым фактам нет.</td></tr> : data.debtors.map((item) => <tr key={item.reservation_id}>
                <td><strong>{balanceLabel[item.balance_stage] || item.balance_stage}</strong><small>{reservationStatusLabel[item.status] || item.status}</small></td>
                <td><strong>{item.guest_name || "—"}</strong><small>{item.booking_number}{item.guest_phone ? ` · ${item.guest_phone}` : ""}</small></td>
                <td>{item.room_code || "—"}</td>
                <td>{item.check_in} → {item.check_out}</td>
                <td>{money(item.total_kgs)}</td>
                <td>{money(item.received_kgs)}</td>
                <td><strong>{money(item.remaining_kgs)}</strong></td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </section>

      {(data.finance_exceptions.overpaid_reservations.length > 0 || data.finance_exceptions.cancelled_with_received.length > 0) && <section className="finance-section">
        <div className="section-head"><h2>Разбор исключений</h2><span>Не исправляется автоматически</span></div>
        <div className="transaction-table-wrap">
          <table className="transaction-table">
            <thead><tr><th>Тип</th><th>Гость / бронь</th><th>Статус</th><th>Стоимость</th><th>Получено</th><th>Разница</th></tr></thead>
            <tbody>
              {data.finance_exceptions.overpaid_reservations.map((item) => <tr key={`over-${item.reservation_id}`}>
                <td><strong>Переплата</strong></td><td>{item.guest_name || "—"}<small>{item.booking_number}</small></td><td>{item.status}</td><td>{money(item.total_kgs)}</td><td>{money(item.received_kgs)}</td><td><strong>+{money(item.overpaid_kgs)}</strong></td>
              </tr>)}
              {data.finance_exceptions.cancelled_with_received.map((item) => <tr key={`cancel-${item.reservation_id}`}>
                <td><strong>Отменена с оплатой</strong></td><td>{item.guest_name || "—"}<small>{item.booking_number}</small></td><td>{item.status}</td><td>{money(item.total_kgs)}</td><td>{money(item.received_kgs)}</td><td><strong>{money(item.received_kgs)} к сверке</strong></td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </section>}

      <section className="finance-split-grid">
        <article className="finance-section">
          <div className="section-head"><h2>Способы оплаты</h2><span>{fromDate} → {toDate}</span></div>
          <div className="finance-method-list">
            {data.received_by_method.length === 0 ? <p className="finance-empty">За период подтверждённых оплат нет.</p> : data.received_by_method.map((item) => <div key={item.method}><strong>{item.method}</strong><span>{item.payment_count} операций</span><b>{money(item.amount_kgs)}</b></div>)}
          </div>
        </article>

        <article className="finance-section">
          <div className="section-head"><h2>Состояние записей</h2><span>Выбранный период</span></div>
          <div className="finance-state-grid">
            <div><span>Получено</span><strong>{data.period_payments.received_count}</strong></div>
            <div><span>Pending</span><strong>{data.period_payments.pending_created_count}</strong></div>
            <div><span>Failed</span><strong>{data.period_payments.failed_count}</strong></div>
            <div><span>Cancelled</span><strong>{data.period_payments.cancelled_count}</strong></div>
          </div>
          <div className="finance-footnote">Refunded: {money(data.refunded_snapshot_all_time.amount_kgs)} · {data.refunded_snapshot_all_time.payment_count} записей за всё время. Отдельного нормализованного refund timestamp в текущей модели нет.</div>
        </article>
      </section>

      <section className="finance-section">
        <div className="section-head"><h2>Получено по локальным дням</h2><span>{data.received_by_day.length} дней с оплатами</span></div>
        <div className="finance-day-list">
          {data.received_by_day.length === 0 ? <p className="finance-empty">За выбранный период данных нет.</p> : data.received_by_day.map((item) => <div key={item.local_date}><span>{item.local_date}</span><b>{money(item.amount_kgs)}</b><small>{item.payment_count} операций</small></div>)}
        </div>
      </section>

      <section className="finance-section">
        <div className="section-head"><h2>Последние записи оплат</h2><span>До 100 последних записей Core</span></div>
        <div className="transaction-table-wrap">
          <table className="transaction-table">
            <thead><tr><th>Дата</th><th>Гость / бронь</th><th>Сумма</th><th>Способ</th><th>Статус</th><th>Ссылка / комментарий</th></tr></thead>
            <tbody>
              {data.recent_payments.length === 0 ? <tr><td colSpan={6}>Записей оплаты пока нет.</td></tr> : data.recent_payments.map((item) => <tr key={item.id}>
                <td>{item.paid_at || item.created_at}</td>
                <td><strong>{item.guest_name || "—"}</strong><small>{item.booking_number || (item.request_id ? `Request ${item.request_id.slice(0, 8)}…` : "—")}</small></td>
                <td><strong>{money(item.amount_kgs)}</strong>{typeof item.refunded_kgs === "number" && item.refunded_kgs > 0 && <small>Возвращено: {money(item.refunded_kgs)} · Остаток: {typeof item.remaining_received_kgs === "number" ? money(item.remaining_received_kgs) : "—"}</small>}
                  {item.refund_history && item.refund_history.length > 0 && <ul aria-label="История возвратов">
                    {item.refund_history.map((refund, index) => <li key={index}>
                      <time dateTime={refund.refunded_at}>{refund.refunded_at}</time> · {exactSom(refund.amount_kgs)} · {refund.status === "RECORDED" ? "Зафиксирован" : "—"}
                    </li>)}
                  </ul>}
                </td>
                <td>{item.method || "—"}<small>{item.provider || ""}</small></td>
                <td><span className={`tx-status ${item.status}`}>{item.status}</span></td>
                <td>{item.external_ref || item.note || "—"}{item.external_ref && item.note ? <small>{item.note}</small> : null}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </section>
    </div>}
  </main>;
}
