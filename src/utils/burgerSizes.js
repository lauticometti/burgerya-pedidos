// Talles de burger. La cuádruple (4 carnes) es solo de venta directa desde la
// fila de la burger que la tenga en menu.js (prices.cuadruple): no entra al
// popup ni a las promos. El id va sin tilde; en pantalla y comanda, con tilde.
import { getUnavailableReason, isItemUnavailable } from "./availability";

export const CUADRUPLE_SIZE = "cuadruple";

export function getSizeDisplayName(size) {
  return size === CUADRUPLE_SIZE ? "cuádruple" : size || "";
}

// Stock propio de un talle (burger.sizeStock[size]), con las mismas reglas de
// isAvailable que cualquier producto. Si la burger entera no está disponible,
// el talle tampoco.
export function isBurgerSizeUnavailable(burger, size) {
  return isItemUnavailable(burger) || isItemUnavailable(burger?.sizeStock?.[size]);
}

export function getBurgerSizeUnavailableReason(burger, size) {
  return getUnavailableReason(isItemUnavailable(burger) ? burger : burger?.sizeStock?.[size]);
}
