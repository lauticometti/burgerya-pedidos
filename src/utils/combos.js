// Combos = una línea de burger normal (meta.type "burger") con la bebida
// adentro (meta.combo). Así heredan agregados, quites, papas mejoradas,
// aclaraciones, edición y repricing sin un segundo sistema en el carrito.
import { bebidas, combos } from "../data/menu";
import { isItemUnavailable } from "./availability";

const SIZE_LETTERS = { simple: "S", doble: "D", triple: "T", cuadruple: "C" };

/** Las bebidas del combo con su entrada real de menu.js (precio y stock). */
export function getComboDrinks() {
  return combos.drinks
    .map((drink) => ({ ...drink, bebida: bebidas.find((b) => b.id === drink.id) }))
    .filter((drink) => drink.bebida)
    .map((drink) => ({ ...drink, unavailable: isItemUnavailable(drink.bebida) }));
}

export function isComboDrinkAvailable(drinkId) {
  return getComboDrinks().some((drink) => drink.id === drinkId && !drink.unavailable);
}

/** Ahorro real contra comprar la bebida suelta. */
export function getComboSavings(drink) {
  return Math.max((drink?.bebida?.price || 0) - combos.drinkPrice, 0);
}

/** "COMBO CH D + papas + Coca 600" */
export function getComboName({ burgerId, burgerName, size, drinkLabel }) {
  const code = combos.burgerCodes[burgerId] || String(burgerName || burgerId).toUpperCase();
  return `COMBO ${code} ${SIZE_LETTERS[size] || ""} + papas + ${drinkLabel}`;
}

/** Nombre de una línea del carrito según su talle actual. */
export function getComboItemName(item) {
  return getComboName({
    burgerId: item.meta.burgerId,
    burgerName: item.meta.burgerName,
    size: item.meta.size,
    drinkLabel: item.meta.combo.drinkLabel,
  });
}

/** Parte del precio de la línea que corresponde a la bebida. */
export function getComboDrinkPrice(item) {
  return item?.meta?.combo ? item.meta.combo.price : 0;
}

// Los cupones y regalos calculan solo sobre la burger: la bebida del combo ya
// sale rebajada y no se vuelve a descontar.
export function stripComboDrinks(items) {
  return items.map((item) =>
    item.meta?.combo ? { ...item, unitPrice: item.unitPrice - getComboDrinkPrice(item) } : item,
  );
}

export function getComboDrinksTotal(items) {
  return items.reduce((sum, item) => sum + getComboDrinkPrice(item) * item.qty, 0);
}
