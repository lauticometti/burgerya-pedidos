// DOMINGO CRAZY — solo el domingo 13/12/2026 (por FECHA, no por día de la
// semana): Cheese doble al precio de la simple. Se apaga sola desde el 14/12.
// No se combina con cupones ni regalos (reusa el bloqueo `comboLocked`).
//
// ¿Se terminó la carne? Poné DOMINGO_CRAZY_ENABLED en false.
export const DOMINGO_CRAZY_ENABLED = true;
// ¿Se vendieron las 40? Poné DOMINGO_CRAZY_SOLD_OUT en true: el banner queda
// con "agotadas" y manda a la recomendada, la Cheese doble vuelve a su precio
// normal y quien ya la tenía en el carrito a $11.500 puede terminar el pedido.
export const DOMINGO_CRAZY_SOLD_OUT = false;
export const DOMINGO_CRAZY_DATE_KEY = "2026-12-13";
export const DOMINGO_CRAZY_OFFER_ID = "domingo-crazy";
export const DOMINGO_CRAZY_BURGER_ID = "cheese";
export const DOMINGO_CRAZY_SIZE = "doble";
export const DOMINGO_CRAZY_PRICE = 11500;
export const DOMINGO_CRAZY_BLOCKED_MESSAGE =
  "Domingo Crazy no se combina con cupones ni regalos.";

export function isDomingoCrazyDay(dateKey) {
  return DOMINGO_CRAZY_ENABLED && dateKey === DOMINGO_CRAZY_DATE_KEY;
}

export function hasDomingoCrazyInCart(items = []) {
  return items.some((it) => it.meta?.comboLockedBy === DOMINGO_CRAZY_OFFER_ID);
}

// Banner: "SOLO 40" es solo un sello de texto. La web NO cuenta cuántas se
// vendieron, así que nunca mostramos un "quedan X".
export const DOMINGO_CRAZY_LIMIT = 40;
// Apertura de la promo en hora argentina (offset -03:00 explícito: vale igual
// aunque el celular del cliente esté en otra zona horaria).
export const DOMINGO_CRAZY_OPENS_AT_TS = Date.parse(`${DOMINGO_CRAZY_DATE_KEY}T19:30:00-03:00`);

const pad2 = (n) => String(n).padStart(2, "0");

// Reloj del banner: antes de las 19:30 devuelve la cuenta regresiva
// "hh:mm:ss"; desde las 19:30, { isOpen: true }.
export function getDomingoCrazyCountdown(nowMs, opensAtMs = DOMINGO_CRAZY_OPENS_AT_TS) {
  const left = Math.ceil((opensAtMs - nowMs) / 1000);
  if (!(left > 0)) return { isOpen: true, label: "" };
  const h = Math.floor(left / 3600);
  const m = Math.floor((left % 3600) / 60);
  const s = left % 60;
  return { isOpen: false, label: `${pad2(h)}:${pad2(m)}:${pad2(s)}` };
}
