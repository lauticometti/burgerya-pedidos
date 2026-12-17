// El pedido en curso, guardado en el celular para poder volver al seguimiento.
// La página /su-envio (del OS, mismo dominio) usa la misma clave y lo borra
// cuando el pedido termina o se cancela.
import { safeStorage } from "./safeStorage";

export const CURRENT_ORDER_KEY = "burgerya:pedido-en-curso";
const MAX_AGE_MS = 12 * 60 * 60 * 1000;
const storage = safeStorage();

export function saveCurrentOrder({ number, token }, now = Date.now()) {
  if (!token) return;
  storage.setItem(CURRENT_ORDER_KEY, JSON.stringify({ number, token, at: now }));
}

export function readCurrentOrder(now = Date.now()) {
  try {
    const saved = JSON.parse(storage.getItem(CURRENT_ORDER_KEY) || "null");
    if (!saved?.token || !/^[A-Za-z0-9_-]{8,64}$/.test(saved.token)) return null;
    return now - saved.at < MAX_AGE_MS ? saved : null;
  } catch {
    return null;
  }
}
