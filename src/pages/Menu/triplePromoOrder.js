import { getBurgerPriceInfo } from "../../utils/burgerPricing";
import { getUnavailableReason, isItemUnavailable } from "../../utils/availability";
import { TRIPLE_PROMO_SIZE, TRIPLE_PROMO_ADDED_MESSAGE } from "../../utils/triplePromo";
import { toast } from "../../utils/toast";
import { buildBurgerCartItem, notifyUnavailableBurger } from "../Burgers/burgersUtils";

// Botón "pedir cheese triple": suma 1 cheese triple estándar directo al
// carrito, sin modal. Cada toque suma otra.
export function addTriplePromoBurger({ burger, cart, date }) {
  if (isItemUnavailable(burger)) {
    notifyUnavailableBurger(burger, getUnavailableReason(burger));
    return;
  }
  const price = getBurgerPriceInfo(burger, TRIPLE_PROMO_SIZE, date);
  cart.add(buildBurgerCartItem(burger, TRIPLE_PROMO_SIZE, price));
  toast.show(TRIPLE_PROMO_ADDED_MESSAGE, { replaceGroup: "cart-added", ms: 2200 });
}
