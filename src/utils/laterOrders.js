// "Pedir para más tarde" en el carrito. Apagado: el botón queda gris con el
// aviso de abajo y todos los pedidos salen como "Ahora". Para volver a
// habilitarlo, poné LATER_ORDERS_ENABLED en true.
export const LATER_ORDERS_ENABLED = false;
export const LATER_ORDERS_OFF_MESSAGE = "no prometemos stock para más tarde.";

// Con más tarde apagado, cualquier "Mas tarde" (guardado o tocado) vale "Ahora".
export function normalizeWhenMode(mode, enabled = LATER_ORDERS_ENABLED) {
  if (mode === "Mas tarde") return enabled ? mode : "Ahora";
  return "Ahora";
}
