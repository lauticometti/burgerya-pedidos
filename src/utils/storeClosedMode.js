import { TEST_FORCE_OPEN } from "./testMode";
import { useSyncExternalStore } from "react";
import { getDailyFeature } from "./dailyFeaturePromo";
import { isRegaloWindowActive } from "./regaloCampaign";
import { isCokePromoWindowActive } from "./cokePromo";
import {
  WEEKLY_SCHEDULE,
  DATE_OVERRIDES,
  HOLIDAY_SCHEDULE,
  FERIADOS_2026,
} from "./schedule";

export const ARGENTINA_TIME_ZONE = "America/Argentina/Buenos_Aires";
export const FRIDAY_TRIPLE_PROMO_DATE_KEY = "2026-03-27";
export const FRIDAY_TRIPLE_PROMO_OFFER_ID = "friday_triple_same_as_double";
export const FRIDAY_TRIPLE_PROMO_BADGE_TEXT = "TRIPLE = DOBLE";
export const DAILY_FEATURE_PROMO_OFFER_ID = "daily_feature";

// Flash 30% off en simples y dobles de cualquier burger, hoy. Única fuente
// de verdad de la ventana: utils/burgerPricing.js (precios) y acá (banner +
// cuenta regresiva) la leen de aquí.
// Cortada antes de horario (se vendió todo) el 1/11 a las 20:55 — ver
// FLASH_15_SOLDOUT_* más abajo para el aviso que la reemplaza el resto del día.
export const FLASH_15_OFFER_ID = "flash_15_simple_doble";
export const FLASH_15_DATE_KEY = "2026-11-01";
export const FLASH_15_END_MINUTES = 20 * 60 + 55; // 20:55

const MANUAL_STORE_STATUS_DATE = null;
export const FORCE_OPEN = false; // override manual: forzar apertura fuera de horario
export const FORCE_CLOSED = false; // override manual: cierre manual, ignora el horario. Poner en true para cerrar la web entera.

// Mensaje de aviso especial cuando cerramos antes (falta de stock,
// saturación, etc). Se aplica SOLO en SOLD_OUT_NOTICE_DATE: otro día se
// ignora solo y vuelve el mensaje genérico "Estamos cerrados. Abrimos...".
export const SOLD_OUT_NOTICE =
  "¡Gracias por bancarnos hoy! Estamos saturados de pedidos, por hoy no tomamos más.";
export const SOLD_OUT_NOTICE_DATE = "2026-09-18";

// Cierre manual puntual (saturación, etc.): cierra el local (bloquea el
// envío del pedido, igual que FORCE_CLOSED) solo durante esta ventana de
// hoy. Se reabre solo al llegar endMinutes, sin que nadie tenga que volver
// a tocar esto. Para cerrar de nuevo: actualizar dateKey/start/end.
export const TEMP_CLOSURE = {
  enabled: true,
  dateKey: "2026-11-14",
  startMinutes: 22 * 60 + 5, // 22:05
  endMinutes: 22 * 60 + 45, // 22:45
  message: "La plancha está saturada, volvemos a tomar pedidos a las 22:45.",
};

function isTempClosureActive(parts) {
  return (
    TEMP_CLOSURE.enabled &&
    parts.dateKey === TEMP_CLOSURE.dateKey &&
    parts.minutes >= TEMP_CLOSURE.startMinutes &&
    parts.minutes < TEMP_CLOSURE.endMinutes
  );
}

const FERIADOS_SET = new Set(FERIADOS_2026);

const WEEKDAY_INDEX = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

// Convierte "HH:MM" a minutos desde medianoche. "00:00" como close se
// interpreta como medianoche del día siguiente (24:00), como espera el
// resto de la lógica de turnos.
function timeStringToMinutes(time, { isClose = false } = {}) {
  const [h, m] = time.split(":").map(Number);
  if (isClose && h === 0 && m === 0) return 24 * 60;
  return h * 60 + m;
}

function normalizeShift(shift) {
  return {
    open: timeStringToMinutes(shift.open),
    close: timeStringToMinutes(shift.close, { isClose: true }),
    label: shift.open,
    ...(shift.cookingStart
      ? { cookingStart: timeStringToMinutes(shift.cookingStart) }
      : {}),
  };
}

