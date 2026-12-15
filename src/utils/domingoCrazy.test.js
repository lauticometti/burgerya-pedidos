import { describe, expect, it, vi } from "vitest";
import { burgers } from "../data/menu";
import { dbardoCoupons } from "../data/dbardoCoupons";
import { getBurgerPriceInfo } from "./burgerPricing";
import { buildBurgerCartItem } from "../pages/Burgers/burgersUtils";
import { evaluateCoupon, evaluateDbardoStack } from "./coupons";
import { buildWhatsAppText } from "./whatsapp";
import { getDailyFeature } from "./dailyFeaturePromo";
import { DOMINGO_CRAZY_BLOCKED_MESSAGE } from "./domingoCrazy";
import { __setDomingoCrazyDateKeyForTests } from "./domingoCrazy";

// Simula el Crazy del 13/12/2026 (hoy el código no tiene fecha: DATE_KEY = null).
__setDomingoCrazyDateKeyForTests("2026-12-13");

// Estos tests son del Crazy ACTIVO: fijan el interruptor "se terminaron" en
// false para que sigan valiendo aunque en main se pase a true.
vi.mock("./domingoCrazy", async (importOriginal) => ({
  ...(await importOriginal()),
  DOMINGO_CRAZY_SOLD_OUT: false,
}));

const TODAY = new Date("2026-12-13T21:00:00-03:00");
const byId = (id) => burgers.find((b) => b.id === id);
const cheese = byId("cheese");

function line(size, date) {
  return buildBurgerCartItem(cheese, size, getBurgerPriceInfo(cheese, size, date));
}

describe("Domingo Crazy (13/12/2026)", () => {
  it("solo la cheese doble sale $11.500", () => {
    expect(getBurgerPriceInfo(cheese, "doble", TODAY).finalPrice).toBe(11500);
    expect(getBurgerPriceInfo(cheese, "simple", TODAY).finalPrice).toBe(cheese.prices.simple);
    expect(getBurgerPriceInfo(cheese, "triple", TODAY).finalPrice).toBe(cheese.prices.triple);
    expect(getBurgerPriceInfo(byId("bacon"), "doble", TODAY).finalPrice).toBe(
      byId("bacon").prices.doble,
    );
  });

  it("dura todo el 13 (hora argentina) y se apaga desde el 14", () => {
    const offer = (iso) => getBurgerPriceInfo(cheese, "doble", new Date(iso)).offerId;
    expect(offer("2026-12-13T00:00:00-03:00")).toBe("domingo-crazy");
    expect(offer("2026-12-13T23:59:00-03:00")).toBe("domingo-crazy");
    expect(offer("2026-12-12T23:59:00-03:00")).not.toBe("domingo-crazy");
    expect(offer("2026-12-14T00:00:00-03:00")).not.toBe("domingo-crazy");
    // el Domingo Crazy anterior (29/11) ya no aplica
    expect(offer("2026-11-29T21:00:00-03:00")).not.toBe("domingo-crazy");
  });

  it("solo la línea en promo queda bloqueada", () => {
    expect(line("doble", TODAY).meta.comboLocked).toBe(true);
    expect(line("simple", TODAY).meta.comboLocked).toBeUndefined();
  });

  it("WhatsApp: la cheese en promo sale como cualquier otra, sin leyenda", () => {
    const message = decodeURIComponent(
      buildWhatsAppText({
        name: "Test",
        pay: "Transferencia",
        deliveryMode: "Retiro",
        items: [line("doble", TODAY), line("simple", TODAY)],
        totals: { productsSubtotal: 23000, discountAmount: 0, deliveryFee: 0, grandTotal: 23000 },
      }),
    );
    expect(message).toMatch(/^1 Cheese doble$/m);
    expect(message).toMatch(/^1 Cheese simple$/m);
    expect(message).not.toContain("DOMINGO CRAZY");
  });

  it("la recomendada del domingo no cambia", () => {
    expect(getDailyFeature(TODAY).burgerId).toBe("lautiboom");
    expect(getBurgerPriceInfo(byId("lautiboom"), "doble", TODAY).finalPrice).toBe(15000);
  });

  it("no se combina con cupones ni con D BARDO", () => {
    const cartItems = [line("doble", TODAY)];
    for (const code of ["FELIPE", "CHEESE10LUCAS", "BURGER10", "UNAMAS"]) {
      const result = evaluateCoupon({ code, cartItems, cartTotal: 11500, now: TODAY });
      expect(result.error).toBe(DOMINGO_CRAZY_BLOCKED_MESSAGE);
      expect(result.discount).toBe(0);
    }
    const stack = evaluateDbardoStack({
      codes: [dbardoCoupons[0].code],
      cartItems,
      cartTotal: 11500,
      now: TODAY,
    });
    expect(stack.totalDiscount).toBe(0);
    expect(stack.entries[0].error).toBe(DOMINGO_CRAZY_BLOCKED_MESSAGE);
  });
});
