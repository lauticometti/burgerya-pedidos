// Checkout contra Burger Ya OS (Fase B, solo en pruebas locales).
//
// APAGADO por defecto: sin VITE_OS_FUNCTIONS_URL la web funciona igual que
// siempre (pedido por WhatsApp). Con la variable, el carrito se manda al
// servidor del OS, que recalcula precios, guarda el pedido y devuelve el
// enlace de seguimiento /su-envio/:token.
//
// El OS calcula la recomendada del día, el regalo de papas, los combos y los
// CUPONES que cargan los dueños en el OS (el cliente escribe el código en el
// paso 2). Las promos viejas de la web (Coca de regalo, picks, ofertas) no se
// migraron: si el carrito trae algo de eso, va por WhatsApp. WhatsApp queda
// SOLO como respaldo cuando el OS no responde. El servidor además
// compara el total que vio el cliente con el suyo y rechaza si no coinciden.

import { safeRandomUUID } from "./uuid";
import { pruebaField } from "./pruebaKey";

// "{host}" en la variable = la misma PC desde la que se abrió la web (así anda
// igual en http://localhost y desde el iPhone en http://192.168.x.x).
const withHost = (url) =>
  String(url || "").replace("{host}", typeof window === "undefined" ? "localhost" : window.location.hostname);
export const OS_FUNCTIONS_URL = withHost(import.meta.env.VITE_OS_FUNCTIONS_URL);
// Seguimiento: en la web publicada, el MISMO dominio del cliente (burgerya.com.ar/su-envio/:token; vercel.json lo
// sirve desde el OS por debajo), así nunca ve el dominio del OS. VITE_OS_TRACKING_ORIGIN solo se usa en desarrollo
// local, donde Vite no tiene ese rewrite.
export const OS_TRACKING_ORIGIN =
  import.meta.env.DEV && import.meta.env.VITE_OS_TRACKING_ORIGIN
    ? withHost(import.meta.env.VITE_OS_TRACKING_ORIGIN)
    : typeof window === "undefined"
      ? ""
      : window.location.origin;

export function isOsCheckoutEnabled() {
  return Boolean(OS_FUNCTIONS_URL);
}

const ids = (list) => (list || []).map((x) => x?.id).filter(Boolean);
const PAPAS_KEYS = {
  // Sección "papas extra" del menú y página /papas.
  "papas:chica": "porcion_extra",
  "papas:grande": "porcion_grande_solas",
  "papas:chica:solas": "porcion_extra",
  "papas:porcion_extra": "porcion_extra",
  "papas:porcion_grande_solas": "porcion_grande_solas",
};

/**
 * Carrito de la web → líneas del OS (sin precios: los calcula el servidor).
 * @returns {{ lines: object[], unsupported: string|null }}
 */
