// Promo de un día: 3 dobles a elección (American, Lautiboom o Bacon) con
// papas y 3 bebidas de 600 a elección por $50.000. El sistema todavía no la
// cobra solo: el cartel arma el pedido y lo manda por WhatsApp, y en el local
// lo cargan con descuento manual. Se apaga sola al cambiar de día.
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

export function isCombo3Day(dateKey) {
  return COMBO3_DATE_KEYS.includes(dateKey);
}

/** Texto del WhatsApp: un pedido claro para cargar tal cual en el sistema. */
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
