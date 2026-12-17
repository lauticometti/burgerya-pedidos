// Estado de la tienda que manda el OS (checkout web, bloque 1): por ahora el STOCK.
//
// Valen las DOS marcas (11/12): lo que dice menu.js (isAvailable, unavailableSince/Shift, notice...,
// que se repone solo al cambiar de turno, utils/availability.js) y, encima, lo que marcan los dueños en
// el OS. El servidor del OS aplica exactamente lo mismo, así nada que la web muestre disponible se
// rechaza al confirmar. Si el OS no responde, la web sigue con menu.js tal cual.

import { useSyncExternalStore } from "react";
import * as menu from "../data/menu";
import { isOsCheckoutEnabled, OS_FUNCTIONS_URL } from "./osCheckout";
import { pruebaField } from "./pruebaKey";
import { markOsStorePending, setOsStoreStatus } from "./storeClosedMode";
import { getEffectiveForcedRemovals } from "./availability";

const EVENT = "burgerya:store-state";
let version = 0;

// Campos de stock que menu.js usaba a mano y que, con el OS, pasan a venir de ahí.
const STOCK_FIELDS = [
  "unavailableSince",
  "unavailableShift",
  "unavailableUntil",
  "unavailableReason",
  "notice",
  "noticeSince",
  "noticeShift",
  "noticeUntil",
  "forcedRemovals",
  "forcedRemovalsUntil",
];

const PRODUCT_LISTS = ["burgers", "extras", "papas", "dips", "bebidas"];

/**
 * Campos de stock de UN producto según el estado del OS (puro, para tests).
 * @param {object} item  producto de menu.js
 * @param {{products: Record<string, {until: string|null, notice?: string}>, ingredients: Record<string, {until: string|null, notice?: string}>}} stock
 */
export function stockFieldsFor(item, stock) {
  const out = { isAvailable: 1 };
  const mark = stock?.products?.[item.id];
  if (mark) {
    out.isAvailable = 0;
    if (mark.until) out.unavailableUntil = mark.until;
    if (mark.notice) out.unavailableReason = mark.notice;
  }
  const forced = (item.removableIngredients || []).filter((r) => stock?.ingredients?.[r.id]);
  if (forced.length) {
    const marks = forced.map((r) => stock.ingredients[r.id]);
    out.forcedRemovals = forced.map((r) => ({ id: r.id, label: r.label }));
    out.notice = forced.map((r, i) => marks[i].notice || `Sin ${r.label.toLowerCase()}`).join(" · ");
    // Vence cuando vence la primera marca; las que duran "hasta reponer" no vencen solas.
    const untils = marks.map((m) => m.until).filter(Boolean).sort();
    if (untils.length === marks.length) {
      out.forcedRemovalsUntil = untils[0];
      out.noticeUntil = untils[0];
    }
  } else if (mark?.notice && item.removableIngredients) {
    out.notice = mark.notice;
  }
  return out;
}

// Lo que decía menu.js antes de la primera marca del OS (para poder volver a eso cuando el OS saca su marca).
const ORIGINAL = new WeakMap();
function originalStock(item) {
  if (!ORIGINAL.has(item)) {
    const o = {};
    for (const f of ["isAvailable", ...STOCK_FIELDS]) if (item[f] !== undefined) o[f] = item[f];
    ORIGINAL.set(item, o);
  }
  return ORIGINAL.get(item);
}

/**
 * Campos de stock finales de UN producto: los de menu.js y, encima, los del OS (puro, para tests).
 * Producto marcado en el OS: no disponible con la hora del OS (sin la reposición por turno de menu.js).
 * Ingredientes marcados en el OS: se sacan y su aviso pisa al de menu.js; lo que ya sacaba menu.js se suma.
 */
export function mergedStockFields(original, item, stock) {
  const out = { ...original };
  const os = stockFieldsFor(item, stock);
  if (stock?.products?.[item.id]) {
    for (const f of ["unavailableSince", "unavailableShift", "unavailableUntil", "unavailableReason"]) delete out[f];
    out.isAvailable = 0;
    if (os.unavailableUntil) out.unavailableUntil = os.unavailableUntil;
    if (os.unavailableReason) out.unavailableReason = os.unavailableReason;
  }
  if (os.forcedRemovals) {
    const fromMenu = getEffectiveForcedRemovals(original).filter((r) => !os.forcedRemovals.some((x) => x.id === r.id));
    out.forcedRemovals = [...fromMenu, ...os.forcedRemovals];
    delete out.forcedRemovalsUntil;
    if (os.forcedRemovalsUntil && !fromMenu.length) out.forcedRemovalsUntil = os.forcedRemovalsUntil;
  }
  if (os.notice) {
    for (const f of ["noticeSince", "noticeShift", "noticeUntil"]) delete out[f];
    out.notice = os.notice;
    if (os.noticeUntil) out.noticeUntil = os.noticeUntil;
  }
  return out;
}

/** Suma el stock del OS al de menu.js (mutando los productos, que la web lee directo). */
export function applyStoreState(state, lists = menu) {
  if (!state?.stock) return;
  for (const name of PRODUCT_LISTS) {
    for (const item of lists[name] || []) {
      const original = originalStock(item);
      for (const f of ["isAvailable", ...STOCK_FIELDS]) delete item[f];
      Object.assign(item, mergedStockFields(original, item, state.stock));
    }
  }
  version += 1;
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
}

/** Pide el estado al OS (protocolo callable, sin SDK). Silencioso si falla. */
export async function loadOsStoreState() {
  if (!isOsCheckoutEnabled()) return null;
  try {
    const res = await fetch(`${OS_FUNCTIONS_URL}/getStoreState`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: { ...pruebaField() } }),
    });
    const body = await res.json();
    if (!res.ok || body.error) return null;
    applyStoreState(body.result);
    setOsStoreStatus(body.result?.store ?? null, { testMode: body.result?.testMode === true });
    return body.result;
  } catch {
    return null;
  }
}

/**
 * Pide el estado al OS ahora y cada minuto (y al volver a la pestaña), así el cierre manual ("cerramos hasta las
 * 22:45") aparece y se levanta sin que el cliente recargue.
 */
export function startOsStoreStatePolling() {
  if (isOsCheckoutEnabled()) markOsStorePending();
  loadOsStoreState();
  if (!isOsCheckoutEnabled() || typeof window === "undefined") return;
  setInterval(loadOsStoreState, 60_000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") loadOsStoreState();
  });
}

/** Para que la app vuelva a dibujarse cuando llega el estado del OS. */
export function useStoreStateVersion() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener(EVENT, cb);
      return () => window.removeEventListener(EVENT, cb);
    },
    () => version,
    () => 0,
  );
}