export function cartToOsLines(items) {
  const lines = [];
  for (const it of items || []) {
    const meta = it.meta || {};
    const qty = Number(it.qty);
    // Regalo de papas por monto: la línea de $0 la agrega el servidor; la web no la manda.
    if (meta.promoGiftId === "gift-papas-30k" || String(it.key) === "gift:papas:30k") continue;
    // Promo de 3 dobles: el sistema la abre en cada burger y cada bebida y le pone el precio.
    if (meta.promo3?.burgerIds?.length === 3 && meta.promo3?.drinkIds?.length === 3) {
      lines.push({ type: "promo3", productId: "promo3", qty, burgerIds: [...meta.promo3.burgerIds], drinkIds: [...meta.promo3.drinkIds] });
      continue;
    }
    if (meta.type === "burger" && meta.burgerId && meta.size) {
      // La recomendada del día la calcula el servidor (única oferta que se migró); cualquier otra oferta va por WhatsApp.
      const knownOffer = meta.offerId === "daily_feature";
      if ((meta.offerId && !knownOffer) || (!meta.offerId && meta.discountAmount > 0)) return { lines: [], unsupported: `${it.name} tiene una oferta` };
      if (meta.cokeGifts?.length || meta.isCokePromo || meta.picks?.length) {
        return { lines: [], unsupported: `${it.name} trae una promo` };
      }
      lines.push({
        type: "burger",
        productId: meta.burgerId,
        size: meta.size,
        qty,
        extraIds: ids(it.extras),
        removedIds: ids(it.removedIngredients),
        papasIds: ids(it.papas),
        ...(it.note ? { note: String(it.note) } : {}),
        // Combo: la bebida la agrega el servidor como ítem aparte a precio de combo.
        ...(meta.combo?.drinkId ? { comboDrinkId: String(meta.combo.drinkId) } : {}),
      });
      continue;
    }
    if (meta.type === "bebida" && String(it.key).startsWith("bebida:")) {
      lines.push({ type: "bebida", productId: String(it.key).slice("bebida:".length), qty });
      continue;
    }
    if (meta.type === "dip" && String(it.key).startsWith("dip:")) {
      lines.push({ type: "dip", productId: String(it.key).slice("dip:".length), qty });
      continue;
    }
    if (meta.type === "papas" && PAPAS_KEYS[it.key] && !(it.papas || []).length) {
      lines.push({ type: "papas", productId: PAPAS_KEYS[it.key], qty });
      continue;
    }
    return { lines: [], unsupported: `${it.name} todavía no se puede pedir por este medio` };
  }
  return { lines, unsupported: lines.length ? null : "carrito vacío" };
}

/** "21:30" de hoy en Argentina (UTC-3 fijo, sin horario de verano) → ISO. */
export function slotToIso(slot, now = new Date()) {
  const m = /^(\d{2}):(\d{2})$/.exec(String(slot || ""));
  if (!m) return null;
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return new Date(`${day}T${m[1]}:${m[2]}:00-03:00`).toISOString();
}

const PAY = { Efectivo: "efectivo", Transferencia: "transferencia", Mixto: "mixto" };

/**
 * "¿Con cuánto pagás?" (solo efectivo, opcional): pesos enteros o null. `error` si no alcanza para el total.
 * @returns {{ pesos: number|null, error: string|null }}
 */
export function parsePaysWith(input, total) {
  const digits = String(input ?? "").replace(/\D/g, "");
  if (!digits) return { pesos: null, error: null };
  const pesos = Number(digits);
  if (!pesos) return { pesos: null, error: null };
  if (typeof total === "number" && pesos < total) return { pesos, error: "Tiene que ser igual o mayor al total." };
  return { pesos, error: null };
}

export function buildOsPayload({ idempotencyKey, form, phone, consent, lines, grandTotal, paysWithPesos = null, couponCode = null }) {
  const isDelivery = form.deliveryMode === "Delivery";
  return {
    idempotencyKey,
    checkout: {
      customer: { name: form.name, phone },
      whatsappConsent: Boolean(consent),
      fulfillment: isDelivery ? "delivery" : "retiro",
      address: isDelivery
        ? {
            text: form.address,
            reference: form.cross || undefined,
            lat: form.selectedLocation?.lat,
            lng: form.selectedLocation?.lng,
          }
        : null,
      scheduledFor: form.whenMode === "Mas tarde" || form.whenMode === "Más tarde" ? slotToIso(form.whenSlot) : null,
      paymentMethod: PAY[form.pay] || "efectivo",
      mixedCashPesos: form.pay === "Mixto" ? Number(form.payCashAmount) || null : null,
      cashPaysWithPesos: form.pay === "Efectivo" && paysWithPesos ? paysWithPesos : null,
      notes: form.notes || undefined,
    },
    lines,
    expectedTotalPesos: grandTotal,
    ...(couponCode ? { couponCode } : {}),
  };
}