const WEEKDAY_KEY_BY_INDEX = [
  "domingo",
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
];

// Algunos navegadores/WebViews viejos (ej. el navegador interno de
// Instagram en celulares Android desactualizados) no traen datos de zona
// horaria con nombre y Intl.DateTimeFormat tira RangeError apenas se crea,
// ANTES de que React llegue a pintar nada: la página queda en blanco sin
// ningún aviso. Como esto corre a nivel de módulo (se ejecuta al cargar la
// app en cualquier pantalla), un fallo acá rompe la web entera para ese
// dispositivo puntual, aunque funcione perfecto en otros.
//
// Fallback: Argentina tiene UTC-3 fijo, sin horario de verano desde 2009, así
// que calcular la hora a mano (sin Intl) da exactamente el mismo resultado.
let argentinaDateTimeFormatter = null;
try {
  argentinaDateTimeFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: ARGENTINA_TIME_ZONE,
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
} catch {
  argentinaDateTimeFormatter = null;
}

const ARGENTINA_OFFSET_MS = 3 * 60 * 60 * 1000; // UTC-3 fijo
const UTC_WEEKDAY_ABBR = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getArgentinaPartsManual(date) {
  const shifted = new Date(date.getTime() - ARGENTINA_OFFSET_MS);
  return {
    weekday: UTC_WEEKDAY_ABBR[shifted.getUTCDay()],
    year: String(shifted.getUTCFullYear()),
    month: String(shifted.getUTCMonth() + 1).padStart(2, "0"),
    day: String(shifted.getUTCDate()).padStart(2, "0"),
    hour: String(shifted.getUTCHours()).padStart(2, "0"),
    minute: String(shifted.getUTCMinutes()).padStart(2, "0"),
  };
}

const subscribers = new Set();
let tickTimeoutId = null;
let hasBrowserListeners = false;
let currentSnapshot = null;
let currentSnapshotKey = "";

// SOLO DESARROLLO (import.meta.env.DEV): reloj simulado para probar
// horarios/campañas en localhost. ?clock=2026-10-17T20:58:00-03:00 adelanta
// o atrasa el reloj (y sigue corriendo); ?clock=off lo apaga. En el build de
// produccion este bloque no existe y el offset es siempre 0.
const DEV_CLOCK_KEY = "burgerya:devClockOffsetMs";
function readDevClockOffset() {
  if (!import.meta.env.DEV || typeof window === "undefined") return 0;
  try {
    const param = new URLSearchParams(window.location.search).get("clock");
    if (param === "off") {
      window.sessionStorage.removeItem(DEV_CLOCK_KEY);
      return 0;
    }
    if (param) {
      const target = new Date(param).getTime();
      if (Number.isFinite(target)) {
        const offset = target - Date.now();
        window.sessionStorage.setItem(DEV_CLOCK_KEY, String(offset));
        return offset;
      }
    }
    const saved = Number(window.sessionStorage.getItem(DEV_CLOCK_KEY));
    return Number.isFinite(saved) ? saved : 0;
  } catch {
    return 0;
  }
}
const devClockOffsetMs = readDevClockOffset();

function getNowDate() {
  return MANUAL_STORE_STATUS_DATE
    ? new Date(MANUAL_STORE_STATUS_DATE)
    : new Date(Date.now() + devClockOffsetMs);
}

// Hora "actual" de la web (la misma que usa el banner de estado). Usar esta
// en vez de new Date() para cualquier regla horaria.
export function getStoreNow() {
  return getNowDate();
}

function emitChange() {
  subscribers.forEach((listener) => listener());
}

function getSnapshotKeyFromStatus(status) {
  return `${status.dateKey}:${status.minutes}:${status.osOpen ?? "-"}:${status.osMessage ?? ""}:${status.bannerState?.type ?? "-"}`;
}

// Estado de la tienda que manda el OS (checkout web, bloque 4): horario + "cerrar la web hasta HH:MM".
// Con el checkout contra el OS prendido, el OS decide si se puede pedir y la web solo lo muestra; si el OS
// no responde queda null y vale el horario local de siempre (el servidor igual rechaza fuera de horario).
let osStore = null;
// Mientras se espera la primera respuesta del OS no se muestra el cartel de cerrado del horario local:
// si no, el cliente ve "abrimos a las 19:30" y un segundo después el mensaje del OS, que dice otra cosa.
// Si el OS no contesta en unos segundos, vuelve el cartel local.
let osStorePending = false;

