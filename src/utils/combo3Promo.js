// Promo de un día: 3 dobles a elección (American, Lautiboom o Bacon) con sus
// papas y 3 bebidas de 600 a elección por $50.000 (el envío aparte, como
// siempre). El cliente la arma en un popup y entra al carrito como una línea;
// el sistema la abre en ítems comunes (cada burger y cada bebida) para PEDIDOS
// y la comanda. Apagada con COMBO3_ENABLED. Para
// reusarla: flag en true y la fecha nueva en COMBO3_DATE_KEYS (el OS tiene su
// propia lista de fechas en PROMO3).
export const COMBO3_ENABLED = false;
export const COMBO3_DATE_KEYS = ["2026-12-22"];
export const COMBO3_PRICE = 50000;
export const COMBO3_BURGER_IDS = ["american", "lautiboom", "bacon"];
export const COMBO3_DRINK_IDS = [
  "coca_600",
  "coca_zero_600",
  "sprite_600",
  "aquarius_pera_600",
  "aquarius_manzana_600",
  "smart_water_591",
];

export function isCombo3Day(dateKey, enabled = COMBO3_ENABLED) {
  return enabled && COMBO3_DATE_KEYS.includes(dateKey);
}

/** Texto del WhatsApp (por si el sistema no contesta): un pedido claro para cargar tal cual. */
export function buildCombo3Message(burgerNames, drinkNames) {
  const lines = [
    "Hola! Quiero la promo de hoy ($50.000):",
    ...burgerNames.map((n, i) => `${i + 1}. ${n} doble + ${drinkNames[i]}`),
    "",
    "Nombre:",
    "Delivery (dirección) o retiro:",
    "Pago (efectivo o transferencia):",
  ];
  return lines.join("\n");
}

/** Línea del carrito: una sola, con las 3 burgers y las 3 bebidas elegidas. */
export function buildCombo3CartItem(burgers, drinks) {
  const burgerIds = burgers.map((b) => b.id);
  const drinkIds = drinks.map((d) => d.id);
  return {
    key: `promo3:${burgerIds.join("+")}:${drinkIds.join("+")}`,
    name: "3 dobles a elección",
    qty: 1,
    unitPrice: COMBO3_PRICE,
    extras: [],
    removedIngredients: [],
    papas: [],
    meta: {
      type: "promo",
      allowQty: false,
      picks: burgers.map((b) => ({ id: b.id, name: `${b.name} doble` })),
      description: `con papas · ${drinks.map((d) => d.label).join(", ")}`,
      promo3: { burgerIds, drinkIds },
    },
  };
}
