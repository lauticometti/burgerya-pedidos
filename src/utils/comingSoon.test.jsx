import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { bebidas } from "../data/menu";
import {
  isComingSoon,
  isItemUnavailable,
  getUnavailableReason,
  COMING_SOON_LABEL,
} from "./availability";
import { getComingSoonCartItems } from "./comingSoon";
import { createBebidaItem } from "./cartItemBuilders";
import { computeCheckoutValidation } from "../pages/Carrito/useCheckoutValidation";
import { computeCheckoutTotals } from "./checkoutTotals";
import CartDrinksBlock from "../pages/Carrito/CartDrinksBlock";
import BebidasModal from "../components/carrito/BebidasModal";

const byId = (id) => bebidas.find((b) => b.id === id);

describe("bebidas próximamente: datos", () => {
  it("quedan 2 con comingSoon (Sprite 1.75L y Aquarius Pera 2.25L), sin foto y con su precio", () => {
    const expected = {
      sprite_175: 4500,
      aquarius_pera_225: 4500,
    };
    for (const [id, price] of Object.entries(expected)) {
      const b = byId(id);
      expect(b, id).toBeTruthy();
      expect(b.price).toBe(price);
      expect(b.comingSoon).toBe(true);
      expect(b.img).toBeUndefined();
      expect("isAvailable" in b).toBe(false);
    }
    expect(bebidas.filter((b) => b.comingSoon).map((b) => b.id).sort()).toEqual(
      Object.keys(expected).sort(),
    );
  });

  it("Sprite 600, Aquarius (pera 600 y manzana 600/2.25) y Smart Water ya están a la venta", () => {
    for (const id of [
      "sprite_600",
      "aquarius_pera_600",
      "aquarius_manzana_600",
      "aquarius_manzana_225",
      "smart_water_591",
    ]) {
      const b = byId(id);
      expect(b.comingSoon).toBeUndefined();
      expect(b.isAvailable).toBe(1);
      expect(isItemUnavailable(b)).toBe(false);
    }
  });

  it("Aquarius Pera 2.25L sigue próximamente (no se pidió habilitar)", () => {
    const b = byId("aquarius_pera_225");
    expect(b.comingSoon).toBe(true);
    expect(isItemUnavailable(b)).toBe(true);
  });

  it("las Coca siguen a la venta", () => {
    for (const id of ["coca_600", "coca_zero_600", "coca_175", "coca_zero_175"]) {
      expect(isItemUnavailable(byId(id))).toBe(false);
    }
  });
});

describe("bandera comingSoon (no es stock por turno)", () => {
  afterEach(() => vi.useRealTimers());

  it("bloquea siempre, también en turnos futuros, aunque isAvailable sea 1", () => {
    const item = { id: "x", price: 1, comingSoon: true, isAvailable: 1 };
    vi.useFakeTimers();
    for (const iso of ["2026-12-03T20:00:00-03:00", "2027-03-10T13:00:00-03:00", "2028-01-01T21:00:00-03:00"]) {
      vi.setSystemTime(new Date(iso));
      expect(isItemUnavailable(item)).toBe(true);
    }
    expect(getUnavailableReason(item)).toBe(COMING_SOON_LABEL);
  });

  it("sacar la bandera lo activa (cambio de una línea)", () => {
    const { comingSoon, ...activa } = byId("sprite_175");
    expect(comingSoon).toBe(true);
    expect(isComingSoon(activa)).toBe(false);
    expect(isItemUnavailable(activa)).toBe(false);
  });
});

function baseParams(items) {
  const deliveryQuote = { status: "covered", covered: true, zoneId: "z1", zoneLabel: "Zona 1", deliveryPrice: 1000 };
  return {
    deliveryMode: "Delivery",
    name: "Juan",
    address: "Malaspina 1602",
    cross: "",
    pay: "Efectivo",
    payCashAmount: "",
    notes: "",
    items,
    couponCode: "",
    whenMode: "Ahora",
    whenSlot: "",
    deliveryQuote,
    location: { lat: -34.6, lng: -58.64, source: "search" },
    totals: computeCheckoutTotals({ productsSubtotal: 20000, discountAmount: 0, deliveryMode: "Delivery", deliveryQuote }),
  };
}

describe("checkout: una próximamente en un carrito guardado no se puede enviar", () => {
  it("bloquea el envío y dice qué sacar", () => {
    const items = [{ key: "burger:cheese:doble", name: "Cheese", qty: 1 }, createBebidaItem(byId("sprite_175"))];
    expect(getComingSoonCartItems(items).map((i) => i.key)).toEqual(["bebida:sprite_175"]);
    const result = computeCheckoutValidation(baseParams(items));
    expect(result.canSend).toBe(false);
    expect(result.missingFields[0]).toContain("Sprite 1.75");
  });

  it("con bebidas a la venta se envía normal", () => {
    const items = [{ key: "burger:cheese:doble", name: "Cheese", qty: 1 }, createBebidaItem(byId("coca_600"))];
    const result = computeCheckoutValidation(baseParams(items));
    expect(result.canSend).toBe(true);
    expect(result.missingFields).toEqual([]);
  });
});

describe("carrito: bloque 'agregá una bebida.'", () => {
  it("muestra las 3 de mayor margen primero (Smart Water, Coca 600, Sprite 600) y 'ver todas las bebidas'", () => {
    const html = renderToStaticMarkup(<CartDrinksBlock onAdd={() => {}} onShowAll={() => {}} />);
    expect((html.match(/>sumar</g) || []).length).toBe(3);
    expect(html).toContain("ver todas las bebidas");
    const smartIdx = html.indexOf("Smart Water");
    const cocaIdx = html.indexOf("Coca Cola 600ml");
    const spriteIdx = html.indexOf("Sprite 600ml");
    expect(smartIdx).toBeGreaterThan(-1);
    expect(cocaIdx).toBeGreaterThan(smartIdx);
    expect(spriteIdx).toBeGreaterThan(cocaIdx);
    expect(html).not.toContain("Aquarius");
  });
});

describe("popup de bebidas: título", () => {
  const bebida = { id: "coca_600", name: "Coca", price: 2500, _itemType: "bebida" };
  const cerveza = { id: "stella", name: "Stella", price: 3000, _itemType: "cerveza" };
  const title = (items) =>
    renderToStaticMarkup(<BebidasModal open items={items} quantities={{}} onChangeQty={() => {}} onClose={() => {}} onApply={() => {}} />);

  it("sin cervezas dice 'bebidas.'", () => {
    const html = title([bebida]);
    expect(html).toContain("bebidas.");
    expect(html).not.toMatch(/cervezas/i);
  });

  it("con una cerveza disponible dice 'bebidas y cervezas.'", () => {
    expect(title([bebida, cerveza])).toContain("bebidas y cervezas.");
  });

  it("una cerveza sin stock no cuenta", () => {
    expect(title([bebida, { ...cerveza, isAvailable: 0 }])).not.toMatch(/cervezas/i);
  });
});
