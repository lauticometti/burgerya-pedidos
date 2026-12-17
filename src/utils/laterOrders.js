// "Pedir para más tarde" en el carrito. Prendido desde el 16/12: el pedido entra al OS con su hora.
// Para apagarlo (botón gris con el aviso de abajo), poné LATER_ORDERS_ENABLED en false.
export const LATER_ORDERS_ENABLED = true;
export const LATER_ORDERS_OFF_MESSAGE = "no prometemos stock para más tarde.";

// Con más tarde apagado, cualquier "Mas tarde" (guardado o tocado) vale "Ahora".
export function normalizeWhenMode(mode, enabled = LATER_ORDERS_ENABLED) {
  if (mode === "Mas tarde") return enabled ? mode : "Ahora";
  return "Ahora";
}
