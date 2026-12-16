import { buildPapasCartItem } from "../pages/Papas/papasUtils";
import { describe, expect, it } from "vitest";
import { buildOsPayload, cartToOsLines, slotToIso } from "./osCheckout";

const burger = (extra = {}) => ({
  key: "burger:cheese:doble",
  name: "Cheese",
  qty: 2,
  unitPrice: 15500,
  extras: [{ id: "carne_cheddar", price: 4000 }],
  removedIngredients: [{ id: "cheddar", label: "Cheddar" }],
  papas: [],
  meta: { type: "burger", burgerId: "cheese", size: "doble", offerId: null, discountAmount: 0 },
  ...extra,
});

describe("carrito de la web → pedido del OS", () => {
  it("manda productos, talles, agregados y sacados; nunca precios", () => {
    const { lines, unsupported } = cartToOsLines([
      burger(),
      { key: "bebida:coca_600", name: "Coca", qty: 1, unitPrice: 2500, meta: { type: "bebida" } },
      { key: "papas:chica:solas", name: "Papas", qty: 1, unitPrice: 3000, papas: [], meta: { type: "papas" } },
    ]);
    expect(unsupported).toBeNull();
    expect(lines[0]).toEqual({
      type: "burger",
      productId: "cheese",
      size: "doble",
      qty: 2,
      extraIds: ["carne_cheddar"],
      removedIds: ["cheddar"],
      papasIds: [],
    });
    expect(JSON.stringify(lines)).not.toContain("15500");
    expect(lines[2]).toEqual({ type: "papas", productId: "porcion_extra", qty: 1 });
  });

  it("ofertas, promos y regalos siguen por WhatsApp", () => {
    expect(cartToOsLines([burger({ meta: { type: "burger", burgerId: "cheese", size: "triple", offerId: "friday" } })]).unsupported).toBeTruthy();
    // La recomendada del día sí se manda (el servidor pone el precio) y el regalo de papas no se manda.
    const daily = cartToOsLines([
      burger({ meta: { type: "burger", burgerId: "american", size: "doble", offerId: "daily_feature", discountAmount: 1500 } }),
      { key: "gift:papas:30k", name: "Papas extra incluidas", qty: 1, meta: { type: "papas", promoGiftId: "gift-papas-30k" } },
    ]);
    expect(daily.unsupported).toBeNull();
    expect(daily.lines).toHaveLength(1);
    expect(cartToOsLines([burger({ meta: { type: "burger", burgerId: "cheese", size: "doble", cokeGifts: ["coca"] } })]).unsupported).toBeTruthy();
    expect(cartToOsLines([{ key: "promo:x", name: "Promo", qty: 1, meta: { type: "promo" } }]).unsupported).toBeTruthy();
  });

  it("combos y cuádruple: la burger con la bebida del combo y el talle cuádruple", () => {
    const combo = burger({
      qty: 1,
      extras: [],
      removedIngredients: [],
      meta: { type: "burger", burgerId: "cheese", size: "doble", offerId: "daily_feature", discountAmount: 1500, combo: { drinkId: "sprite_600", drinkLabel: "Sprite 600", price: 1500 } },
    });
    const cuadruple = burger({ qty: 1, extras: [], removedIngredients: [], meta: { type: "burger", burgerId: "cheese", size: "cuadruple", offerId: null, discountAmount: 0 } });
    const { lines, unsupported } = cartToOsLines([combo, cuadruple]);
    expect(unsupported).toBeNull();
    expect(lines[0]).toMatchObject({ productId: "cheese", size: "doble", comboDrinkId: "sprite_600" });
    expect(lines[1]).toMatchObject({ productId: "cheese", size: "cuadruple" });
    expect(lines[1].comboDrinkId).toBeUndefined();
  });

  it("horario programado en hora argentina", () => {
    expect(slotToIso("21:30", new Date("2026-10-29T22:00:00Z"))).toBe("2026-10-30T00:30:00.000Z");
  });

  it("arma los datos del checkout con teléfono y total que vio el cliente", () => {
    const p = buildOsPayload({
      idempotencyKey: "k",
      form: { deliveryMode: "Retiro", name: "Juan", pay: "Transferencia", whenMode: "Ahora" },
      phone: "1155550000",
      consent: true,
      lines: [],
      grandTotal: 33500,
    });
    expect(p.checkout).toMatchObject({ fulfillment: "retiro", paymentMethod: "transferencia", customer: { phone: "1155550000" } });
    expect(p.expectedTotalPesos).toBe(33500);
  });
});

