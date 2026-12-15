import { describe, expect, it, vi } from "vitest";
import { burgers } from "../data/menu";
import { getBurgerPriceInfo } from "./burgerPricing";
import { getComboBurgers } from "../pages/Combos/comboOrder";
import { __setDomingoCrazyDateKeyForTests } from "./domingoCrazy";

// Simula el Crazy del 13/12/2026 (hoy el código no tiene fecha: DATE_KEY = null).
__setDomingoCrazyDateKeyForTests("2026-12-13");

// El interruptor real en true (lo que pasa cuando se avisa "se terminaron").
vi.mock("./domingoCrazy", async (importOriginal) => ({
  ...(await importOriginal()),
  DOMINGO_CRAZY_SOLD_OUT: true,
}));

const TODAY = new Date("2026-12-13T21:00:00-03:00");
const byId = (id) => burgers.find((b) => b.id === id);

describe("DOMINGO_CRAZY_SOLD_OUT = true", () => {
  it("la cheese doble nueva sale a precio normal", () => {
    const info = getBurgerPriceInfo(byId("cheese"), "doble", TODAY);
    expect(info.finalPrice).toBe(byId("cheese").prices.doble);
    expect(info.hasDiscount).toBe(false);
  });

  it("los combos no cambian: la cheese sigue afuera hoy", () => {
    const ids = getComboBurgers(byId("lautiboom"), TODAY).map((b) => b.id);
    expect(ids).not.toContain("cheese");
    expect(ids).toEqual(["bacon", "american", "bbqueen", "smoklahoma"]);
  });
});