/** Llamar al arrancar el pedido al OS. `waitMs`: cuánto esperar antes de volver al cartel local. */
export function markOsStorePending(waitMs = 4000) {
  osStorePending = true;
  syncSnapshotAndEmit();
  if (typeof setTimeout === "function") {
    setTimeout(() => {
      if (!osStorePending) return;
      osStorePending = false;
      syncSnapshotAndEmit();
    }, waitMs);
  }
}

/** @param {{open: boolean, message?: string, opensAt?: string|null}|null} store  lo que devuelve getStoreState */
export function setOsStoreStatus(store, { testMode = false } = {}) {
  osStorePending = false;
  osStore = store && typeof store.open === "boolean" ? store : null;
  // Modo prueba (?prueba=CLAVE confirmada por el OS): se ve abierto aunque el horario diga cerrado.
  if (testMode) osStore = { ...(osStore ?? {}), open: true, testMode: true };
  syncSnapshotAndEmit();
}

function refreshSnapshot(date = null) {
  const nextSnapshot = getStoreStatus(date);
  const nextKey = getSnapshotKeyFromStatus(nextSnapshot);

  if (currentSnapshot && currentSnapshotKey === nextKey) {
    return false;
  }

  currentSnapshot = nextSnapshot;
  currentSnapshotKey = nextKey;
  return true;
}

function syncSnapshotAndEmit(date = null) {
  if (refreshSnapshot(date)) {
    emitChange();
  }
}

function handleVisibilityChange() {
  if (typeof document === "undefined") return;
  if (document.visibilityState === "visible") {
    syncSnapshotAndEmit();
  }
}

let safetyIntervalId = null;

function startClock() {
  if (typeof window === "undefined" || tickTimeoutId != null) return;

  const scheduleNextTick = () => {
    const now = getNowDate().getTime();
    const msUntilNextMinute = 60_000 - (now % 60_000);
    tickTimeoutId = window.setTimeout(() => {
      tickTimeoutId = null;
      syncSnapshotAndEmit();
      scheduleNextTick();
    }, msUntilNextMinute + 50);
  };

  scheduleNextTick();
  // Red de seguridad cada 30 s (timers throttleados en pestañas en segundo
  // plano): la franja de la promo triple se re-evalúa sin recargar.
  if (safetyIntervalId == null) {
    safetyIntervalId = window.setInterval(() => syncSnapshotAndEmit(), 30_000);
  }
}

function stopClock() {
  if (typeof window !== "undefined" && safetyIntervalId != null) {
    window.clearInterval(safetyIntervalId);
  }
  safetyIntervalId = null;
  if (typeof window !== "undefined" && tickTimeoutId != null) {
    window.clearTimeout(tickTimeoutId);
  }
  tickTimeoutId = null;
}

function addBrowserListeners() {
  if (typeof window === "undefined" || hasBrowserListeners) return;

  window.addEventListener("focus", syncSnapshotAndEmit);
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", handleVisibilityChange);
  }
  hasBrowserListeners = true;
}

function removeBrowserListeners() {
  if (typeof window === "undefined" || !hasBrowserListeners) return;

  window.removeEventListener("focus", syncSnapshotAndEmit);
  if (typeof document !== "undefined") {
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  }
  hasBrowserListeners = false;
}

function subscribe(listener) {
  subscribers.add(listener);

  if (subscribers.size === 1) {
    refreshSnapshot();
    addBrowserListeners();
    startClock();
  }

  return () => {
    subscribers.delete(listener);

    if (subscribers.size === 0) {
      stopClock();
      removeBrowserListeners();
    }
  };
}