describe("¿Con cuánto pagás?", () => {
  it("opcional, solo efectivo, entero y no menor al total", async () => {
    const { parsePaysWith, buildOsPayload } = await import("./osCheckout");
    expect(parsePaysWith("", 17000)).toEqual({ pesos: null, error: null });
    expect(parsePaysWith("20.000", 17000)).toEqual({ pesos: 20000, error: null });
    expect(parsePaysWith("10000", 17000).error).toBeTruthy();
    const form = { deliveryMode: "Retiro", name: "Juan", whenMode: "Ahora" };
    const cash = buildOsPayload({ idempotencyKey: "k", form: { ...form, pay: "Efectivo" }, phone: "1", consent: true, lines: [], grandTotal: 17000, paysWithPesos: 20000 });
    expect(cash.checkout.cashPaysWithPesos).toBe(20000);
    const transfer = buildOsPayload({ idempotencyKey: "k", form: { ...form, pay: "Transferencia" }, phone: "1", consent: true, lines: [], grandTotal: 17000, paysWithPesos: 20000 });
    expect(transfer.checkout.cashPaysWithPesos).toBeNull();
  });
});

describe("total confirmado por el OS", () => {
  it("muestra el total del servidor y avisa si cambió respecto del carrito", async () => {
    const { confirmedTotalView } = await import("./osCheckout");
    expect(confirmedTotalView({ totalPesos: 17000 }, 17000)).toEqual({ kind: "ok", total: 17000, changed: false });
    expect(confirmedTotalView({ totalPesos: 15500 }, 17000)).toEqual({ kind: "ok", total: 15500, changed: true });
    expect(confirmedTotalView(null, 17000, { loading: true }).kind).toBe("loading");
    expect(confirmedTotalView(null, 17000, { failed: true }).kind).toBe("unavailable");
    expect(confirmedTotalView({ totalPesos: null }, 17000, { isDelivery: true }).kind).toBe("no-zone");
  });
});

describe("cupones del OS", () => {
  it("el cupón va en el pedido solo si se aplicó", () => {
    const form = { deliveryMode: "Retiro", name: "Ana", pay: "Transferencia" };
    expect(buildOsPayload({ idempotencyKey: "k", form, phone: "1", consent: true, lines: [], grandTotal: 1, couponCode: "BURGER10" }).couponCode).toBe("BURGER10");
    expect("couponCode" in buildOsPayload({ idempotencyKey: "k", form, phone: "1", consent: true, lines: [], grandTotal: 1 })).toBe(false);
  });

  it("un total con descuento de cupón no se marca como cambio de precios", async () => {
    const { confirmedTotalView } = await import("./osCheckout");
    expect(confirmedTotalView({ totalPesos: 15300, discountPesos: 1700 }, 17000)).toEqual({ kind: "ok", total: 15300, changed: false });
  });
});

describe("WhatsApp solo si el OS se cae", () => {
  const reply = (status, body) => async () => ({ ok: status < 400, status, json: async () => body });

  it("red caída, 5xx o INTERNAL → outage (se ofrece WhatsApp)", async () => {
    const { callOs } = await import("./osCheckout");
    await expect(callOs("x", {}, "falló", async () => { throw new TypeError("network"); })).rejects.toMatchObject({ outage: true, message: "falló" });
    await expect(callOs("x", {}, "falló", reply(500, { error: { status: "INTERNAL", message: "boom" } }))).rejects.toMatchObject({ outage: true, message: "falló" });
    await expect(callOs("x", {}, "falló", reply(502, null))).rejects.toMatchObject({ outage: true });
  });

  it("el OS contestó que algo no vale → se muestra el motivo, sin WhatsApp", async () => {
    const { callOs } = await import("./osCheckout");
    const stock = reply(400, { error: { status: "INVALID_ARGUMENT", message: "Cheese cuádruple: no disponible por hoy." } });
    await expect(callOs("x", {}, "falló", stock)).rejects.toMatchObject({ outage: false, message: "Cheese cuádruple: no disponible por hoy." });
    const closed = reply(400, { error: { status: "FAILED_PRECONDITION", message: "Estamos cerrados." } });
    await expect(callOs("x", {}, "falló", closed)).rejects.toMatchObject({ outage: false });
    await expect(callOs("x", {}, "falló", reply(200, { result: { ok: 1 } }))).resolves.toEqual({ ok: 1 });
  });
});

describe("papas sueltas del menú y de /papas", () => {
  it("entran al OS (nada queda afuera)", () => {
    for (const [size, productId] of [["chica", "porcion_extra"], ["grande", "porcion_grande_solas"]]) {
      const item = buildPapasCartItem(size, { id: "sola", price: 1 });
      expect(cartToOsLines([item])).toEqual({ lines: [{ type: "papas", productId, qty: 1 }], unsupported: null });
    }
  });
});
