// CHEESE TRIPLE ENTRETIEMPO — solo el domingo 06/12/2026, de 22:00 a 23:00
// hora de Buenos Aires: Cheese triple al precio de la doble ($15.500).
// La fecha y la franja se evalúan en America/Argentina/Buenos_Aires (no en la
// zona del celular). No se combina con cupones ni regalos (reusa `comboLocked`).
//
// Para reusarla otro día: cambiá DATE_KEY, START/END y el precio.
// ¿Se terminó la carne? Poné TRIPLE_PROMO_ENABLED en false.
import { TEST_FORCE_TRIPLE_PROMO } from "./testMode";

export const TRIPLE_PROMO_ENABLED = true;
export const TRIPLE_PROMO_DATE_KEY = "2026-12-06";
export const TRIPLE_PROMO_START_MINUTES = 22 * 60;
export const TRIPLE_PROMO_END_MINUTES = 23 * 60;
export const TRIPLE_PROMO_OFFER_ID = "cheese-triple-entretiempo";
export const TRIPLE_PROMO_BURGER_ID = "cheese";
export const TRIPLE_PROMO_SIZE = "triple";
export const TRIPLE_PROMO_PRICE = 15500;
export const TRIPLE_PROMO_TAG = "22 a 23 · solo hoy";
export const TRIPLE_PROMO_ADDED_MESSAGE = "cheese triple agregada al carrito.";
export const TRIPLE_PROMO_BLOCKED_MESSAGE =
  "La promo de la cheese triple no se combina con cupones ni regalos.";

// parts = { dateKey, minutes } en hora de Buenos Aires (getArgentinaTimeParts).
// Franja [22:00, 23:00): a las 23:00 en punto ya está apagada.
export function isTriplePromoActive(parts, { forced = TEST_FORCE_TRIPLE_PROMO } = {}) {
  if (!TRIPLE_PROMO_ENABLED) return false;
  if (forced) return true;
  return (
    parts?.dateKey === TRIPLE_PROMO_DATE_KEY &&
    parts.minutes >= TRIPLE_PROMO_START_MINUTES &&
    parts.minutes < TRIPLE_PROMO_END_MINUTES
  );
}

export function hasTriplePromoInCart(items = []) {
  return items.some((it) => it.meta?.comboLockedBy === TRIPLE_PROMO_OFFER_ID);
}