export function getArgentinaTimeParts(date = null) {
  const resolvedDate = date instanceof Date ? date : getNowDate();
  let parts;
  try {
    if (!argentinaDateTimeFormatter) throw new Error("no Intl formatter");
    parts = argentinaDateTimeFormatter
      .formatToParts(resolvedDate)
      .reduce((acc, part) => {
        if (part.type !== "literal") {
          acc[part.type] = part.value;
        }
        return acc;
      }, {});
  } catch {
    parts = getArgentinaPartsManual(resolvedDate);
  }
  const day = WEEKDAY_INDEX[parts.weekday];
  const hour = Number(parts.hour);
  const minute = Number(parts.minute);

  return {
    day,
    dayOfMonth: Number(parts.day),
    month: Number(parts.month),
    year: Number(parts.year),
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
    hour,
    minute,
    minutes: hour * 60 + minute,
  };
}

// Precio del flash 30% atado al HORARIO DEL PEDIDO, no al momento en que se
// agrega al carrito: si eligen "Más tarde" para un horario que cae a partir
// de FLASH_15_END_MINUTES, el precio se calcula como si ya hubiera pasado
// esa hora (sin promo), aunque "ahora" sí esté dentro de la ventana. Así no
// se puede agendar un pedido para después de las 21 y pagar igual el 30% off.
// Devuelve el Date a pasarle a getBurgerPriceInfo/getBurgerPrice.
export function getPricingDateForWhen({ whenMode, whenSlot, now = null } = {}) {
  const resolvedNow = now instanceof Date ? now : getNowDate();
  if (whenMode !== "Mas tarde" || !whenSlot) return resolvedNow;

  const match = /^(\d{2}):(\d{2})$/.exec(String(whenSlot));
  if (!match) return resolvedNow;
  const slotMinutes = Number(match[1]) * 60 + Number(match[2]);
  if (slotMinutes < FLASH_15_END_MINUTES) return resolvedNow;

  const parts = getArgentinaTimeParts(resolvedNow);
  if (parts.dateKey !== FLASH_15_DATE_KEY) return resolvedNow;

  // Empuja el "ahora" usado para precios a un minuto después del cierre del
  // flash, sin tocar nada más: mismo día, misma recomendada del día, etc.
  const minutesPastEnd = FLASH_15_END_MINUTES + 1 - parts.minutes;
  return new Date(resolvedNow.getTime() + minutesPastEnd * 60_000);
}

// Instante exacto (epoch ms) en que termina el flash, para el countdown en
// tiempo real (segundo a segundo) del banner — ver
// components/promos/Flash15Banner.jsx. Independiente del reloj de a minuto
// que usa el resto del sitio (ver startClock más abajo).
export function getFlash15EndTimestamp() {
  const hh = String(Math.floor(FLASH_15_END_MINUTES / 60)).padStart(2, "0");
  const mm = String(FLASH_15_END_MINUTES % 60).padStart(2, "0");
  return Date.parse(`${FLASH_15_DATE_KEY}T${hh}:${mm}:00-03:00`);
}

function buildStatusState(overrides = {}) {
  return {
    stateId: "alwaysOpen",
    isOpenNow: true,
    isClosed: false,
    isBeforeOpening: false,
    showBanner: false,
    showInlineNotice: false,
    statusTone: "open",
    bannerTitle: "",
    bannerSubtitle: "",
    inlineTitle: "",
    inlineSubtext: "",
    reopenText: "",
    closedActionLabel: "",
    closedToastText: "",
    canPreviewMenu: true,
    isTriplePromoVisible: false,
    isTriplePromoLive: false,
    isTriplePromoPricingActive: false,
    isDailyFeaturePromoActive: false,
    dailyFeatureBurgerId: null,
    dailyFeatureWeekdayLabel: "",
    dailyFeatureEyebrow: null,
    showPromoHero: false,
    promoHeroKicker: "",
    promoHeroTitle: "",
    promoHeroSubtitle: "",
    promoHeroFootnote: "",
    promoHeroCtaLabel: "",
    promoHeroTargetId: "bacon",
    ...overrides,
  };
}

