import { afterEach, describe, expect, it, vi } from "vitest";
import { burgers, papas } from "../data/menu";
import { buildBurgerAddedToastText, buildBurgerCartItem } from "../pages/Burgers/burgersUtils";
import { getUndoLabel } from "../pages/Carrito/carritoUtils";
import { getBurgerPriceInfo } from "./burgerPricing";
import { isBurgerSizeUnavailable, getBurgerSizeUnavailableReason } from "./burgerSizes";
import { createPapasItem } from "./cartItemBuilders";
import { getCartItemsTotal, getRegaloCartDiscount } from "./cartLineTotals";
import { computeCheckoutTotals } from "./checkoutTotals";
import { evaluateCoupon } from "./coupons";
import { EXTRA_MEAT_ID, getMaxExtraMeat } from "./extraMeat";
import { buildWhatsAppText } from "./whatsapp";

const NOW = new Date("2026-12-04T20:30:00-03:00");
const cheese = burgers.find((b) => b.id === "cheese");
const porcion = papas.find((p) => p.id === "porcion_extra");
const quote = { status: "covered", covered: true, deliveryPrice: 1500 };
const line = (size) => buildBurgerCartItem(cheese, size, getBurgerPriceInfo(cheese, size, NOW));

const totalsFor = (items, couponCode) => {
  const cartTotal = getCartItemsTotal(items);
  const coupon = couponCode
    ? evaluateCoupon({ code: couponCode, cartItems: items, cartTotal, now: NOW })
    : { discount: 0 };
  return computeCheckoutTotals({
    productsSubtotal: cartTotal,
    discountAmount: coupon.discount,
    deliveryMode: "Delivery",
    deliveryQuote: quote,
  });
};

const ticket = (items, couponCode = "") =>
  decodeURIComponent(
    buildWhatsAppText({
      name: "Prueba",
      address: "Calle 123",
      cross: "",
      pay: "Transferencia",
      notes: "",
      items,
      couponCode,
      whenMode: "Ahora",
      whenSlot: "",
      deliveryMode: "Delivery",
      totals: totalsFor(items, couponCode),
    }),
  );

afterEach(() => vi.useRealTimers());

describe("Cheese cuádruple: precio y carrito", () => {
  it("$23.000, solo la Cheese, sin tocar S/D/T ni las demás", () => {
    expect(cheese.prices).toEqual({ simple: 11500, doble: 15500, triple: 19500, cuadruple: 23000 });
    for (const b of burgers.filter((b) => b.id !== "cheese")) {
      expect(Object.keys(b.prices)).toEqual(["simple", "doble", "triple"]);
    }
    expect(getBurgerPriceInfo(cheese, "cuadruple", NOW).finalPrice).toBe(23000);
  });

  it("línea propia, no se mezcla con doble ni triple", () => {
    const keys = ["doble", "triple", "cuadruple"].map((size) => line(size).key);
    expect(new Set(keys).size).toBe(3);
    expect(getUndoLabel(line("cuadruple")).suffix).toBe(" cuádruple");
    expect(buildBurgerAddedToastText("Cheese", "cuadruple", "cheese")).toBe("Cheese cuádruple agregado");
  });

  it("4 carnes de base: admite 2 extra (tope 6)", () => {
    expect(getMaxExtraMeat("cuadruple")).toBe(2);
    expect(EXTRA_MEAT_ID).toBe("carne_cheddar");
  });
});

describe("Cheese cuádruple: totales", () => {
  it("sola: $23.000 + envío", () => {
    expect(totalsFor([line("cuadruple")])).toMatchObject({ productsSubtotal: 23000, grandTotal: 24500 });
  });

  it("con papas extra: $26.000 + envío", () => {
    const items = [line("cuadruple"), createPapasItem(porcion)];
    expect(totalsFor(items)).toMatchObject({ productsSubtotal: 26000, grandTotal: 27500 });
  });

  it("con DICIEMBRE10: -$2.300 sobre la burger, las papas no descuentan", () => {
    expect(totalsFor([line("cuadruple")], "DICIEMBRE10")).toMatchObject({ discountAmount: 2300, grandTotal: 22200 });
    const items = [line("cuadruple"), createPapasItem(porcion)];
    expect(totalsFor(items, "DICIEMBRE10")).toMatchObject({ discountAmount: 2300, grandTotal: 25200 });
  });

  it("queda afuera del regalo 30%, igual que la triple", () => {
    expect(getRegaloCartDiscount([line("cuadruple")])).toBe(0);
  });
});

describe("Cheese cuádruple: comanda de WhatsApp", () => {
  it("dice cuádruple, sin confundirse con doble ni triple", () => {
    const message = ticket([line("cuadruple")]);
    expect(message).toContain("1 Cheese cuádruple\n");
    expect(message).not.toMatch(/triple|\bdoble/i);
  });

  it("plural y líneas separadas por talle", () => {
    const message = ticket([{ ...line("cuadruple"), qty: 2 }, line("doble"), line("triple")]);
    expect(message).toContain("2 Cheese cuádruples\n");
    expect(message).toContain("1 Cheese doble\n");
    expect(message).toContain("1 Cheese triple\n");
  });
});

describe("Cheese cuádruple: stock", () => {
  const off = (extra) => ({ ...cheese, sizeStock: { cuadruple: { isAvailable: 0, unavailableReason: "sin stock", ...extra } } });
  const at = (iso) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(iso));
  };

  it("a la venta por defecto", () => {
    expect(isBurgerSizeUnavailable(cheese, "cuadruple")).toBe(false);
  });

  it("apagada sola: S/D/T siguen a la venta", () => {
    expect(isBurgerSizeUnavailable(off(), "cuadruple")).toBe(true);
    expect(isBurgerSizeUnavailable(off(), "triple")).toBe(false);
    expect(getBurgerSizeUnavailableReason(off(), "cuadruple")).toBe("sin stock");
  });

  it("si se apaga la Cheese entera, se apaga también", () => {
    expect(isBurgerSizeUnavailable({ ...cheese, isAvailable: 0 }, "cuadruple")).toBe(true);
  });

  it("sin turno queda apagada; con turno vuelve sola al siguiente", () => {
    const marked = off({ unavailableSince: "2026-12-04", unavailableShift: "noche" });
    at("2026-12-04T21:00:00-03:00");
    expect(isBurgerSizeUnavailable(marked, "cuadruple")).toBe(true);
    at("2026-12-05T20:00:00-03:00");
    expect(isBurgerSizeUnavailable(marked, "cuadruple")).toBe(false);
    expect(isBurgerSizeUnavailable(off(), "cuadruple")).toBe(true);
  });
});
