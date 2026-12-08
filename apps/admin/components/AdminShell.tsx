"use client";
import FutureLuxuryAppearance from "./FutureLuxuryAppearance";

import { FormEvent, useEffect, useRef, useState } from "react";
import AgentsBoard from "./AgentsBoard";
import DashboardBoard from "./DashboardBoard";
import DiningManagementBoard from "./DiningManagementBoard";
import GroupBookingBoard from "./GroupBookingBoard";
import GrowthControlBoard from "./GrowthControlBoard";
import GuestHistoryBoard from "./GuestHistoryBoard";
import GuestOffersBoard from "./GuestOffersBoard";
import GuestServicesCenter from "./GuestServicesCenter";
import GuestServiceSettingsBoard from "./GuestServiceSettingsBoard";
import HotelFinanceBoard from "./HotelFinanceBoard";
import HotelSetupBoard from "./HotelSetupBoard";
import HotelRulesBoard from "./HotelRulesBoard";
import InboxBoard from "./InboxBoard";
import WhatsAppWorkspace from "./WhatsAppWorkspace";
import MarketingBoard from "./MarketingBoard";
import OperationsBoard from "./OperationsBoard";
import PMSGrid from "./PMSGridV9";
import RateManagementBoard from "./RateManagementBoard";
import ReceptionWorkspace from "./ReceptionWorkspace";
import ReportsBoard from "./ReportsBoard";
import RequestsBoard from "./RequestsBoard";
import RoomQrBoard from "./RoomQrBoard";
import ServicePointsBoard from "./ServicePointsBoard";
import SiteContentBoard from "./SiteContentBoard";
import StaffBoard from "./StaffBoard";
import MarinaAiAssistant from "./MarinaAiAssistant";
import ChannelManagerBoard from "./ChannelManagerBoard";
import { readMarinaUiPreference, writeMarinaUiPreference, type MarinaUiPreference } from "../lib/marina-ui-preference";
import { readFl2Theme, writeFl2Theme, type Fl2Theme } from "../lib/fl2-appearance";

import { Activity, BedDouble, CalendarDays, ChartNoAxesCombined, CircleDollarSign, ClipboardList, ContactRound, DoorOpen, FileChartColumn, Globe, Handshake, House, Inbox, LayoutGrid, Megaphone, Menu, MessageCircle, NotebookText, QrCode, Settings, SlidersHorizontal, Moon, Sun, Sparkles, Tags, Users, Utensils, Wrench, X, type LucideIcon } from "lucide-react";

type User = {
  id: string;
  username: string;
  display_name: string;
  role: string;
  property_code: string;
  module_permissions: string[];
  module_permissions_custom: boolean;
};

type Tab = "DASHBOARD" | "PMS" | "RATES" | "GROUPS" | "REQUESTS" | "AGENTS" | "RESERVATIONS" | "SERVICES" | "DINING" | "SERVICE_SETTINGS" | "GUESTS" | "OFFERS" | "MARKETING" | "GROWTH" | "FINANCE" | "REPORTS" | "CONTENT" | "ROOM_QR" | "POINT_QR" | "INBOX" | "WHATSAPP" | "OPS" | "STAFF" | "SETTINGS" | "HOTEL_RULES" | "CHANNELS";

const ADMIN_ROLES = new Set(["OWNER", "MANAGER", "RECEPTION", "AGENT", "MAID", "TECHNICIAN"]);
const HOUSEKEEPING_SYNC_ROLES = new Set(["OWNER", "MANAGER", "RECEPTION", "MAID"]);
const SESSION_CHECK_INTERVAL_MS = 30_000;
const DEFAULT_ENABLED_MODULES = ["GROUPS", "AGENTS", "MARKETING", "DINING", "OFFERS", "GROWTH", "CONTENT", "ROOM_QR", "POINT_QR", "INBOX"];

function canEnterAdmin(role?: string | null, permissions?: string[] | null, customPermissions = false): boolean {
  return Boolean((role && ADMIN_ROLES.has(role)) || (customPermissions && permissions?.length));
}

