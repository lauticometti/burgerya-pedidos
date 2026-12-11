import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { burgers } from "../data/menu";
import { getBurgerPriceInfo } from "./burgerPricing";
import { buildBurgerCartItem } from "../pages/Burgers/burgersUtils";
import { evaluateCoupon } from "./coupons";
import { buildWhatsAppText } from "./whatsapp";
import { getArgentinaTimeParts } from "./storeClosedMode";
import { isTriplePromoActive, TRIPLE_PROMO_BLOCKED_MESSAGE } from "./triplePromo";
import { shouldForceOpen, resolveTestMode } from "./testMode";

const byId = (id) => burgers.find((b) => b.id === id);
const cheese = byId("cheese");
const at = (hhmmss, day = "2026-12-06") => new Date(`${day}T${hhmmss}-03:00`);
const triple = (d) => getBurgerPriceInfo(cheese, "triple", d);
const line = (d) => buildBurgerCartItem(cheese, "triple", triple(d));

describe("Cheese triple entretiempo (06/12/2026 22 a 23)", () => {
  it("21:59 normal, 22:00 promo, 22:59 promo, 23:00 normal", () => {
    expect(triple(at("21:59:59")).finalPrice).toBe(19500);
    expect(triple(at("22:00:00")).finalPrice).toBe(15500);
    expect(triple(at("22:59:59")).finalPrice).toBe(15500);
    expect(triple(at("23:00:00")).finalPrice).toBe(19500);
    expect(triple(at("21:59:59")).offerId).toBeNull();
    expect(triple(at("23:00:00")).offerId).toBeNull();
  });

  it("usa hora de Buenos Aires aunque el reloj venga en UTC", () => {
    expect(triple(new Date("2026-12-07T01:00:00Z")).finalPrice).toBe(15500); // 22:00 BA
    expect(triple(new Date("2026-12-06T22:00:00Z")).finalPrice).toBe(19500); // 19:00 BA
  });

  it("otro día misma hora: sin promo", () => {
    expect(triple(at("22:30:00", "2026-12-05")).finalPrice).toBe(19500);
    expect(triple(at("22:30:00", "2026-12-13")).finalPrice).toBe(19500);
  });

  it("solo cheese triple: ni simple/doble ni otras burgers", () => {
    const d = at("22:30:00");
    expect(getBurgerPriceInfo(cheese, "simple", d).finalPrice).toBe(11500);
    expect(getBurgerPriceInfo(cheese, "doble", d).finalPrice).toBe(15500);
    expect(getBurgerPriceInfo(byId("bacon"), "triple", d).finalPrice).toBe(20500);
  });

  it("isTriplePromoActive: bordes y forzado", () => {
    const p = (m) => ({ dateKey: "2026-12-06", minutes: m });
    expect(isTriplePromoActive(p(1319), { forced: false })).toBe(false);
    expect(isTriplePromoActive(p(1320), { forced: false })).toBe(true);
    expect(isTriplePromoActive(p(1379), { forced: false })).toBe(true);
    expect(isTriplePromoActive(p(1380), { forced: false })).toBe(false);
    expect(isTriplePromoActive({ dateKey: "2026-12-05", minutes: 1330 }, { forced: false })).toBe(false);
    expect(isTriplePromoActive({ dateKey: "2026-12-05", minutes: 100 }, { forced: true })).toBe(true);
  });

  it("cruce de las 23:00 con la triple en el carrito: se reprecia a $19.500 y se desbloquea", () => {
    const inCart = line(at("22:59:00"));
    expect(inCart.unitPrice).toBe(15500);
    expect(inCart.meta.comboLocked).toBe(true);
    // Mismo cálculo que hace CartProvider al cambiar el reloj:
    const after = at("23:00:00");
    expect(getArgentinaTimeParts(after).minutes).toBe(1380);
    const next = triple(after);
    expect(next.finalPrice).toBe(19500);
    expect(next.offerId).toBeNull();
    expect(line(after).meta.comboLocked).toBeUndefined();
  });

  it("DICIEMBRE10 no se combina: el total de la triple queda en $15.500", () => {
    const cartItems = [line(at("22:30:00"))];
    const r = evaluateCoupon({ code: "DICIEMBRE10", cartItems, cartTotal: 15500, now: at("22:30:00") });
    expect(r.error).toBe(TRIPLE_PROMO_BLOCKED_MESSAGE);
    expect(r.discount).toBe(0);
  });

  it("fuera de franja DICIEMBRE10 sigue igual que siempre (10% burgers)", () => {
    const cartItems = [line(at("21:30:00"))];
    const r = evaluateCoupon({ code: "DICIEMBRE10", cartItems, cartTotal: 19500, now: at("21:30:00") });
    expect(r.discount).toBe(1950);
  });

  it("WhatsApp: 'Cheese triple' sin etiquetas de promo", () => {
    const message = decodeURIComponent(
      buildWhatsAppText({
        name: "Test",
        pay: "Transferencia",
        deliveryMode: "Retiro",
        items: [line(at("22:30:00"))],
        totals: { productsSubtotal: 15500, discountAmount: 0, deliveryFee: 0, grandTotal: 15500 },
      }),
    );
    expect(message).toMatch(/^1 Cheese triple$/m);
    expect(message).not.toMatch(/promo|22 a 23|entretiempo|solo hoy/i);
    expect(message).toContain("15.500");
  });

  it("el bloque es solo texto: ninguna imagen", () => {
    const banner = readFileSync(new URL("../pages/Menu/TriplePromoBanner.jsx", import.meta.url), "utf8");
    expect(banner).not.toMatch(/<img|img.*src|burger.img|resolvePublicPath/);
    expect(banner).toContain("TRIPLE_PROMO_TAG");
    expect(banner).toContain("TRIPLE_PROMO_PRICE");
  });

  it("el botón agrega directo (sin modal)", () => {
    const menu = readFileSync(new URL("../pages/Menu/Menu.jsx", import.meta.url), "utf8");
    const i = menu.indexOf("<TriplePromoBanner");
    expect(menu.slice(i, i + 500)).toContain("addTriplePromoBurger");
    expect(menu.slice(i, i + 500)).not.toContain("openBurger");
  });
});

describe("?triple=1 solo fuera de producción", () => {
  const base = { search: "?triple=1", param: "triple" };
  it("preview sí, producción no", () => {
    expect(shouldForceOpen({ ...base, vercelEnv: "preview", hostname: "x.vercel.app" })).toBe(true);
    expect(shouldForceOpen({ ...base, vercelEnv: "production", hostname: "x.vercel.app" })).toBe(false);
    expect(shouldForceOpen({ ...base, vercelEnv: "preview", hostname: "burgerya.com.ar" })).toBe(false);
    expect(shouldForceOpen({ ...base, vercelEnv: "preview", hostname: "www.burgerya.com.ar" })).toBe(false);
    expect(shouldForceOpen({ ...base, hostname: "localhost", isDev: false })).toBe(false);
  });
  it("no se mezcla con ?abierto=1", () => {
    expect(shouldForceOpen({ search: "?abierto=1", param: "triple", vercelEnv: "preview" })).toBe(false);
    const store = new Map();
    const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
    expect(resolveTestMode({ ...base, storage, storageKey: "k", vercelEnv: "preview" })).toBe(true);
    expect(resolveTestMode({ search: "", param: "triple", storage, storageKey: "k", vercelEnv: "preview" })).toBe(true);
  });
});
