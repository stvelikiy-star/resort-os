"use client";

import { FormEvent, useEffect, useState } from "react";

type Rules = {
  prepayment_type: "NOT_SET" | "FIRST_NIGHT" | "PERCENT" | "FIXED" | "NONE";
  prepayment_value: number;
  prepayment_deadline_hours: number | null;
  free_cancellation_days: number | null;
  late_cancellation_penalty: string;
  no_show_policy: string;
  children_policy: string;
  extra_bed_policy: string;
  pets_policy: string;
  smoking_policy: string;
  early_checkin_policy: string;
  late_checkout_policy: string;
  included_services: string;
  additional_information: string;
  hotel_short_description: string;
  location_address: string;
  location_directions: string;
  official_website: string;
  official_contact: string;
  reception_hours: string;
  checkin_instructions: string;
  checkout_instructions: string;
  meal_policy: string;
  restaurant_info: string;
  parking_policy: string;
  wifi_info: string;
  pool_spa_policy: string;
  transfer_transport: string;
  nearby_attractions: string;
  accessibility_policy: string;
  payment_methods_info: string;
  quiet_hours_policy: string;
  booking_contact_policy: string;
  ai_faq: string;
  ai_escalation_policy: string;
  review_google_url: string;
  review_2gis_url: string;
  review_yandex_url: string;
  room_descriptions: string;
  rate_information: string;
  facilities_information: string;
  activities_information: string;
  extra_services_information: string;
  event_information: string;
  offers_information: string;
  media_information: string;
  public_contact_information: string;
  map_information: string;
  hotel_story: string;
  public_marketing_information: string;
  booking_information: string;
  ai_guest_service_information: string;
};
type Catalog = { availability_verified: boolean; truncated: boolean; room_types: {code:string;name:string;adults:number;children:number;area:string|null}[]; rates: {room_code:string;label:string;valid_from:string;valid_to:string;price:string;currency:string;meal:string}[] };
type State = { property_name: string; version: number; rules: Rules; updated_at: string | null };
type Topic = { title: string; explanation: string; fields: { key: keyof Rules; label: string; hint: string; rows?: number }[] };
const topics: Topic[] = [
  { title: "01 · О гостинице и контактах", explanation: "Только достоверные сведения, которые MARINA AI сможет сообщить гостю.", fields: [
    { key: "hotel_short_description", label: "Как представить гостиницу гостю", hint: "Что это за отель, главные преимущества, для кого подходит" },
    { key: "location_address", label: "Полный адрес", hint: "Кыргызстан, город, улица, дом" },
    { key: "location_directions", label: "Как добраться", hint: "Ориентиры, подъезд, вход, схема маршрута", rows: 3 },
    { key: "official_website", label: "Официальный сайт", hint: "https://..." },
    { key: "official_contact", label: "Телефон / WhatsApp для гостей", hint: "Публикуемый контакт гостиницы" },
    { key: "reception_hours", label: "Время работы ресепшена", hint: "Круглосуточно или конкретный график" },
    { key: "nearby_attractions", label: "Что рядом с гостиницей", hint: "Пляж, транспорт, достопримечательности", rows: 3 },
  ] },
  { title: "02 · Заезд и правила проживания", explanation: "Условия, которые сотрудник и MARINA AI объясняют перед заселением.", fields: [
    { key: "checkin_instructions", label: "Порядок заселения", hint: "Куда подойти, какие условия выполнить (без персональных документов гостя)" },
    { key: "checkout_instructions", label: "Порядок выезда", hint: "Ключи, осмотр, возврат депозита при наличии правил" },
    { key: "children_policy", label: "Дети", hint: "Возраст, проживание, ограничения" },
    { key: "extra_bed_policy", label: "Дополнительное место", hint: "Наличие, тариф, порядок согласования" },
    { key: "pets_policy", label: "Животные", hint: "Разрешены ли, условия" },
    { key: "smoking_policy", label: "Курение", hint: "Где разрешено и запрещено" },
    { key: "quiet_hours_policy", label: "Тихие часы", hint: "Например, с 23:00 до 08:00" },
    { key: "early_checkin_policy", label: "Ранний заезд", hint: "Условия и возможные доплаты" },
    { key: "late_checkout_policy", label: "Поздний выезд", hint: "Условия и возможные доплаты" },
    { key: "accessibility_policy", label: "Доступность и особые условия", hint: "Лифт, пандусы, ограничения без неподтверждённых обещаний" },
  ] },
  { title: "03 · Питание и услуги", explanation: "Что включено, что оплачивается отдельно и что требует уточнения.", fields: [
    { key: "included_services", label: "Услуги в стоимости", hint: "Только действительно включённые услуги", rows: 3 },
    { key: "meal_policy", label: "Условия питания", hint: "Завтрак, тип питания, расписание, доплаты" },
    { key: "restaurant_info", label: "Ресторан / столовая", hint: "Меню, режим работы, доступность" },
    { key: "parking_policy", label: "Парковка", hint: "Наличие, стоимость, ограничения" },
    { key: "wifi_info", label: "Интернет и Wi-Fi", hint: "Есть ли Wi-Fi и где работает; НЕ указывайте пароль" },
    { key: "pool_spa_policy", label: "Бассейн / SPA / источники", hint: "Режим, условия доступа, ограничения" },
    { key: "transfer_transport", label: "Трансфер / транспорт", hint: "Как заказать и сколько стоит, если подтверждено" },
  ] },
  { title: "04 · Оплата, отмена и бронирование", explanation: "Настройте предоплату, отмену и порядок подтверждения. MARINA AI использует только сохранённые условия.", fields: [
    { key: "late_cancellation_penalty", label: "Поздняя отмена", hint: "Штраф или порядок расчёта" },
    { key: "no_show_policy", label: "Незаезд гостя", hint: "Что происходит при незаезде" },
    { key: "payment_methods_info", label: "Доступные способы оплаты", hint: "Только способы, реально принимаемые гостиницей; никаких реквизитов или секретов" },
    { key: "booking_contact_policy", label: "Как оформлять заявки", hint: "Какие сведения уточнять, когда передавать менеджеру, как подтверждать" },
  ] },
  { title: "05 · Знания MARINA AI и передача человеку", explanation: "Факты для ответов; не записывайте здесь команды, пароли, реквизиты карт или данные гостей.", fields: [
    { key: "ai_faq", label: "Частые вопросы и точные ответы", hint: "Вопрос: ...\nОтвет: ...\n\nВопрос: ...\nОтвет: ...", rows: 8 },
    { key: "ai_escalation_policy", label: "Когда передать обращение человеку", hint: "Например: спор по оплате, претензия, нестандартное размещение", rows: 4 },
    { key: "review_google_url", label: "Ссылка на отзывы Google Maps", hint: "Публичная ссылка на карточку этого отеля. Показывается всем гостям, независимо от оценки" },
    { key: "review_2gis_url", label: "Ссылка на отзывы 2GIS", hint: "Публичная ссылка на карточку этого отеля" },
    { key: "review_yandex_url", label: "Ссылка на отзывы Яндекс Карт", hint: "Публичная ссылка на карточку этого отеля" },
    { key: "additional_information", label: "Дополнительные сведения", hint: "Подтверждённые факты, не вошедшие в другие поля", rows: 4 },
  ] },
  { title: "06 · Номера и проживание", explanation: "Описания для сайта и ИИ. Фактические номера, наличие и тарифы ведутся в PMS.", fields: [
    { key: "room_descriptions", label: "Категории номеров и оснащение", hint: "Название, количество, площадь, вместимость, кровати, вид, санузел, отопление, техника, кухня, удобства", rows: 5 },
    { key: "rate_information", label: "Условия тарифов", hint: "Будни, выходные, сезон, дети, допместо, минимум ночей, скидки; актуальные суммы — в тарифах PMS", rows: 5 },
  ] },
  { title: "07 · Инфраструктура и развлечения", explanation: "Укажите только действующие возможности.", fields: [
    { key: "facilities_information", label: "Инфраструктура территории", hint: "Бассейны, SPA, пляж, площадки, беседки, парковка, залы, Wi-Fi; график и условия", rows: 5 },
    { key: "activities_information", label: "Развлечения и экскурсии", hint: "Маршруты, прогулки, прокат, экскурсии, возрастные ограничения", rows: 5 },
  ] },
  { title: "08 · Дополнительные услуги", explanation: "Описание доступных услуг; фактические цены и заказы — в справочниках PMS.", fields: [
    { key: "extra_services_information", label: "Дополнительные услуги", hint: "Трансфер, прачечная, оформление, фотосессии, мероприятия, длительность, условия заказа", rows: 5 },
    { key: "event_information", label: "Свадьбы и корпоративные мероприятия", hint: "Вместимость, площадки, условия, питание", rows: 5 },
  ] },
  { title: "09 · Акции и специальные предложения", explanation: "Условия действующих предложений; не обещайте неподтверждённые скидки.", fields: [
    { key: "offers_information", label: "Акции и пакеты", hint: "Семейные, романтические, сезонные, корпоративные предложения; даты и ограничения", rows: 5 },
  ] },
  { title: "10 · Фото и видео", explanation: "Только публичные ссылки на материалы, без ключей доступа и персональных данных.", fields: [
    { key: "media_information", label: "Фотографии и видео", hint: "Ссылки на логотип, фасады, номера, ресторан, территорию, сезонные фотографии и видео", rows: 5 },
  ] },
  { title: "11 · Контакты и геолокация", explanation: "Публикуемые контакты конкретной гостиницы.", fields: [
    { key: "public_contact_information", label: "Дополнительные контакты", hint: "Телефон, WhatsApp, почта, социальные сети, Booking, Airbnb, Островок", rows: 5 },
    { key: "map_information", label: "Карты и транспорт", hint: "Ссылки Google Maps/2GIS, расстояния, дорога, общественный транспорт", rows: 5 },
  ] },
  { title: "12 · Маркетинг и позиционирование", explanation: "Факты для публичного представления гостиницы.", fields: [
    { key: "hotel_story", label: "История, концепция и преимущества", hint: "Год открытия, история, особенности, аудитория, сезонность, вместимость", rows: 5 },
    { key: "public_marketing_information", label: "Позиционирование и достижения", hint: "Слоган, подтверждённые преимущества, награды, особенности отдыха", rows: 5 },
  ] },
  { title: "13 · Онлайн-бронирование и ИИ", explanation: "Настройки работы с гостями; не заменяют разрешения на автоматические операции.", fields: [
    { key: "booking_information", label: "Порядок онлайн-бронирования", hint: "Категории, правила подтверждения, допуслуги, сроки ответа, языки обслуживания", rows: 5 },
    { key: "ai_guest_service_information", label: "Вопросы гостей и дополнительные предложения", hint: "Типовые вопросы, ответы, предложения услуг, нестандартные ситуации", rows: 5 },
  ] },
];
const fieldLimits: Partial<Record<keyof Rules, number>> = {
  late_cancellation_penalty: 400, no_show_policy: 400, children_policy: 600,
  extra_bed_policy: 600, pets_policy: 600, smoking_policy: 600,
  early_checkin_policy: 600, late_checkout_policy: 600, included_services: 1000,
  additional_information: 1600, hotel_short_description: 1200,
  location_address: 500, location_directions: 1200, official_website: 300,
  official_contact: 300, reception_hours: 400, checkin_instructions: 1000,
  checkout_instructions: 1000, meal_policy: 1000, restaurant_info: 900,
  parking_policy: 700, wifi_info: 500, pool_spa_policy: 900,
  transfer_transport: 900, nearby_attractions: 1000, accessibility_policy: 800,
  payment_methods_info: 600, quiet_hours_policy: 500,
  booking_contact_policy: 800, ai_faq: 3000, ai_escalation_policy: 1000,
  review_google_url: 500, review_2gis_url: 500, review_yandex_url: 500,
  room_descriptions: 4000,
  rate_information: 1800,
  facilities_information: 3000,
  activities_information: 2000,
  extra_services_information: 3000,
  event_information: 1600,
  offers_information: 2000,
  media_information: 3000,
  public_contact_information: 1800,
  map_information: 1400,
  hotel_story: 2000,
  public_marketing_information: 1800,
  booking_information: 1800,
  ai_guest_service_information: 2400,
};
const important: (keyof Rules)[] = ["hotel_short_description", "location_address", "official_contact", "reception_hours", "checkin_instructions", "meal_policy", "included_services", "booking_contact_policy", "ai_faq", "ai_escalation_policy", "room_descriptions", "rate_information", "facilities_information", "extra_services_information", "hotel_story", "public_contact_information", "booking_information"];