function getFridayPromoStatus(parts) {
  if (parts.dateKey !== FRIDAY_TRIPLE_PROMO_DATE_KEY) {
    return null;
  }

  return buildStatusState({
    stateId: "fridayOpenPromo",
    showBanner: true,
    statusTone: "promoLive",
    bannerTitle: "Triples al precio de dobles",
    bannerSubtitle: "Solo hoy viernes",
    isTriplePromoVisible: true,
    isTriplePromoLive: true,
    isTriplePromoPricingActive: true,
    showPromoHero: true,
    promoHeroTitle: "TRIPLES AL PRECIO DE DOBLES",
    promoHeroSubtitle: "Solo hoy",
    promoHeroCtaLabel: "Pedi ahora",
  });
}

const DAY_NAMES = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
];

// Horarios: los datos reales viven en ./schedule.js (fuente única de
// verdad, fácil de editar sin tocar esta lógica). Acá solo se normalizan
// ("HH:MM" → minutos) y se resuelve la prioridad para un día dado:
//   1. Excepción puntual en DATE_OVERRIDES (prioridad máxima)
//   2. Feriado (HOLIDAY_SCHEDULE) si la fecha está en FERIADOS_2026
//   3. Horario semanal normal (WEEKLY_SCHEDULE) según el día de la semana

function isFeriado(dateKey) {
  return FERIADOS_SET.has(dateKey);
}

function getShiftsForDay(day, dateKey) {
  if (Object.prototype.hasOwnProperty.call(DATE_OVERRIDES, dateKey)) {
    return DATE_OVERRIDES[dateKey].map(normalizeShift);
  }
  if (isFeriado(dateKey)) {
    return HOLIDAY_SCHEDULE.map(normalizeShift);
  }
  const weekdayKey = WEEKDAY_KEY_BY_INDEX[day];
  return WEEKLY_SCHEDULE[weekdayKey].map(normalizeShift);
}

function getActiveShift(day, minutes, dateKey = "") {
  const shifts = getShiftsForDay(day, dateKey);
  return shifts.find((s) => minutes >= s.open && minutes < s.close) ?? null;
}

// Número ordinal y creciente del turno "actual": cuenta cuántos turnos
// (mediodía/noche, contando también los especiales) ya CERRARON desde una
// fecha ancla fija. Solo avanza cuando un turno termina (no cuando arranca),
// así que un item marcado no disponible durante un turno sigue así mientras
// ese turno esté corriendo, y se repone apenas cierra (no recién cuando abre
// el siguiente). Se usa para saber si ya "cambió de turno" respecto a un
// momento anterior (ver isItemUnavailable en utils/availability.js), sin
// depender de horas exactas.
const SHIFT_EPOCH_MS = Date.UTC(2026, 0, 1);

// Turnos máximos por día (para que el ordinal sea estrictamente creciente
// entre días distintos, independientemente de cuántos turnos tenga cada uno).
const MAX_SHIFTS_PER_DAY = 4;

function getDaysSinceEpoch(parts) {
  return Math.floor(
    (Date.UTC(parts.year, parts.month - 1, parts.dayOfMonth) - SHIFT_EPOCH_MS) /
      86_400_000,
  );
}

export function getShiftOrdinal(date = null) {
  const resolvedDate = date instanceof Date ? date : getNowDate();
  const parts = getArgentinaTimeParts(resolvedDate);
  const daysSinceEpoch = getDaysSinceEpoch(parts);

  const shiftsToday = [...getShiftsForDay(parts.day, parts.dateKey)].sort(
    (a, b) => a.open - b.open,
  );
  // Cuántos turnos de hoy ya cerraron (>= su hora de cierre).
  const shiftsClosedToday = shiftsToday.filter(
    (s) => parts.minutes >= s.close,
  ).length;

  return daysSinceEpoch * MAX_SHIFTS_PER_DAY + shiftsClosedToday;
}

