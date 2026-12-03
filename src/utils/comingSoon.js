import { bebidas, cervezas } from "../data/menu";
import { isComingSoon } from "./availability";

// Keys de carrito (mismas que createBebidaItem / createCervezaItem) de los
// productos marcados comingSoon en menu.js.
const COMING_SOON_KEYS = new Set([
  ...bebidas.filter(isComingSoon).map((b) => `bebida:${b.id}`),
  ...cervezas.filter(isComingSoon).map((c) => `cerveza:${c.id}`),
]);

/** Ítems del carrito que todavía no se venden (p. ej. un carrito guardado de antes). */
export function getComingSoonCartItems(items = [], keys = COMING_SOON_KEYS) {
  return items.filter((item) => (item?.qty || 0) > 0 && keys.has(item?.key));
}
