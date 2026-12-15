import { burgers, combos } from "../../data/menu";
import { buildBurgerCartItem } from "../Burgers/burgersUtils";
import { buildBurgerLineKey } from "../../utils/cartKeys";
import { getComboName } from "../../utils/combos";
import { getBurgerPriceInfo } from "../../utils/burgerPricing";

export function buildComboCartItem(burger, drink, priceInfo) {
  const base = buildBurgerCartItem(burger, combos.size, priceInfo);
  return {
    ...base,
    key: buildBurgerLineKey({ burgerId: burger.id, size: combos.size, comboDrinkId: drink.id }),
    name: getComboName({
      burgerId: burger.id,
      burgerName: burger.name,
      size: combos.size,
      drinkLabel: drink.label,
    }),
    unitPrice: priceInfo.finalPrice + combos.drinkPrice,
    meta: {
      ...base.meta,
      combo: { drinkId: drink.id, drinkLabel: drink.label, price: combos.drinkPrice },
    },
  };
}

// Todas las candidatas menos las del día (así rota): la recomendada del día y
// cualquiera cuya doble tenga promo ese día (ej. la Cheese del Domingo Crazy).
export function getComboBurgers(featuredBurger, date) {
  return combos.burgerIds
    .map((id) => burgers.find((burger) => burger.id === id))
    .filter(
      (burger) =>
        burger &&
        burger.id !== featuredBurger?.id &&
        typeof burger.prices?.[combos.size] === "number" &&
        // keepDomingoCrazy: la Cheese no vuelve a combos aunque se agote el Crazy.
        !getBurgerPriceInfo(burger, combos.size, date, { keepDomingoCrazy: true }).hasDiscount,
    );
}