const MODULE_TABS: Record<string, Tab> = {
  DASHBOARD: "DASHBOARD", PMS: "PMS", RATES: "RATES", GROUPS: "GROUPS", REQUESTS: "REQUESTS",
  AGENTS: "AGENTS", RESERVATIONS: "RESERVATIONS", SERVICES: "SERVICES", DINING: "DINING",
  SERVICE_SETTINGS: "SERVICE_SETTINGS", GUESTS: "GUESTS", OFFERS: "OFFERS", MARKETING: "MARKETING",
  GROWTH: "GROWTH", FINANCE: "FINANCE", REPORTS: "REPORTS", CONTENT: "CONTENT", ROOM_QR: "ROOM_QR",
  POINT_QR: "POINT_QR", INBOX: "INBOX", WHATSAPP: "WHATSAPP", OPS: "OPS", STAFF: "STAFF",
  SETTINGS: "SETTINGS", HOTEL_RULES: "HOTEL_RULES", CHANNELS: "CHANNELS",
};

// Presentation only. module gates mirror the unchanged Legacy navigation below.
const FL2_NAV_GROUPS: { title: string; items: { tab: Tab; label: string; icon: LucideIcon; module?: string }[] }[] = [
  { title: "Операции", items: [
    { tab: "DASHBOARD", label: "Главная", icon: House },
    { tab: "PMS", label: "Шахматка", icon: LayoutGrid },
    { tab: "RESERVATIONS", label: "Ресепшен", icon: DoorOpen },
    { tab: "REQUESTS", label: "Заявки", icon: ClipboardList },
    { tab: "RATES", label: "Цены / Сезоны", icon: CalendarDays },
    { tab: "GROUPS", label: "Групповая бронь", icon: BedDouble, module: "GROUPS" },
    { tab: "CHANNELS", label: "Booking / Каналы продаж", icon: Globe },
    { tab: "DINING", label: "Питание / Ресторан", icon: Utensils, module: "DINING" },
  ] },
  { title: "Гости", items: [
    { tab: "GUESTS", label: "Гости / История", icon: ContactRound },
    { tab: "SERVICES", label: "Сервис гостя", icon: Sparkles },
    { tab: "INBOX", label: "Все сообщения", icon: Inbox, module: "INBOX" },
    { tab: "WHATSAPP", label: "WhatsApp / AI", icon: MessageCircle },
  ] },
  { title: "Финансы", items: [
    { tab: "FINANCE", label: "Финансы", icon: CircleDollarSign },
    { tab: "REPORTS", label: "Отчёты / Аналитика", icon: FileChartColumn },
  ] },
  { title: "Команда", items: [
    { tab: "OPS", label: "Уборка / Ремонт", icon: Wrench },
    { tab: "STAFF", label: "Персонал", icon: Users },
  ] },
  { title: "Развитие", items: [
    { tab: "AGENTS", label: "Агентства", icon: Handshake, module: "AGENTS" },
    { tab: "MARKETING", label: "Маркетинг", icon: Megaphone, module: "MARKETING" },
    { tab: "OFFERS", label: "Предложения гостям", icon: Tags, module: "OFFERS" },
    { tab: "GROWTH", label: "Отзывы / Рост", icon: ChartNoAxesCombined, module: "GROWTH" },
    { tab: "CONTENT", label: "Сайт / Контент", icon: Globe, module: "CONTENT" },
  ] },
  { title: "Настройки", items: [
    { tab: "SETTINGS", label: "Настройки гостиницы", icon: Settings },
    { tab: "HOTEL_RULES", label: "Знания отеля / MARINA AI", icon: NotebookText },
    { tab: "SERVICE_SETTINGS", label: "Настройки услуг", icon: SlidersHorizontal },
    { tab: "ROOM_QR", label: "QR номеров", icon: QrCode, module: "ROOM_QR" },
    { tab: "POINT_QR", label: "QR зон", icon: QrCode, module: "POINT_QR" },
  ] },
];

function initialTab(role?: string | null, permissions: string[] = []): Tab {
  const preferred: Tab = ["OWNER", "MANAGER"].includes(role || "") ? "DASHBOARD" : role === "RECEPTION" ? "RESERVATIONS" : role === "AGENT" ? "PMS" : ["MAID", "TECHNICIAN"].includes(role || "") ? "OPS" : "DASHBOARD";
  return permissions.includes(preferred) ? preferred : (permissions.map((item) => MODULE_TABS[item]).find(Boolean) || preferred);
}

