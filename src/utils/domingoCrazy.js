// DOMINGO CRAZY — solo el domingo 29/11/2026 (por FECHA, no por día de la
// semana): Cheese doble al precio de la simple. Se apaga sola desde el 30/11.
// No se combina con cupones ni regalos (reusa el bloqueo `comboLocked`).
//
// ¿Se terminó la carne? Poné DOMINGO_CRAZY_ENABLED en false.
export const DOMINGO_CRAZY_ENABLED = true;
export const DOMINGO_CRAZY_DATE_KEY = "2026-11-29";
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