// Ordinal del turno "mediodia" o "noche" de una fecha dada (formato
// "YYYY-MM-DD"), para poder registrar a mano en qué turno se marcó un item
// como no disponible sin tener que calcular el número manualmente. Busca,
// entre los turnos de ese día, el que abre más cerca de mediodía (12:00) o
// el que abre después de las 18:00, respectivamente.
export function getNamedShiftOrdinal(dateKey, shiftName) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const daysSinceEpoch = getDaysSinceEpoch({ year, month, dayOfMonth: day });

  // El weekday real solo importa para los turnos habituales (SHIFTS); los
  // especiales/feriados se resuelven por dateKey sin mirar el día.
  const weekday = new Date(Date.UTC(year, month - 1, day, 12)).getUTCDay();
  const shiftsThatDay = [...getShiftsForDay(weekday, dateKey)].sort(
    (a, b) => a.open - b.open,
  );

  const target =
    shiftName === "noche"
      ? shiftsThatDay
          .filter((s) => s.open >= 18 * 60)
          .sort((a, b) => a.open - b.open)[0]
      : shiftsThatDay
          .filter((s) => s.open < 18 * 60)
          .sort(
            (a, b) => Math.abs(a.open - 12 * 60) - Math.abs(b.open - 12 * 60),
          )[0];

  if (!target) return null;

  // Turnos que ya cerraron antes que este (sin contar al propio target):
  // el item sigue no disponible mientras el turno marcado no haya cerrado.
  const shiftsClosedBefore = shiftsThatDay.filter(
    (s) => s.close < target.close,
  ).length;
  return daysSinceEpoch * MAX_SHIFTS_PER_DAY + shiftsClosedBefore;
}

function getNextShift(day, minutes, dateKey = "") {
  // Busca el próximo turno dentro de los próximos 7 días (incluyendo hoy)
  for (let offset = 0; offset <= 7; offset++) {
    const checkDay = (day + offset) % 7;
    let shiftsToday;
    if (offset === 0) {
      shiftsToday = [...getShiftsForDay(checkDay, dateKey)].sort(
        (a, b) => a.open - b.open,
      );
    } else {
      // No conocemos el dateKey real de días futuros acá, así que solo
      // aplicamos el horario semanal normal (sin overrides ni feriados).
      shiftsToday = getShiftsForDay(checkDay, "").sort(
        (a, b) => a.open - b.open,
      );
    }
    for (const shift of shiftsToday) {
      if (offset > 0 || minutes < shift.open) {
        return { shift, dayOffset: offset };
      }
    }
  }
  return null;
}

function getNextOpenText(parts) {
  if (FORCE_CLOSED) return "Volvemos pronto";

  const { day, minutes, dateKey } = parts;
  const next = getNextShift(day, minutes, dateKey);
  if (!next) return "Volvemos pronto";

  const { shift, dayOffset } = next;
  if (dayOffset === 0) return `Podés pedir desde las ${shift.label}`;
  if (dayOffset === 1) return `Podés pedir mañana desde las ${shift.label}`;
  return `Podés pedir el ${DAY_NAMES[(day + dayOffset) % 7]} desde las ${shift.label}`;
}

// Texto del banner de local cerrado ("cerrados. abrimos hoy a las 19:30.").
// Solo cambia cómo se presenta: usa el mismo próximo turno que getNextOpenText.
function getClosedBannerMessage(parts) {
  if (FORCE_CLOSED) return "cerrados. volvemos pronto.";
  const { day, minutes, dateKey } = parts;
  const next = getNextShift(day, minutes, dateKey);
  if (!next) return "cerrados. volvemos pronto.";
  const { shift, dayOffset } = next;
  if (dayOffset === 0) return `cerrados. abrimos hoy a las ${shift.label}.`;
  if (dayOffset === 1) return `cerrados. abrimos mañana a las ${shift.label}.`;
  return `cerrados. abrimos el ${DAY_NAMES[(day + dayOffset) % 7]} a las ${shift.label}.`;
}

// Al abrir, hay una ventana de "pre-pedido" antes de que arranque la cocina
// ("ya podés hacer tu pedido, empezamos a cocinar a las X").
const PREORDER_WINDOW_MINUTES = 30;