/**
 * Error del OS. `outage` = el OS no contestó o falló por dentro (red, 5xx, INTERNAL): ahí, y solo ahí, el
 * cliente puede mandar el pedido por WhatsApp. Si el OS contestó que algo no vale (stock, zona, cupón, total),
 * se muestra el motivo y el pedido NO se desvía a WhatsApp.
 */
export class OsError extends Error {
  constructor(message, outage) {
    super(message);
    this.outage = outage;
  }
}

const OUTAGE_STATUS = new Set(["INTERNAL", "UNAVAILABLE", "UNKNOWN", "DEADLINE_EXCEEDED", "DATA_LOSS"]);

/** POST a una función callable de Firebase (sin SDK). Lanza OsError. */
export async function callOs(name, data, fallbackMessage, fetchImpl = fetch) {
  let res;
  try {
    res = await fetchImpl(`${OS_FUNCTIONS_URL}/${name}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data }),
    });
  } catch {
    throw new OsError(fallbackMessage, true);
  }
  const body = await res.json().catch(() => null);
  if (!body) throw new OsError(fallbackMessage, true);
  if (body.error || !res.ok) {
    const status = String(body.error?.status || "");
    const outage = res.status >= 500 && !status ? true : OUTAGE_STATUS.has(status) || (!status && !res.ok);
    throw new OsError(outage ? fallbackMessage : body.error?.message || fallbackMessage, outage);
  }
  return body.result;
}

// Misma clave mientras el carrito y los datos no cambien: un doble clic o un
// reintento después de un corte no crean dos pedidos.
const KEY_STORAGE = "burgerya:os-checkout-key";
export function idempotencyKeyFor(payloadWithoutKey) {
  const fingerprint = JSON.stringify(payloadWithoutKey);
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(KEY_STORAGE) || "null");
    if (saved?.fingerprint === fingerprint) return saved.key;
    const key = safeRandomUUID();
    window.sessionStorage.setItem(KEY_STORAGE, JSON.stringify({ fingerprint, key }));
    return key;
  } catch {
    return safeRandomUUID();
  }
}

/** Llama a createOrder. */
export function createOsOrder(payload) {
  return callOs("createOrder", { ...payload, ...pruebaField() }, "No pudimos registrar el pedido. Probá de nuevo o mandalo por WhatsApp.");
}

/** Cotización del servidor (precios, recomendada, regalo, cupón, envío). La web muestra esto, no recalcula. */
export function quoteOsOrder({ lines, form, couponCode = null }) {
  const isDelivery = form?.deliveryMode === "Delivery";
  return callOs(
    "quoteOrder",
    {
      lines,
      fulfillment: isDelivery ? "delivery" : "retiro",
      lat: isDelivery ? form?.selectedLocation?.lat : undefined,
      lng: isDelivery ? form?.selectedLocation?.lng : undefined,
      ...(couponCode ? { couponCode } : {}),
      ...pruebaField(),
    },
    "No pudimos confirmar el total.",
  );
}

export const trackingUrl = (token) => `${OS_TRACKING_ORIGIN}/su-envio/${token}`;

/**
 * Qué mostrar del total que confirmó el OS (puro, para tests).
 * @param {{totalPesos: number|null, deliveryFeePesos: number|null}|null} quote  lo que devuelve quoteOrder
 * @param {number} localTotal  total que calculó la web
 * @param {{loading?: boolean, failed?: boolean, isDelivery?: boolean}} state
 */
export function confirmedTotalView(quote, localTotal, { loading = false, failed = false, isDelivery = false } = {}) {
  if (loading && !quote) return { kind: "loading", total: null, changed: false };
  if (failed || !quote) return { kind: "unavailable", total: null, changed: false };
  if (quote.totalPesos == null) return { kind: isDelivery ? "no-zone" : "unavailable", total: null, changed: false };
  // Con cupón el total baja a propósito: no es un "cambio de precios".
  const changed = quote.totalPesos !== localTotal && !(quote.discountPesos > 0);
  return { kind: "ok", total: quote.totalPesos, changed };
}