function coreApiRequest(input: RequestInfo | URL): boolean {
  const raw = typeof input === "string" ? input : input instanceof Request ? input.url : input.toString();
  try {
    const url = new URL(raw, window.location.origin);
    return url.origin === window.location.origin && url.pathname.startsWith("/core/api/v1/");
  } catch {
    return false;
  }
}

export default function AdminShell() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [tab, setTab] = useState<Tab>("DASHBOARD");
  const [enabledModules, setEnabledModules] = useState<string[]>(DEFAULT_ENABLED_MODULES);
  const [hotelName, setHotelName] = useState<string>("");
  const [hotelLogoUrl, setHotelLogoUrl] = useState<string>("");
  const [uiPreference, setUiPreference] = useState<MarinaUiPreference>("legacy");
  const [fl2Theme, setFl2Theme] = useState<Fl2Theme>("dark");
  const [navigationOpen, setNavigationOpen] = useState(false);
  const sessionFetch = useRef<typeof window.fetch | null>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const navigationToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (uiPreference !== "future-luxury") return;
    const nav = navigationRef.current;
    const current = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !current) return;
    // Scroll only the navigation, never jump the working page on a data refresh.
    const outer = nav.getBoundingClientRect();
    const inner = current.getBoundingClientRect();
    if (inner.top < outer.top) nav.scrollTop += inner.top - outer.top;
    else if (inner.bottom > outer.bottom) nav.scrollTop += inner.bottom - outer.bottom;
  }, [tab, uiPreference, navigationOpen]);

  useEffect(() => {
    setUiPreference(readMarinaUiPreference());
    setFl2Theme(readFl2Theme());
  }, []);

  useEffect(() => {
    if (user && uiPreference === "future-luxury") {
      document.documentElement.dataset.marinaUi = "future-luxury";
      document.documentElement.dataset.fl2Theme = fl2Theme;
    } else {
      document.documentElement.removeAttribute("data-marina-ui");
      document.documentElement.removeAttribute("data-fl2-theme");
    }
  }, [uiPreference, user, fl2Theme]);

  useEffect(() => {
    let disposed = false;
    void (async () => {
      try {
        // Shared preview requires a hotel selector: the legacy login form cannot authenticate it.
        // This check is read-only and preserves the existing single-property DEMO login flow.
        const modeResponse = await fetch("/core/api/v1/auth/mode", { cache: "no-store" });
        if (disposed) return;
        if (modeResponse.ok) {
          const mode = await modeResponse.json() as { mode?: string };
          if (mode.mode === "shared_auth_preview") {
            window.location.replace("/shared-auth-preview");
            return;
          }
        }
        const response = await fetch("/core/api/v1/auth/me", { cache: "no-store" });
        if (disposed) return;
        if (!response.ok) {
          setUser(null);
          return;
        }
        const payload = await response.json() as User;
        if (disposed) return;
        if (payload && !canEnterAdmin(payload.role, payload.module_permissions, payload.module_permissions_custom)) {
          void fetch("/core/api/v1/auth/logout", { method: "POST" }).catch(() => undefined);
          setUser(null);
          return;
        }
        setUser(payload);
        setTab(initialTab(payload.role, payload.module_permissions));
      } catch {
        if (!disposed) setUser(null);
      } finally {
        if (!disposed) setChecking(false);
      }
    })();
    return () => { disposed = true; };
  }, []);

  useEffect(() => {
    if (!user) return;

    const nativeFetch = window.fetch.bind(window);
    const authAwareFetch: typeof window.fetch = async (...args) => {
      const response = await nativeFetch(...args);
      const input = args[0];
      if (window.fetch === authAwareFetch && response.status === 401 && coreApiRequest(input)) {
        setUser(null);
      }
      return response;
    };

    sessionFetch.current = nativeFetch;
    window.fetch = authAwareFetch;
    return () => {
      sessionFetch.current = null;
      if (window.fetch === authAwareFetch) window.fetch = nativeFetch;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!user) return;

    let disposed = false;
    let latestCheck = 0;
    const validateSession = async () => {
      const check = ++latestCheck;
      try {
        // This check handles its own 401 after verifying request order.
        const request = sessionFetch.current;
        if (!request) return;
        const response = await request("/core/api/v1/auth/me", { cache: "no-store" });
        if (disposed || check !== latestCheck) return;
        if (response.status === 401 || response.status === 403) {
          setUser(null);
          return;
        }
        if (!response.ok) return;
        const payload = (await response.json()) as User;
        if (disposed || check !== latestCheck) return;
        if (!canEnterAdmin(payload.role, payload.module_permissions, payload.module_permissions_custom)) {
          setUser(null);
          return;
        }
        if (payload.id !== user.id || payload.role !== user.role || payload.display_name !== user.display_name || payload.module_permissions.join("|") !== user.module_permissions.join("|") || payload.module_permissions_custom !== user.module_permissions_custom) {
          setUser(payload);
        }
      } catch {
        // A transient network failure is not proof that the session expired.
      }
    };

    const timer = window.setInterval(() => void validateSession(), SESSION_CHECK_INTERVAL_MS);
    const onFocus = () => void validateSession();
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void validateSession();
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      disposed = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [user]);

  useEffect(() => {
    if (!user || !HOUSEKEEPING_SYNC_ROLES.has(user.role)) return;
    void fetch("/core/api/v1/ops/housekeeping/schedule/ensure", { method: "POST" }).catch(() => undefined);
  }, [user?.id, user?.role]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetch("/core/api/v1/admin/hotel-setup/modules", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return null;
        return await response.json() as { enabled_modules?: string[]; hotel_name?: string; property_name?: string; hotel_logo_url?: string | null };
      })
      .then((body) => {
        if (cancelled || !body) return;
        if (body.enabled_modules) setEnabledModules(body.enabled_modules);
        setHotelName(body.hotel_name || body.property_name || "");
        setHotelLogoUrl(body.hotel_logo_url || "");
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [user?.id, user?.role]);


  async function login(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/core/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        // Cloudflare Access and reverse proxies may reject the HTTP request
        // before it reaches MARINA Core. Do not mislabel their 401 as bad credentials.
        const contentType = response.headers.get("content-type") || "";
        const serverJson = contentType.includes("application/json");
        if (!serverJson) {
          setError("Внешний шлюз не пропустил запрос входа. Проверьте Cloudflare Access или откройте локальный адрес.");
        } else if (response.status === 401) {
          setError("Неверный логин или пароль.");
        } else {
          setError(`Не удалось войти: ошибка сервера (${response.status}). Попробуйте снова или обратитесь к администратору.`);
        }
        return;
      }
      const payload = (await response.json()) as User;
      if (!canEnterAdmin(payload.role, payload.module_permissions, payload.module_permissions_custom)) {
        await fetch("/core/api/v1/auth/logout", { method: "POST" }).catch(() => undefined);
        setUser(null);
        setError("Эта роль работает в интерфейсе «Моя смена», а не в Admin/PMS.");
        return;
      }
      setUser(payload);
      setTab(initialTab(payload.role, payload.module_permissions || []));
      setPassword("");
    } catch {
      setError("Сервис входа MARINA SMART недоступен. Проверьте API.");
    } finally {
      setSubmitting(false);
    }
  }

  async function logout() {
    try {
      await fetch("/core/api/v1/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setPassword("");
    }
  }

  function chooseUiPreference(nextPreference: MarinaUiPreference) {
    setUiPreference(nextPreference);
    writeMarinaUiPreference(nextPreference);
  }

  function chooseFl2Theme(nextTheme: Fl2Theme) {
    setFl2Theme(nextTheme);
    writeFl2Theme(nextTheme);
  }

  // Use the same permission/module intersection as both navigation layouts.
  const availableTabs = FL2_NAV_GROUPS.flatMap(group => group.items)
    .filter(item => user?.module_permissions.includes(item.tab) && (!item.module || enabledModules.includes(item.module)))
    .map(item => item.tab);
  useEffect(() => {
    if (!user || availableTabs.includes(tab)) return;
    const next = initialTab(user.role, availableTabs);
    if (availableTabs.length) setTab(availableTabs.includes(next) ? next : availableTabs[0]);
  }, [user, enabledModules, tab]);
  function navigateAllowed(destination: string) {
    if (availableTabs.includes(destination as Tab)) setTab(destination as Tab);
  }

  if (checking) {
    return <main className="login-screen"><div className="login-card"><img className="marina-brand-logo" src="/marina-smart-approved.png" alt="MARINA SMART" /><p className="eyebrow">MARINA SMART · Hotel OS</p><h1>Проверяю доступ…</h1></div></main>;
  }

  if (!user) {
    return (
      <main className="login-screen">
        <form className="login-card" onSubmit={login}>
          <img className="marina-brand-logo" src="/marina-smart-approved.png" alt="MARINA SMART" />
          <p className="eyebrow">MARINA SMART · Hotel OS</p>
          <h1>Вход в управление</h1>
          <p className="login-copy">Шахматка, CRM, бронирования и операционные данные доступны только сотрудникам.</p>
          <label><span>Логин</span><input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} minLength={2} required autoFocus /></label>
          <label><span>Пароль</span><input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={3} required /></label>
          {error && <div className="login-error">{error}</div>}
          <button className="btn primary login-button" disabled={submitting}>{submitting ? "Входим…" : "Войти"}</button>
        </form>
      </main>
    );
  }

  const canAccess = (section: string) => user.module_permissions.includes(section);
  const isReception = user.role === "RECEPTION";
  const isAgent = user.role === "AGENT";
  const canManageRoomQr = canAccess("ROOM_QR");
  const canUseOps = canAccess("OPS");
  const moduleEnabled = (module: string) => enabledModules.includes(module);

  const visibleGroups = FL2_NAV_GROUPS.map(group => ({ ...group, items: group.items.filter(item => canAccess(item.tab) && (!item.module || moduleEnabled(item.module))) })).filter(group => group.items.length);
  const currentItem = visibleGroups.flatMap(group => group.items).find(item => item.tab === tab);
  const currentLabel = currentItem ? (isAgent && tab === "PMS" ? "Шахматка / Брони" : currentItem.label) : "Раздел недоступен";

  const appearanceControls = <>