function formatMinutesLabel(minutes) {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// Determina si el turno activo está en fase de pre-pedido (recién abrió,
// cocina todavía no arrancó) o de cocina (ya se puede cocinar y entregar).
function getRelevantShiftInfo(day, minutes, dateKey = "") {
  const shifts = getShiftsForDay(day, dateKey);

  for (const shift of shifts) {
    // Algunos turnos (ver DATE_OVERRIDES en schedule.js) definen su propio
    // cookingStart en vez de usar la ventana normal de PREORDER_WINDOW_MINUTES.
    const cookingStart =
      shift.cookingStart ?? shift.open + PREORDER_WINDOW_MINUTES;
    if (minutes >= shift.open && minutes < cookingStart) {
      return { phase: "preorder", shift, cookingStart };
    }
    if (minutes >= cookingStart && minutes < shift.close) {
      return { phase: "cooking", shift, cookingStart };
    }
  }
  return null;
}

// Día del Amigo: prefijo breve en el banner de estado, sin tocar la lógica
// de horarios/fases. Solo activo el 2026-07-20; quitar este bloque (o la
// condición de dateKey) para revertir.
const FRIENDS_DAY_DATE_KEY = "2026-07-20";
const FRIENDS_DAY_BANNER_PREFIX = "DÍA DEL AMIGO 🍔 · ";

function applyFriendsDayPrefix(bannerState, dateKey) {
  if (dateKey !== FRIENDS_DAY_DATE_KEY) return bannerState;
  return {
    ...bannerState,
    message: `${FRIENDS_DAY_BANNER_PREFIX}${bannerState.message}`,
  };
}

function getBannerState(parts) {
  const { day, minutes, dateKey } = parts;

  if (FORCE_CLOSED) {
    return applyFriendsDayPrefix(
      {
        type: "closed",
        message: getClosedBannerMessage(parts),
      },
      dateKey,
    );
  }

  if (isTempClosureActive(parts)) {
    return applyFriendsDayPrefix(
      { type: "closed", message: TEMP_CLOSURE.message },
      dateKey,
    );
  }

  const info = getRelevantShiftInfo(day, minutes, dateKey);

  if (info?.phase === "preorder") {
    const cookingLabel = formatMinutesLabel(info.cookingStart);
    return applyFriendsDayPrefix(
      {
        type: "preorder",
        message: `Ya podés hacer tu pedido. Empezamos a cocinar a las ${cookingLabel}.`,
      },
      dateKey,
    );
  }

  if (info?.phase === "cooking") {
    // TEMP ARGENTINA MATCH DAY: si el shift trae cookingMessage, se usa tal cual
    // (sin horario de cierre). Revertir: quitar `cookingMessage` del shift.
    if (info.shift.cookingMessage) {
      return applyFriendsDayPrefix(
        { type: "cooking", message: info.shift.cookingMessage },
        dateKey,
      );
    }
    const closeLabel = formatMinutesLabel(info.shift.close);
    return applyFriendsDayPrefix(
      {
        type: "cooking",
        message: `Estamos cocinando. Podés pedir hasta las ${closeLabel}.`,
      },
      dateKey,
    );
  }

  if (SOLD_OUT_NOTICE && dateKey === SOLD_OUT_NOTICE_DATE) {
    return applyFriendsDayPrefix(
      { type: "closed", message: SOLD_OUT_NOTICE },
      dateKey,
    );
  }

  return applyFriendsDayPrefix(
    {
      type: "closed",
      message: getClosedBannerMessage(parts),
    },
    dateKey,
  );
}

// `forceOpen`: solo el modo de prueba fuera de producción (utils/testMode.js).
export function getStoreStatus(date = null, { forceOpen = TEST_FORCE_OPEN } = {}) {
  const resolvedDate = date instanceof Date ? date : getNowDate();
  const parts = getArgentinaTimeParts(resolvedDate);
  const promoStatus = getFridayPromoStatus(parts);
  const dailyFeature = getDailyFeature(resolvedDate);
  const nextOpenText = getNextOpenText(parts);
  // Con el checkout del OS prendido, el OS decide (el servidor igual rechaza fuera de horario); si no, el
  // horario local y el modo de prueba.
  const isOpenNow = osStore
    ? osStore.open
    : forceOpen ||
      (!FORCE_CLOSED &&
        !isTempClosureActive(parts) &&
        (FORCE_OPEN ||
          getActiveShift(parts.day, parts.minutes, parts.dateKey) !== null));

  // Campaña regalo: mientras la ventana esta activa, ninguna otra promo
  // (recomendada del dia, triple=doble) compite ni se acumula con el descuento.
  const isRegaloActive = isRegaloWindowActive(parts);
  // Coca de regalo con dobles y triples: mientras dura reemplaza a la
  // recomendada del dia (card y precio promo) para no acumular promos.
  const isCokeGiftActive = isCokePromoWindowActive(parts);
  const suspendDailyFeature = isRegaloActive || isCokeGiftActive;
  const baseStatus = (!isRegaloActive && promoStatus) || buildStatusState();
  const closedOverrides = isOpenNow
    ? {}
    : {
        isOpenNow: false,
        isClosed: true,
        canPreviewMenu: true,
        statusTone: "closed",
        closedActionLabel: "Pedido listo",
        closedToastText: "El local está cerrado ahora",
        reopenText: nextOpenText,
      };

  // Con el OS mandando: cerrado = su mensaje; abierto = nunca un cartel de cerrado del horario local.
  const realBannerState = getBannerState(parts);
  const bannerState = osStore
    ? osStore.open
      ? osStore.testMode
        ? { type: "cooking", message: "modo de prueba: los pedidos que hagas son de PRUEBA." }
        : realBannerState?.type === "closed"
          ? null
          : realBannerState
      : { type: "closed", message: osStore.message || "Estamos cerrados." }
    : forceOpen && realBannerState.type === "closed"
      ? { type: "cooking", message: "modo de prueba: abierto." }
      : osStorePending && realBannerState?.type === "closed"
        ? null
        : realBannerState;

  const isFlash15Active =
    parts.dateKey === FLASH_15_DATE_KEY && parts.minutes < FLASH_15_END_MINUTES;
  // Reemplaza al banner del flash el resto del día en que se cortó (se
  // vendió todo): mismo dateKey, después del cierre. Al otro día el dateKey
  // ya no matchea y se apaga solo, sin que haga falta volver a tocar esto.
  const isFlash15SoldOut =
    parts.dateKey === FLASH_15_DATE_KEY && parts.minutes >= FLASH_15_END_MINUTES;

  return {
    ...parts,
    ...baseStatus,
    ...closedOverrides,
    isRegaloActive,
    isCokeGiftActive,
    isFlash15Active,
    isFlash15SoldOut,
    isDailyFeaturePromoActive:
      !suspendDailyFeature && dailyFeature !== null && dailyFeature.prices !== null,
    dailyFeatureBurgerId: suspendDailyFeature ? null : dailyFeature?.burgerId || null,
    dailyFeatureWeekdayLabel: dailyFeature?.weekdayLabel || "",
    dailyFeatureEyebrow: dailyFeature?.eyebrow || null,
    nextOpenText,
    bannerState,
    showClosedBanner: bannerState?.type === "closed",
    osOpen: osStore ? osStore.open : null,
    osMessage: osStore && !osStore.open ? osStore.message || "" : null,
  };
}

const DAY_ABBR = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];

