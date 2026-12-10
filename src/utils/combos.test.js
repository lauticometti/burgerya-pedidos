import { describe, expect, it } from "vitest";
import { burgers } from "../data/menu";
import { buildComboCartItem, getComboBurgers } from "../pages/Combos/comboOrder";
import { buildBurgerVariantDraft } from "./cartKeys";
import { getBurgerPriceInfo } from "./burgerPricing";
import { getComboDrinks, getComboDrinksTotal, getComboSavings, stripComboDrinks } from "./combos";
import { getCategory } from "./itemGrouping";
import { buildWhatsAppText } from "./whatsapp";

const byId = (id) => burgers.find((b) => b.id === id);
// Jueves 10/12/2026 21:00 de Buenos Aires: recomendada Smoklahoma.
const THURSDAY = new Date("2026-12-10T21:00:00-03:00");
const drinks = getComboDrinks();
const coca = drinks.find((d) => d.id === "coca_600");
const sprite = drinks.find((d) => d.id === "sprite_600");
const combo = (id, drink = coca) =>
  buildComboCartItem(byId(id), drink, getBurgerPriceInfo(byId(id), "doble", THURSDAY));

describe("combos", () => {
  it("ofrece las seis bebidas con 500 de ahorro", () => {
    expect(drinks).toHaveLength(6);
    expect(drinks.map(getComboSavings)).toEqual([500, 500, 500, 500, 500, 500]);
  });

  it("precio = doble del dia + 2000", () => {
    expect(combo("cheese").unitPrice).toBe(17500);
    expect(combo("smoklahoma").unitPrice).toBe(17500);
    expect(combo("bacon").unitPrice).toBe(18500);
  });

  it("no repite tarjeta cuando la recomendada es una fija", () => {
    expect(getComboBurgers(byId("smoklahoma")).map((b) => b.id)).toEqual(["smoklahoma", "cheese", "bacon"]);
    expect(getComboBurgers(byId("cheese")).map((b) => b.id)).toEqual(["cheese", "bacon"]);
  });

  it("otra bebida o una burger suelta son lineas distintas", () => {
    expect(combo("cheese").key).not.toBe(combo("cheese", sprite).key);
    expect(combo("cheese").key.startsWith("combo:coca_600|burger:cheese")).toBe(true);
  });

  it("personalizar conserva la bebida", () => {
    const item = combo("cheese");
    const draft = buildBurgerVariantDraft(item, { removedIngredients: [{ id: "cheddar", label: "Cheddar" }] });
    expect(draft.key.startsWith("combo:coca_600|")).toBe(true);
    expect(draft.meta.combo.drinkId).toBe("coca_600");
  });

  it("cupones no ven la bebida", () => {
    const items = [{ ...combo("cheese"), qty: 2 }];
    expect(stripComboDrinks(items)[0].unitPrice).toBe(15500);
    expect(getComboDrinksTotal(items)).toBe(4000);
  });

  it("sale legible en el WhatsApp, bajo BURGERS", () => {
    const item = {
      ...combo("cheese"),
      removedIngredients: [{ id: "cheddar", label: "Cheddar" }],
      extras: [{ id: "bacon_crocante", name: "Bacon", price: 1500 }],
    };
    expect(getCategory(item)).toBe("burgers");
    const text = decodeURIComponent(
      buildWhatsAppText({
        name: "Prueba",
        pay: "Efectivo",
        deliveryMode: "Retiro",
        items: [item],
        totals: { productsSubtotal: 19000, discountAmount: 0, deliveryFee: 0, grandTotal: 19000 },
      }),
    );
    expect(text).toContain("BURGERS\n1 COMBO CH D + papas + Coca 600\n- Sin Cheddar\n  Agregados: Bacon");
  });
});