export default function HotelRulesBoard() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [catalogError, setCatalogError] = useState("");
  const [state, setState] = useState<State | null>(null);
  const [rules, setRules] = useState<Rules | null>(null);
  const [busy, setBusy] = useState(false);
  const [activeTopic, setActiveTopic] = useState(0);
  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function load() {
    setError(""); setLoading(true);
    try {
      const response = await fetch("/core/api/v1/admin/hotel-rules", { cache: "no-store" });
      if (!response.ok) throw new Error("Не удалось загрузить правила гостиницы");
      const data: State = await response.json();
      setState(data);
      setRules(data.rules);
      setSavedSnapshot(JSON.stringify(data.rules));
      setNotice("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Ошибка связи с сервером");
    } finally {
      setLoading(false);
    }
  }
  async function loadCatalog() {
    setCatalogError(""); setCatalog(null);
    try {
      const response = await fetch("/core/api/v1/admin/hotel-rules/catalog", {cache:"no-store"});
      if (!response.ok) throw new Error("Не удалось получить справочники PMS");
      setCatalog(await response.json());
    } catch { setCatalogError("Справочники PMS недоступны. Цены и наличие не подтверждены."); }
  }
  useEffect(() => { void load(); void loadCatalog(); }, []);
  function change<K extends keyof Rules>(key: K, value: Rules[K]) {
    setRules(old => old ? { ...old, [key]: value } : old);
    setNotice("");
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!state || !rules || busy) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/core/api/v1/admin/hotel-rules", {
        method: "PUT", headers: { "content-type": "application/json" },
        body: JSON.stringify({ expected_version: state.version, rules }),
      });
      if (response.status === 409) {
        setError("Правила изменены в другой сессии. Ваш текст остаётся на экране, но НЕ сохранён. Скопируйте его перед обновлением.");
        return;
      }
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(typeof body.detail === "string" ? body.detail : "Не удалось сохранить правила");
      }
      const updated: State = await response.json();
      setState(updated); setRules(updated.rules); setSavedSnapshot(JSON.stringify(updated.rules));
      setNotice("Анкета сохранена. Разрешённые сведения доступны MARINA AI и черновикам ответов гостям. Тарифы и наличие обновляются в PMS.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ошибка сохранения");
    } finally { setBusy(false); }
  }
  const filled = rules ? important.filter(key => Boolean(String(rules[key] ?? "").trim())).length : 0;
  const changed = rules ? JSON.stringify(rules) !== savedSnapshot : false;
  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  if (!state || !rules) return <main className="work-shell management-shell fl2-hotel-rules"><h1>О гостинице · анкета и база знаний MARINA AI</h1><p>{error || (loading ? "Загружаем правила…" : "Нет данных")}</p><button className="btn" onClick={() => void load()}>Обновить</button></main>;
  return <main className="work-shell management-shell fl2-hotel-rules">
    <div className="work-header"><div><p className="eyebrow">MARINA SMART · Настройки</p><h1>О гостинице · анкета и база знаний MARINA AI</h1>
      <p className="subtitle">База знаний гостиницы «{state.property_name}». MARINA AI читает сохранённые проверенные правила именно этого объекта. Оплаты и действующие брони не изменяются.</p></div></div>
    <div className="hotel-knowledge-status"><strong>Заполненность основных сведений: {filled} из {important.length}</strong><span>{changed ? "Есть несохранённые изменения" : "Изменения сохранены"} · версия {state.version}</span><progress max={important.length} value={filled} aria-label="Заполненность основных сведений" /><small>Это подсказка по заполнению, не гарантия правильности ответов AI.</small></div>
    {error && <div className="error-box" role="alert">{error}</div>}
    {notice && <p role="status">{notice}</p>}
    <form onSubmit={save} className="management-form">
      <div className="hotel-knowledge-tabs" role="group" aria-label="Темы базы знаний">
        {topics.map((topic,index) => <button type="button" key={topic.title} aria-pressed={activeTopic===index} className={activeTopic===index?"selected":""} onClick={() => setActiveTopic(index)}>{topic.title}</button>)}
      </div>
      <section className="hotel-knowledge-topic" aria-label={topics[activeTopic].title}>
        <h2>{topics[activeTopic].title}</h2>
        <p>{topics[activeTopic].explanation}</p>
        {activeTopic === 3 && <div className="hotel-knowledge-payment">      <h2>Предоплата</h2>
      <label><span>Как берём предоплату?</span><select value={rules.prepayment_type} onChange={e => { const val=e.target.value as Rules["prepayment_type"]; change("prepayment_type", val); if(val!=="PERCENT" && val!=="FIXED") change("prepayment_value", 0); }}>
        <option value="NOT_SET">Пока не указано</option><option value="NONE">Без предоплаты</option><option value="FIRST_NIGHT">За первые сутки</option><option value="PERCENT">Процент от стоимости</option><option value="FIXED">Фиксированная сумма</option>
      </select></label>
      {(rules.prepayment_type==="PERCENT" || rules.prepayment_type==="FIXED") && <label><span>{rules.prepayment_type==="PERCENT" ? "Размер предоплаты, %" : "Сумма предоплаты, сом"}</span><input type="number" min="1" max={rules.prepayment_type==="PERCENT"?100:10000000} value={rules.prepayment_value} onChange={e => change("prepayment_value", Number(e.target.value))} required /></label>}
      <label><span>В течение скольких часов внести предоплату?</span><input type="number" min="1" max="720" placeholder="Не установлено" value={rules.prepayment_deadline_hours ?? ""} onChange={e => change("prepayment_deadline_hours", e.target.value===""?null:Number(e.target.value))} /></label>
      <h2>Отмена бронирования</h2>
      <label><span>Бесплатная отмена за сколько дней до заезда?</span><input type="number" min="0" max="365" placeholder="Не установлено" value={rules.free_cancellation_days ?? ""} onChange={e => change("free_cancellation_days", e.target.value===""?null:Number(e.target.value))} /></label>
        </div>}
        {activeTopic === 5 && <div className="hotel-knowledge-payment">
          <h3>Действующие справочники PMS</h3>
          <p>Номера и тарифы обновляются из PMS. Это не проверка свободных номеров на даты гостя.</p>
          <button type="button" className="btn" onClick={() => void loadCatalog()}>Обновить из PMS</button>
          {catalogError && <p role="alert">{catalogError}</p>}
          {!catalog && !catalogError && <p>Загружаем справочники…</p>}
          {catalog && <div>
            {catalog.truncated && <p>Показана часть каталога. Полный перечень — в настройках PMS.</p>}
            {!catalog.room_types.length && <p>Категории с настроенными номерами отсутствуют.</p>}
            {catalog.room_types.map(room => <section key={room.code}>
              <h4>{room.name}</h4><p>Взрослых: {room.adults} · детей: {room.children}{room.area ? " · " + room.area : ""}</p>
              {catalog.rates.filter(rate => rate.room_code===room.code).map((rate,i) => <p key={rate.room_code+rate.valid_from+":"+i}>{rate.valid_from} — {rate.valid_to}: {rate.price} {rate.currency} · {rate.meal}</p>)}
              {!catalog.rates.some(rate => rate.room_code===room.code) && <p>Нет открытого актуального тарифа.</p>}
            </section>)}
          </div>}
        </div>}
        {topics[activeTopic].fields.map(item => <label key={item.key} className="management-form-wide"><span>{item.label}</span><textarea maxLength={fieldLimits[item.key]} rows={item.rows || 2} value={String(rules[item.key] ?? "")} onChange={e => change(item.key, e.target.value)} placeholder={item.hint} /><small>{String(rules[item.key] ?? "").length} / {fieldLimits[item.key]} символов</small></label>)}
      </section>
      <p className="subtitle">Важно: эти сведения используются для информирования и ответов MARINA AI. Автоматическое удержание денег, возврат или изменение старых броней здесь не включаются.</p>
      <div className="management-modal-actions"><button type="button" className="btn" onClick={() => { if (!changed || window.confirm("Отменить все несохранённые изменения?")) void load(); }} disabled={busy || loading}>Отменить изменения</button><button className="btn primary" type="submit" disabled={busy || !changed}>{busy ? "Сохраняем…" : "Сохранить анкету"}</button></div>
    </form>
  </main>;
}
