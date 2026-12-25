"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import styles from "./ReservationFolioPanel.module.css";

type Charge = { id: string; source_type: string; code: string; description: string; amount_kgs: number; status: string; service_date?: string | null; created_at: string };
type Payment = { id: string; amount_kgs: number; method: string; status: string; provider?: string | null; external_ref?: string | null; paid_at?: string | null; recorded_at: string; metadata?: Record<string, unknown> | null };
type Folio = {
  totals: { accommodation_kgs: number; extras_kgs: number; grand_total_kgs: number; paid_kgs: number; remaining_kgs: number; overpaid_kgs: number };
  charges: Charge[];
  payments: Payment[];
};

type AcquiringReadiness = { booking_number:string; total_kgs:number; paid_kgs:number; remaining_kgs:number; remaining_tyiyn:number; provider_connected:boolean; acquiring_status:string; payment_link:null; payment_collection_eligible:boolean };
type CancellationFinanceReview = { booking_number: string; status: string; received_kgs: number; already_refunded_kgs: number; pending_kgs: number; payment_count: number; open_folio_charge_count: number; open_folio_charge_kgs: number; has_stay_history: boolean; requires_manual_review: boolean; unpaid_cancel_path_eligible: boolean; refund_executed: false; refund_available: false }; 
type AuthMe = { role?: string | null };
type RuntimeCapabilities = {
  profile?: string;
  capabilities?: {
    payment_operations?: boolean;
    service_point_qr?: boolean;
    mkassa?: boolean;
  };
};

const CHARGE_STATUS_LABELS: Record<string, string> = { OPEN: "Открыто", WAIVED: "Списано", VOID: "Аннулировано" };
const PAYMENT_STATUS_LABELS: Record<string, string> = { PAID: "Оплачено", RECEIVED: "Оплачено", PENDING: "Ожидает", FAILED: "Ошибка", REFUNDED: "Возвращено" };

const METHODS = [
  ["CASH", "Наличные"],
  ["CARD_POS", "Карта / POS"],
  ["BANK_TRANSFER", "Банковский перевод"],
  ["OTHER", "Другое"],
] as const;

const money = (value: number) => `${new Intl.NumberFormat("ru-RU").format(value)} сом`;

function nowLocalInput() {
  const value = new Date();
  const shifted = new Date(value.getTime() - value.getTimezoneOffset() * 60000);
  return shifted.toISOString().slice(0, 16);
}

async function api(path: string, init?: RequestInit) {
  const response = await fetch(path, { cache: "no-store", ...init });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(typeof body?.detail === "string" ? body.detail : body?.detail?.message || body?.detail?.code || "Ошибка MARINA SMART");
  return body;
}

