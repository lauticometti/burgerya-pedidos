import { getBurgerPriceInfo } from "../../utils/burgerPricing";
import { getUnavailableReason, isItemUnavailable } from "../../utils/availability";
import { DOMINGO_CRAZY_SIZE } from "../../utils/domingoCrazy";
import { toast } from "../../utils/toast";
import { buildBurgerCartItem, notifyUnavailableBurger } from "../Burgers/burgersUtils";

export const DOMINGO_CRAZY_ADDED_MESSAGE = "cheese doble agregada al carrito.";

// Botón "pedir cheese doble": suma 1 cheese doble estándar (sin extras) directo
// al carrito, sin modal. Cada toque suma otra. Con el local cerrado se comporta
// como cualquier burger: se agrega igual y lo que se bloquea es el envío.
export function addDomingoCrazyBurger({ burger, cart, date }) {
  if (isItemUnavailable(burger)) {
    notifyUnavailableBurger(burger, getUnavailableReason(burger));
    return;
  }
  const price = getBurgerPriceInfo(burger, DOMINGO_CRAZY_SIZE, date);
  cart.add(buildBurgerCartItem(burger, DOMINGO_CRAZY_SIZE, price));
  toast.show(DOMINGO_CRAZY_ADDED_MESSAGE, { replaceGroup: "cart-added", ms: 2200 });
}
