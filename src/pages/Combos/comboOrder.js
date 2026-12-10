import { burgers, combos } from "../../data/menu";
import { buildBurgerCartItem } from "../Burgers/burgersUtils";
import { buildBurgerLineKey } from "../../utils/cartKeys";
import { getComboName } from "../../utils/combos";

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

// Recomendada del día primero y después las fijas, sin repetir.
export function getComboBurgers(featuredBurger) {
  const fixed = combos.burgerIds
    .map((id) => burgers.find((burger) => burger.id === id))
    .filter(Boolean);
  return [featuredBurger, ...fixed.filter((b) => b.id !== featuredBurger?.id)].filter(
    (burger) => burger && typeof burger.prices?.[combos.size] === "number",
  );
}