export default function ReservationFolioPanel({ reservationId, onChanged }: { reservationId: string; onChanged?: () => void | Promise<void> }) {
  const [folio, setFolio] = useState<Folio | null>(null);
  const [acquiring, setAcquiring] = useState<AcquiringReadiness | null>(null);
  const [acquiringBusy, setAcquiringBusy] = useState(false);
  const [cancelReview, setCancelReview] = useState<CancellationFinanceReview | null>(null);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [viewerRole, setViewerRole] = useState<string | null>(null);
  const [launchProfile, setLaunchProfile] = useState<string>("FULL");
  const [paymentOperationsEnabled, setPaymentOperationsEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("CASH");
  const [paidAt, setPaidAt] = useState(nowLocalInput());
  const [externalRef, setExternalRef] = useState("");
  const [note, setNote] = useState("");

  const [chargeCode, setChargeCode] = useState("EXTRA_SERVICE");
  const [chargeDescription, setChargeDescription] = useState("");
  const [chargeAmount, setChargeAmount] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const body = await api(`/core/api/v1/admin/folio/reservations/${reservationId}`);
      setFolio(body as Folio);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось загрузить folio гостя");
    } finally {
      setLoading(false);
    }
  }, [reservationId]);
  useEffect(() => { setAcquiring(null); setCancelReview(null); }, [reservationId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/core/api/v1/auth/me", { cache: "no-store" }).then(async (response) => response.ok ? await response.json() as AuthMe : null),
      fetch("/core/api/v1/runtime/capabilities", { cache: "no-store" }).then(async (response) => response.ok ? await response.json() as RuntimeCapabilities : null),
    ])
      .then(([auth, runtime]) => {
        if (!active) return;
        setViewerRole(auth?.role || null);
        setLaunchProfile(runtime?.profile || "FULL");
        setPaymentOperationsEnabled(runtime?.capabilities?.payment_operations !== false);
      })
      .catch(() => {
        if (!active) return;
        setViewerRole(null);
        setPaymentOperationsEnabled(false);
      });
    return () => { active = false; };
  }, []);

  const canManagePayments = paymentOperationsEnabled && (viewerRole === "OWNER" || viewerRole === "MANAGER");
  const canCloseCharges = viewerRole === "OWNER" || viewerRole === "MANAGER";

  async function checkAcquiringReadiness() {
    setAcquiringBusy(true); setError(null);
    try {
      const readiness = await api(`/core/api/v1/admin/booking/reservations/${reservationId}/acquiring-readiness`) as AcquiringReadiness;
      setAcquiring(readiness);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось проверить онлайн-оплату");
    } finally { setAcquiringBusy(false); }
  }

  async function checkCancellationFinance() {
    if (!canManagePayments) return;
    setReviewBusy(true); setError(null);
    try {
      const result = await api(`/core/api/v1/admin/booking/reservations/${reservationId}/cancellation-finance-review`) as CancellationFinanceReview;
      setCancelReview(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось проверить оплаченные обязательства");
    } finally {
      setReviewBusy(false);
    }
  }

  async function recordPayment(event: FormEvent) {
    event.preventDefault();
    if (!canManagePayments) return;
    const amountKgs = Number(amount);
    if (!Number.isFinite(amountKgs) || amountKgs <= 0) return;
    const outstanding = Math.max(0, folio?.totals.remaining_kgs ?? 0);
    if (Math.round(amountKgs) > outstanding) {
      setError(`Payment exceeds remaining balance (${money(outstanding)}). Overpayment is not allowed.`);
      return;
    }
    if (outstanding === 0) {
      setError("No remaining balance. A new payment cannot be recorded.");
      return;
    }
    setBusy("payment"); setError(null); setNotice(null);
    try {
      await api(`/core/api/v1/admin/booking/reservations/${reservationId}/payments`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          amount_kgs: Math.round(amountKgs),
          method,
          paid_at: paidAt ? new Date(paidAt).toISOString() : null,
          external_ref: externalRef.trim() || null,
          note: note.trim() || null,
          idempotency_key: `pms-${reservationId}-${crypto.randomUUID()}`,
        }),
      });
      setNotice("Оплата принята и записана. Фактическое время и время внесения сохранены отдельно.");
      setAmount(""); setExternalRef(""); setNote(""); setPaidAt(nowLocalInput());
      await load();
      await onChanged?.();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось записать оплату");
    } finally { setBusy(null); }
  }

  async function createCharge(event: FormEvent) {
    event.preventDefault();
    const amountKgs = Number(chargeAmount);
    if (!chargeDescription.trim() || !Number.isFinite(amountKgs) || amountKgs <= 0) return;
    setBusy("charge"); setError(null); setNotice(null);
    try {
      const result: { folio: Folio } = await api(`/core/api/v1/admin/folio/reservations/${reservationId}/charges`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: chargeCode, description: chargeDescription.trim(), amount_kgs: Math.round(amountKgs), notes: null }),
      });
      setChargeDescription(""); setChargeAmount("");
      setNotice("Начисление добавлено в folio. Это задолженность, а не подтверждение получения денег.");
      setFolio(result.folio);
      await onChanged?.();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Не удалось добавить начисление"); }
    finally { setBusy(null); }
  }

  async function closeCharge(charge: Charge, status: "WAIVED" | "VOID") {
    if (!canCloseCharges) return;
    const reason = window.prompt(status === "WAIVED" ? "Причина списания/комплимента:" : "Причина аннулирования начисления:");
    if (!reason?.trim()) return;
    setBusy(charge.id); setError(null); setNotice(null);
    try {
      await api(`/core/api/v1/admin/folio/charges/${charge.id}`, {
        method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status, reason: reason.trim() }),
      });
      setNotice(status === "WAIVED" ? "Начисление списано решением менеджера." : "Начисление аннулировано.");
      await load();
      await onChanged?.();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Не удалось изменить начисление"); }
    finally { setBusy(null); }
  }

  return <section className={styles.shell}>
    <div className={styles.head}><div><small>Счёт гостя · MARINA SMART</small><h3>Финансы гостя</h3><p>Проживание + дополнительные услуги = общий счёт. Оплата фиксируется только после фактического получения денег.</p></div><button onClick={() => void load()} disabled={loading}>↻ Обновить</button></div>
    {error && <div className={styles.error}>{error}</div>}{notice && <div className={styles.notice}>{notice}</div>}

    <div className={styles.totals}>
      <div><span>Проживание</span><strong>{loading || !folio ? "…" : money(folio.totals.accommodation_kgs)}</strong></div>
      <div><span>Доп. услуги</span><strong>{loading || !folio ? "…" : money(folio.totals.extras_kgs)}</strong></div>
      <div><span>Общий счёт</span><strong>{loading || !folio ? "…" : money(folio.totals.grand_total_kgs)}</strong></div>
      <div><span>Оплачено</span><strong>{loading || !folio ? "…" : money(folio.totals.paid_kgs)}</strong></div>
      <div className={folio?.totals.remaining_kgs ? styles.due : styles.ok}><span>Остаток</span><strong>{loading || !folio ? "…" : money(folio.totals.remaining_kgs)}</strong>{Boolean(folio?.totals.overpaid_kgs) && <small>Переплата {money(folio!.totals.overpaid_kgs)}</small>}</div>
    </div>

    {canManagePayments && <section className={styles.card} aria-label="Подготовка онлайн-оплаты" style={{margin:"16px 0"}}>
      <h4>Онлайн-оплата бронирования · подготовка</h4>
      <p>Проверьте остаток именно за проживание по данным PMS. Услуги отображаются отдельно в общем счёте. Банковский эквайринг пока не подключён: ссылка не создаётся и деньги не списываются.</p>
      <button type="button" disabled={acquiringBusy} onClick={() => void checkAcquiringReadiness()}>{acquiringBusy?"Проверяем…":"Проверить готовность оплаты"}</button>
      {acquiring && <p role="status">Бронь {acquiring.booking_number}: стоимость проживания {money(acquiring.total_kgs)}, оплачено {money(acquiring.paid_kgs)}, остаток {money(acquiring.remaining_kgs)}. Провайдер: не подключён. {acquiring.payment_collection_eligible ? "Можно готовить эквайринг после заключения договора с банком." : "Запрос новой оплаты недоступен для текущего состояния брони."}</p>}
    </section>}
    {canManagePayments && <section className={styles.card} aria-label="Проверка финансов перед отменой" style={{margin:"16px 0"}}>
      <h4>Отмена бронирования · финансовая проверка</h4>
      <p>Перед отменой с оплатами проверьте начисления и журнал платежей. Эта проверка ничего не отменяет и не возвращает деньги.</p>
      <button type="button" disabled={reviewBusy} onClick={() => void checkCancellationFinance()}>{reviewBusy ? "Проверяем…" : "Проверить финансовые обязательства"}</button>
      {cancelReview && <div role="status">
        <p>Бронь {cancelReview.booking_number} · {cancelReview.status}. Записано полученных средств: {money(cancelReview.received_kgs)}. Платежей: {cancelReview.payment_count}.</p>
        <p>Платежи со статусом «возвращено» (только данные PMS, не подтверждение банка): {money(cancelReview.already_refunded_kgs)}. В ожидании: {money(cancelReview.pending_kgs)}.</p>
        <p>Открытые начисления: {cancelReview.open_folio_charge_count} на {money(cancelReview.open_folio_charge_kgs)}. История проживания: {cancelReview.has_stay_history ? "есть" : "нет"}.</p>
        <p><strong>{cancelReview.requires_manual_review ? "Требуется ручная финансовая сверка. Отмена и возврат автоматически недоступны." : cancelReview.unpaid_cancel_path_eligible ? "Финансовых препятствий для обычной неоплаченной отмены не обнаружено." : "Нужна дополнительная проверка статуса брони."}</strong></p>
      </div>}
    </section>}
    <div className={styles.grid}>
      {canManagePayments ? <form className={styles.card} onSubmit={recordPayment}>
        <div className={styles.cardHead}><div><small>Касса / менеджер</small><h4>Принять оплату</h4></div></div>
        <div className={styles.two}><label>Сумма, сом<input type="number" min="1" step="1" value={amount} onChange={(e) => setAmount(e.target.value)} required /></label><label>Способ<select value={method} onChange={(e) => setMethod(e.target.value)}>{METHODS.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label></div>
        <label>Фактическое время оплаты<input type="datetime-local" value={paidAt} onChange={(e) => setPaidAt(e.target.value)} required /></label>
        <div className={styles.two}><label>Чек / транзакция<input value={externalRef} maxLength={180} onChange={(e) => setExternalRef(e.target.value)} placeholder="необязательно" /></label><label>Комментарий<input value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="необязательно" /></label></div>
        <button className={styles.primary} disabled={busy === "payment"}>{busy === "payment" ? "Записываю…" : "Принять оплату"}</button>
      </form> : <div className={styles.card}>
        <div className={styles.cardHead}><div><small>{paymentOperationsEnabled ? "Финансовые права" : launchProfile}</small><h4>{paymentOperationsEnabled ? "Оплаты — только просмотр" : "Оплаты временно отключены"}</h4></div></div>
        <p className={styles.hint}>{paymentOperationsEnabled ? "Ресепшен видит историю и остаток. Запись факта получения денег доступна OWNER / MANAGER." : "По текущему плану QR, касса и запись новых оплат не подключаются. Существующая финансовая история остаётся доступна для просмотра; остальные функции PMS продолжают работать."}</p>
      </div>}

      <form className={styles.card} onSubmit={createCharge}>
        <div className={styles.cardHead}><div><small>Дополнительные услуги</small><h4>Добавить начисление</h4></div></div>
        <div className={styles.two}><label>Код<select value={chargeCode} onChange={(e) => setChargeCode(e.target.value)}><option value="EXTRA_SERVICE">Доп. услуга</option><option value="DINING">Питание</option><option value="TRANSFER">Трансфер</option><option value="HOUSEKEEPING">Уборка</option><option value="LINEN">Бельё</option><option value="OTHER">Другое</option></select></label><label>Сумма, сом<input type="number" min="1" step="1" value={chargeAmount} onChange={(e) => setChargeAmount(e.target.value)} required /></label></div>
        <label>Описание<input value={chargeDescription} maxLength={500} onChange={(e) => setChargeDescription(e.target.value)} placeholder="Например: дополнительная уборка" required /></label>
        <button disabled={busy === "charge"}>{busy === "charge" ? "Добавляю…" : "Добавить в folio"}</button>
        <p className={styles.hint}>Начисление увеличивает долг гостя, но не считается оплатой.</p>
      </form>
    </div>

    <div className={styles.history}>
      <section><h4>Начисления · {folio?.charges.length ?? 0}</h4>{!folio?.charges.length ? <p>Дополнительных начислений нет.</p> : folio.charges.map((charge) => <div key={charge.id} data-status={charge.status}><span><strong>{charge.description}</strong><small>{charge.code} · {charge.source_type} · {charge.service_date || charge.created_at}</small></span><b>{money(charge.amount_kgs)}</b><em>{CHARGE_STATUS_LABELS[charge.status] || charge.status}</em>{charge.status === "OPEN" && canCloseCharges && <span className={styles.rowActions}><button disabled={busy === charge.id} onClick={() => void closeCharge(charge, "WAIVED")}>Списать</button><button disabled={busy === charge.id} onClick={() => void closeCharge(charge, "VOID")}>Аннулировать</button></span>}</div>)}</section>
      <section><h4>История оплат · {folio?.payments.length ?? 0}</h4>{!folio?.payments.length ? <p>Оплат пока нет.</p> : [...folio.payments].reverse().map((payment) => <div key={payment.id}><span><strong>{METHODS.find(([value]) => value === payment.method)?.[1] || payment.method}</strong><small>Оплачено: {payment.paid_at || "—"}<br />Внесено в PMS: {payment.recorded_at}</small></span><b>{money(payment.amount_kgs)}</b><em>{PAYMENT_STATUS_LABELS[payment.status] || payment.status}</em></div>)}</section>
    </div>
  </section>;
}