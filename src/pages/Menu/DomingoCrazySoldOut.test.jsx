import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { burgers } from "../../data/menu";
import { getBurgerPriceInfo } from "../../utils/burgerPricing";
import { DOMINGO_CRAZY_OFFER_ID } from "../../utils/domingoCrazy";
import { isItemUnavailable } from "../../utils/availability";
import DomingoCrazyBanner from "./DomingoCrazyBanner";
import { __setDomingoCrazyDateKeyForTests } from "../../utils/domingoCrazy";

// Simula el Crazy del 13/12/2026 (hoy el código no tiene fecha: DATE_KEY = null).
__setDomingoCrazyDateKeyForTests("2026-12-13");

const TODAY = new Date("2026-12-13T21:00:00-03:00");
const cheese = burgers.find((b) => b.id === "cheese");
const lautiboom = burgers.find((b) => b.id === "lautiboom");

describe("Domingo Crazy: interruptor 'se terminaron'", () => {
  it("normal: la cheese doble sale $11.500", () => {
    const info = getBurgerPriceInfo(cheese, "doble", TODAY, { soldOut: false });
    expect(info.finalPrice).toBe(11500);
    expect(info.offerId).toBe(DOMINGO_CRAZY_OFFER_ID);
  });

  it("agotado: la cheese vuelve a precio normal y sigue a la venta", () => {
    const doble = getBurgerPriceInfo(cheese, "doble", TODAY, { soldOut: true });
    expect(doble.finalPrice).toBe(cheese.prices.doble);
    expect(doble.offerId).toBeNull();
    expect(getBurgerPriceInfo(cheese, "simple", TODAY, { soldOut: true }).finalPrice).toBe(
      cheese.prices.simple,
    );
    expect(isItemUnavailable(cheese)).toBe(false);
  });

  it("agotado: la que ya estaba en el carrito conserva $11.500", () => {
    const kept = getBurgerPriceInfo(cheese, "doble", TODAY, {
      soldOut: true,
      keepDomingoCrazy: true,
    });
    expect(kept.finalPrice).toBe(11500);
    expect(kept.offerId).toBe(DOMINGO_CRAZY_OFFER_ID);
    const cart = readFileSync(new URL("../../store/CartProvider.jsx", import.meta.url), "utf8");
    expect(cart).toContain("keepDomingoCrazy: item.meta?.comboLockedBy === DOMINGO_CRAZY_OFFER_ID");
  });

  it("la lautiboom es la recomendada del domingo, con su precio de recomendada", () => {
    const info = getBurgerPriceInfo(lautiboom, "doble", TODAY, { soldOut: true });
    expect(info.hasDiscount).toBe(true);
    expect(info.finalPrice).toBeLessThan(lautiboom.prices.doble);
  });
});

describe("banner del Domingo Crazy", () => {
  it("normal: sello SOLO 40, precio sin tachar y botón de la cheese doble", () => {
    const html = renderToStaticMarkup(
      <DomingoCrazyBanner burger={cheese} altBurger={lautiboom} onOrder={() => {}} />,
    );
    expect(html).toMatch(/abre en|abierto ahora/);
    expect(html).toContain("Solo 40");
    expect(html).toContain("pedir cheese doble");
    expect(html).not.toContain("agotadas");
    expect(html).not.toContain("se terminaron");
    expect(html).not.toMatch(/<s[^>]*>\$11\.500<\/s>/);
  });

  it("agotado: sello AGOTADAS, $11.500 tachado, gracias Hurlingham y botón a la lautiboom", () => {
    const html = renderToStaticMarkup(
      <DomingoCrazyBanner
        burger={cheese}
        soldOut
        altBurger={lautiboom}
        onOrder={() => {}}
        onOrderAlt={() => {}}
      />,
    );
    expect(html).toContain("se terminaron las 40. gracias, hurlingham.");
    expect(html).toContain("agotadas");
    expect(html).toMatch(/<s[^>]*>\$11\.500<\/s>/);
    expect(html).toContain("pedí la lautiboom");
    expect(html).not.toContain("pedir cheese doble");
    expect(html).not.toContain("abre en");
    expect(html).not.toContain("Solo 40");
  });
});
