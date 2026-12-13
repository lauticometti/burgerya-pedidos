import { describe, expect, it } from "vitest";
import { burgers } from "../data/menu";
import { buildComboCartItem, getComboBurgers } from "../pages/Combos/comboOrder";
import { buildBurgerVariantDraft } from "./cartKeys";
import { getBurgerPriceInfo } from "./burgerPricing";
import { getComboDrinks, getComboDrinksTotal, stripComboDrinks } from "./combos";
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
  it("ofrece las seis bebidas", () => {
    expect(drinks).toHaveLength(6);
  });

  it("precio = doble del dia + 1500", () => {
    expect(combo("cheese").unitPrice).toBe(17000);
    expect(combo("smoklahoma").unitPrice).toBe(17000);
    expect(combo("bacon").unitPrice).toBe(18000);
  });

  it("solo la Bacon, y la recomendada del dia nunca entra", () => {
    expect(getComboBurgers(byId("smoklahoma")).map((b) => b.id)).toEqual(["bacon"]);
    expect(getComboBurgers(byId("cheese")).map((b) => b.id)).toEqual(["bacon"]);
    expect(getComboBurgers(byId("bacon"))).toEqual([]);
    expect(getComboBurgers(null).map((b) => b.id)).toEqual(["bacon"]);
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
    expect(getComboDrinksTotal(items)).toBe(3000);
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
        totals: { productsSubtotal: 18500, discountAmount: 0, deliveryFee: 0, grandTotal: 18500 },
      }),
    );
    expect(text).toContain("BURGERS\n1 COMBO CH D + papas + Coca 600\n- Sin Cheddar\n  Agregados: Bacon");
  });
});