// Versión compacta de formatMinutesLabel: sin minutos cuando caen en :00
// (ej. "12"), con minutos cuando no (ej. "12:30"). Mismos valores que usa
// el banner, solo cambia cómo se muestran acá para que quede corto.
function formatCompactMinutesLabel(minutes) {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  if (m === 0) return String(h).padStart(2, "0");
  return formatMinutesLabel(minutes);
}

// Horario completo de hoy, para mostrar debajo del banner de estado.
// Reutiliza los mismos turnos (ver ./schedule.js) y los mismos valores
// (cookingStart, close) que usa el banner para sus mensajes de
// pre-pedido/cocina — así nunca queda desincronizado.
export function getTodaySchedule(date = null) {
  const parts = getArgentinaTimeParts(
    date instanceof Date ? date : getNowDate(),
  );
  const shifts = getShiftsForDay(parts.day, parts.dateKey);
  const dayLabel = DAY_ABBR[parts.day];

  if (shifts.length === 0) {
    return { dayLabel, ranges: [], isClosed: true };
  }

  const ranges = shifts.map((shift) => {
    const cookingStart =
      shift.cookingStart ?? shift.open + PREORDER_WINDOW_MINUTES;
    return `${formatCompactMinutesLabel(cookingStart)}–${formatCompactMinutesLabel(shift.close)}`;
  });

  return { dayLabel, ranges, isClosed: false };
}

function getSnapshot() {
  if (!currentSnapshot) {
    refreshSnapshot();
  }

  return currentSnapshot;
}

export function useStoreStatus() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
