import { describe, expect, it } from "vitest";
import { burgers } from "../data/menu";
import { buildComboCartItem, getComboBurgers } from "../pages/Combos/comboOrder";
import { buildBurgerVariantDraft } from "./cartKeys";
import { getBurgerPriceInfo } from "./burgerPricing";
import { getComboDrinks, getComboDrinksTotal, stripComboDrinks } from "./combos";
import { getCategory } from "./itemGrouping";
import { buildWhatsAppText } from "./whatsapp";
import { __setDomingoCrazyDateKeyForTests } from "./domingoCrazy";

// Simula el Crazy del 13/12/2026 (hoy el código no tiene fecha: DATE_KEY = null).
__setDomingoCrazyDateKeyForTests("2026-12-13");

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

  it("precio = doble de lista + 2000", () => {
    expect(combo("cheese").unitPrice).toBe(17500);
    expect(combo("bacon").unitPrice).toBe(18500);
    expect(combo("bbqueen").unitPrice).toBe(19000);
  });

  it("entran todas menos las del dia (recomendada y promos)", () => {
    // Jueves: recomendada Smoklahoma.
    expect(getComboBurgers(byId("smoklahoma"), THURSDAY).map((b) => b.id)).toEqual([
      "cheese", "bacon", "lautiboom", "american", "bbqueen",
    ]);
    // Domingo Crazy 13/12: recomendada Lautiboom + Cheese doble en promo.
    const crazy = new Date("2026-12-13T21:00:00-03:00");
    expect(getComboBurgers(byId("lautiboom"), crazy).map((b) => b.id)).toEqual([
      "bacon", "american", "bbqueen", "smoklahoma",
    ]);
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
        totals: { productsSubtotal: 18500, discountAmount: 0, deliveryFee: 0, grandTotal: 18500 },
      }),
    );
    expect(text).toContain("BURGERS\n1 COMBO CH D + papas + Coca 600\n- Sin Cheddar\n  Agregados: Bacon");
  });
});