<div className="shell-theme-toggle" role="group" aria-label="Внешний вид интерфейса">
            <button type="button" aria-pressed={uiPreference === "legacy"} onClick={() => chooseUiPreference("legacy")}>Классика</button>
            <button type="button" aria-pressed={uiPreference === "future-luxury"} onClick={() => chooseUiPreference("future-luxury")}>Future Luxury</button>
          </div>
          {uiPreference === "future-luxury" && <div className="fl2-theme-switch" role="group" aria-label="Цветовая тема Future Luxury">
            <button type="button" aria-label="Тёмная тема" aria-pressed={fl2Theme === "dark"} onClick={() => chooseFl2Theme("dark")}><Moon size={16} aria-hidden="true" /><span>Тёмная</span></button>
            <button type="button" aria-label="Светлая тема" aria-pressed={fl2Theme === "light"} onClick={() => chooseFl2Theme("light")}><Sun size={16} aria-hidden="true" /><span>Светлая</span></button>
          </div>}
  </>;

  return (
    <>
      <div className="auth-toolbar admin-nav" data-fl2-shell={uiPreference === "future-luxury" ? "true" : undefined}>
        <div className="admin-identity">
          <img className="marina-brand-logo-small" src="/marina-smart-approved.png" alt="MARINA SMART" />
          {hotelLogoUrl && <img className="hotel-brand-logo-small" src={hotelLogoUrl} alt={hotelName || "Логотип отеля"} />}
          <div><strong>MARINA SMART · Hotel OS</strong><span>{hotelName ? `${hotelName} · ` : ""}{user.display_name} · {user.role}</span></div>
        </div>
        {uiPreference === "future-luxury" ? <>
          <div className="fl2-current-section">
            <span className="fl2-current-label"><Activity size={18} aria-hidden="true" /><strong>{currentLabel}</strong></span>
            <button ref={navigationToggleRef} className="fl2-navigation-toggle" type="button" aria-label={navigationOpen ? "Закрыть разделы" : "Открыть разделы"} aria-expanded={navigationOpen} aria-controls="fl2-section-navigation" onClick={() => setNavigationOpen(value => !value)}>
              {navigationOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}<span>Разделы</span>
            </button>
          </div>
          <nav id="fl2-section-navigation" className="fl2-grouped-navigation" ref={navigationRef} data-open={navigationOpen} aria-label="Разделы MARINA SMART" onKeyDown={event => {
            if (event.key === "Escape") { setNavigationOpen(false); navigationToggleRef.current?.focus(); }
          }}>
            {visibleGroups.map((group, index) => <section className="fl2-nav-group" key={group.title} aria-labelledby={`fl2-nav-group-${index}`}>
              <h2 id={`fl2-nav-group-${index}`}>{group.title}</h2>
              {group.items.map(({ tab: destination, label, icon: Icon }) => <button key={destination} type="button" data-section={destination} aria-current={tab === destination ? "page" : undefined} onClick={() => { setTab(destination); setNavigationOpen(false); if (window.matchMedia("(max-width: 1100px)").matches) navigationToggleRef.current?.focus(); }}>
                <Icon size={19} strokeWidth={1.7} aria-hidden="true" /><span>{isAgent && destination === "PMS" ? "Шахматка / Брони" : label}</span>
              </button>)}
            </section>)}
          </nav>
        </> : <nav className="admin-tabs" aria-label="Разделы MARINA SMART">
          {canAccess("WHATSAPP") && <button className={tab === "WHATSAPP" ? "active" : ""} onClick={() => setTab("WHATSAPP")}>WhatsApp / AI</button>}
          {canAccess("PMS") && <button className={tab === "PMS" ? "active" : ""} onClick={() => setTab("PMS")}>{isAgent ? "Шахматка / Брони" : "Шахматка"}</button>}
          {canAccess("RESERVATIONS") && <button className={tab === "RESERVATIONS" ? "active" : ""} onClick={() => setTab("RESERVATIONS")}>Ресепшен</button>}
          {canAccess("REQUESTS") && <button className={tab === "REQUESTS" ? "active" : ""} onClick={() => setTab("REQUESTS")}>Заявки</button>}
          {canAccess("RATES") && <button className={tab === "RATES" ? "active" : ""} onClick={() => setTab("RATES")}>Цены / Сезоны</button>}
          {canAccess("SERVICES") && <button className={tab === "SERVICES" ? "active" : ""} onClick={() => setTab("SERVICES")}>Сервис гостя</button>}
          {canUseOps && <button className={tab === "OPS" ? "active" : ""} onClick={() => setTab("OPS")}>Уборка / Ремонт</button>}
          {canAccess("DASHBOARD") && <button className={tab === "DASHBOARD" ? "active" : ""} onClick={() => setTab("DASHBOARD")}>Главная</button>}
          {canAccess("FINANCE") && <button className={tab === "FINANCE" ? "active" : ""} onClick={() => setTab("FINANCE")}>Финансы</button>}
          {user.module_permissions.length > 0 && <details className="admin-more-menu">
            <summary>Все разделы</summary>
            <div className="admin-more-panel" onClick={(event) => {
              if (event.target instanceof Element && event.target.closest("button")) {
                (event.currentTarget.closest("details") as HTMLDetailsElement | null)?.removeAttribute("open");
              }
            }}>
              {canAccess("GROUPS") && <p className="admin-nav-section-label">Бронирования и продажи</p>}
              {canAccess("GROUPS") && moduleEnabled("GROUPS") && <button className={tab === "GROUPS" ? "active" : ""} onClick={() => setTab("GROUPS")}>Групповая бронь</button>}
              {canAccess("CHANNELS") && <button className={tab === "CHANNELS" ? "active" : ""} onClick={() => setTab("CHANNELS")}>Booking / Каналы продаж</button>}
              {canAccess("AGENTS") && moduleEnabled("AGENTS") && <button className={tab === "AGENTS" ? "active" : ""} onClick={() => setTab("AGENTS")}>Агентства</button>}
              {canAccess("INBOX") && moduleEnabled("INBOX") && <button className={tab === "INBOX" ? "active" : ""} onClick={() => setTab("INBOX")}>Все сообщения</button>}
              {canAccess("GUESTS") && <button className={tab === "GUESTS" ? "active" : ""} onClick={() => setTab("GUESTS")}>Гости / История</button>}
              {canAccess("MARKETING") && moduleEnabled("MARKETING") && <button className={tab === "MARKETING" ? "active" : ""} onClick={() => setTab("MARKETING")}>Маркетинг</button>}
              {canAccess("OFFERS") && moduleEnabled("OFFERS") && <button className={tab === "OFFERS" ? "active" : ""} onClick={() => setTab("OFFERS")}>Предложения гостям</button>}
              {canAccess("GROWTH") && moduleEnabled("GROWTH") && <button className={tab === "GROWTH" ? "active" : ""} onClick={() => setTab("GROWTH")}>Отзывы / Рост</button>}
              {canAccess("DINING") && <p className="admin-nav-section-label">Работа гостиницы</p>}
              {canAccess("DINING") && moduleEnabled("DINING") && <button className={tab === "DINING" ? "active" : ""} onClick={() => setTab("DINING")}>Питание / Ресторан</button>}
              {canManageRoomQr && moduleEnabled("ROOM_QR") && <button className={tab === "ROOM_QR" ? "active" : ""} onClick={() => setTab("ROOM_QR")}>QR номеров</button>}
              {canAccess("POINT_QR") && moduleEnabled("POINT_QR") && <button className={tab === "POINT_QR" ? "active" : ""} onClick={() => setTab("POINT_QR")}>QR зон</button>}
              {(canAccess("REPORTS") || canAccess("STAFF") || canAccess("HOTEL_RULES") || canAccess("SERVICE_SETTINGS") || canAccess("CONTENT") || canAccess("SETTINGS")) && <p className="admin-nav-section-label">Управление и настройки</p>}
              {canAccess("REPORTS") && <button className={tab === "REPORTS" ? "active" : ""} onClick={() => setTab("REPORTS")}>Отчёты / Аналитика</button>}
              {canAccess("STAFF") && <button className={tab === "STAFF" ? "active" : ""} onClick={() => setTab("STAFF")}>Персонал</button>}
              {canAccess("HOTEL_RULES") && <button className={tab === "HOTEL_RULES" ? "active" : ""} onClick={() => setTab("HOTEL_RULES")}>Знания отеля / MARINA AI</button>}
              {canAccess("SERVICE_SETTINGS") && <button className={tab === "SERVICE_SETTINGS" ? "active" : ""} onClick={() => setTab("SERVICE_SETTINGS")}>Настройки услуг</button>}
              {canAccess("CONTENT") && moduleEnabled("CONTENT") && <button className={tab === "CONTENT" ? "active" : ""} onClick={() => setTab("CONTENT")}>Сайт / Контент</button>}
              {canAccess("SETTINGS") && <button className={tab === "SETTINGS" ? "active" : ""} onClick={() => setTab("SETTINGS")}>Настройки гостиницы</button>}
            </div>
          </details>}
        </nav>}
        <div className="admin-shell-actions">
          <details className="fl2-account-settings" onKeyDown={event => {
            if (event.key === "Escape") { event.currentTarget.open = false; event.currentTarget.querySelector("summary")?.focus(); }
          }}>
            <summary aria-label="Профиль и настройки" title="Профиль и настройки">
              <ContactRound size={19} aria-hidden="true" /><span>Профиль</span>
            </summary>
            <div className="fl2-account-panel">
              <div className="fl2-account-heading">
                <strong>Настройки интерфейса</strong>
                <small>{user.display_name}</small>
              </div>
              <section className="fl2-account-section">
                <h3>Язык интерфейса</h3>
                <div id="marina-preferences-locale-slot" />
              </section>
              <section className="fl2-account-section">
                <h3>Режим оформления</h3>
                {appearanceControls}
              </section>
              <button type="button" className="logout-button fl2-account-logout" onClick={logout}>Выйти</button>
            </div>
          </details>
          {uiPreference === "future-luxury" && <div className="fl2-assistant-dock"><MarinaAiAssistant screen={tab} role={user.role} onNavigate={(destination) => { navigateAllowed(destination); setNavigationOpen(false); }} /></div>}
        </div>
      </div>
      {user.module_permissions.length === 0 && <main className="management-shell"><section className="management-truth"><strong>Доступ к разделам отключён.</strong> Попросите собственника MARINA SMART выдать нужные разделы.</section></main>}
      {tab === "DASHBOARD" && canAccess("DASHBOARD") && <DashboardBoard isOwner={user.role === "OWNER"} fl2={uiPreference === "future-luxury"} onNavigate={navigateAllowed} />}
      {tab === "PMS" && canAccess("PMS") && <PMSGrid agentMode={isAgent} readOnlyMode={isReception} />}
      {tab === "RATES" && canAccess("RATES") && <RateManagementBoard />}
      {tab === "GROUPS" && canAccess("GROUPS") && moduleEnabled("GROUPS") && <GroupBookingBoard userRole={user.role} />}
      {tab === "REQUESTS" && canAccess("REQUESTS") && <RequestsBoard />}
      {tab === "CHANNELS" && canAccess("CHANNELS") && <ChannelManagerBoard />}
      {tab === "AGENTS" && canAccess("AGENTS") && moduleEnabled("AGENTS") && <AgentsBoard userRole={user.role} />}
      {tab === "MARKETING" && canAccess("MARKETING") && moduleEnabled("MARKETING") && <MarketingBoard />}
      {tab === "RESERVATIONS" && canAccess("RESERVATIONS") && <ReceptionWorkspace userRole={user.role} onNavigate={navigateAllowed} />}
      {tab === "SERVICES" && canAccess("SERVICES") && <GuestServicesCenter user={{ id: user.id, role: user.role }} />}
      {tab === "DINING" && canAccess("DINING") && moduleEnabled("DINING") && <DiningManagementBoard />}
      {tab === "SERVICE_SETTINGS" && canAccess("SERVICE_SETTINGS") && <GuestServiceSettingsBoard />}
      {tab === "GUESTS" && canAccess("GUESTS") && <GuestHistoryBoard />}
      {tab === "OFFERS" && canAccess("OFFERS") && moduleEnabled("OFFERS") && <GuestOffersBoard />}
      {tab === "ROOM_QR" && canAccess("ROOM_QR") && moduleEnabled("ROOM_QR") && <RoomQrBoard />}
      {tab === "POINT_QR" && canAccess("POINT_QR") && moduleEnabled("POINT_QR") && <ServicePointsBoard />}
      {tab === "GROWTH" && canAccess("GROWTH") && moduleEnabled("GROWTH") && <GrowthControlBoard />}
      {tab === "FINANCE" && canAccess("FINANCE") && <HotelFinanceBoard />}
      {tab === "REPORTS" && canAccess("REPORTS") && <ReportsBoard />}
      {tab === "CONTENT" && canAccess("CONTENT") && moduleEnabled("CONTENT") && <SiteContentBoard />}
      {tab === "OPS" && canUseOps && <OperationsBoard user={user} />}
      {tab === "STAFF" && canAccess("STAFF") && <StaffBoard userRole={user.role} propertyCode={user.property_code} />}
      {tab === "INBOX" && canAccess("INBOX") && moduleEnabled("INBOX") && <InboxBoard role={user.role} />}
      {tab === "WHATSAPP" && canAccess("WHATSAPP") && <WhatsAppWorkspace role={user.role} onNavigate={navigateAllowed} />}
      {tab === "HOTEL_RULES" && canAccess("HOTEL_RULES") && <HotelRulesBoard />}
      {tab === "SETTINGS" && canAccess("SETTINGS") && <HotelSetupBoard
        onModulesChanged={setEnabledModules}
        onNavigate={navigateAllowed}
        onIdentityChanged={(identity) => { setHotelName(identity.name); setHotelLogoUrl(identity.logo_url || ""); }}
      />}
      {uiPreference === "legacy" && <MarinaAiAssistant screen={tab} role={user.role} onNavigate={navigateAllowed} />}
    </>
  );
}
