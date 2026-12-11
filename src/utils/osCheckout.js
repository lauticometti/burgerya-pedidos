// Checkout contra Burger Ya OS (Fase B, solo en pruebas locales).
//
// APAGADO por defecto: sin VITE_OS_FUNCTIONS_URL la web funciona igual que
// siempre (pedido por WhatsApp). Con la variable, el carrito se manda al
// servidor del OS, que recalcula precios, guarda el pedido y devuelve el
// enlace de seguimiento /su-envio/:token.
//
// El OS todavia NO replica promos, cupones ni regalos: si el carrito trae algo
// de eso, este adaptador lo marca como no soportado y el pedido sigue por
// WhatsApp (contingencia del piloto). El servidor ademas compara el total que
// vio el cliente con el suyo y rechaza si no coinciden.

import { safeRandomUUID } from "./uuid";

// "{host}" en la variable = la misma PC desde la que se abrió la web (así anda
// igual en http://localhost y desde el iPhone en http://192.168.x.x).
const withHost = (url) =>
  String(url || "").replace("{host}", typeof window === "undefined" ? "localhost" : window.location.hostname);
export const OS_FUNCTIONS_URL = withHost(import.meta.env.VITE_OS_FUNCTIONS_URL);
export const OS_TRACKING_ORIGIN = withHost(import.meta.env.VITE_OS_TRACKING_ORIGIN);

export function isOsCheckoutEnabled() {
  return Boolean(OS_FUNCTIONS_URL && OS_TRACKING_ORIGIN);
}

const ids = (list) => (list || []).map((x) => x?.id).filter(Boolean);
const PAPAS_KEYS = {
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

export function buildOsPayload({ idempotencyKey, form, phone, consent, lines, grandTotal, paysWithPesos = null }) {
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
  };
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

/** Llama a createOrder (protocolo callable de Firebase, sin SDK). */
export async function createOsOrder(payload) {
  const res = await fetch(`${OS_FUNCTIONS_URL}/createOrder`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: payload }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) {
    throw new Error(body.error?.message || "No pudimos registrar el pedido. Probá de nuevo o mandalo por WhatsApp.");
  }
  return body.result;
}

/** Cotización del servidor (precios, recomendada del día, regalo, envío). La web muestra esto, no recalcula. */
export async function quoteOsOrder({ lines, form }) {
  const isDelivery = form?.deliveryMode === "Delivery";
  const res = await fetch(`${OS_FUNCTIONS_URL}/quoteOrder`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      data: {
        lines,
        fulfillment: isDelivery ? "delivery" : "retiro",
        lat: isDelivery ? form?.selectedLocation?.lat : undefined,
        lng: isDelivery ? form?.selectedLocation?.lng : undefined,
      },
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) throw new Error(body.error?.message || "No pudimos cotizar el pedido.");
  return body.result;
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
  return { kind: "ok", total: quote.totalPesos, changed: quote.totalPesos !== localTotal };
}
