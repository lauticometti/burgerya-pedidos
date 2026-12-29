import { describe, it, expect } from "vitest";
import { buildCombo3CartItem, buildCombo3Message, getCombo3BurgerIds, getCombo3NormalPrice, isCombo3Day } from "./combo3Promo";
import { cartToOsLines } from "./osCheckout";

describe("combo3Promo", () => {
  it("solo el día de la promo", () => {
    expect(isCombo3Day("2026-12-22")).toBe(true);
    expect(isCombo3Day("2026-12-23")).toBe(false);
    expect(isCombo3Day("2026-12-29")).toBe(true);
  });
  it("el 29/12 entran solo 3 Cheese, con precio normal de $54.000", () => {
    expect(getCombo3BurgerIds("2026-12-29")).toEqual(["cheese"]);
    expect(getCombo3NormalPrice("2026-12-29")).toBe(54000);
    const item = buildCombo3CartItem(
      [{ id: "cheese", name: "Cheese" }, { id: "cheese", name: "Cheese" }, { id: "cheese", name: "Cheese" }],
      [{ id: "coca_600", label: "Coca 600" }, { id: "sprite_600", label: "Sprite 600" }, { id: "coca_600", label: "Coca 600" }],
    );
    expect(item.name).toBe("3 Cheese dobles");
    expect(cartToOsLines([item]).lines[0].burgerIds).toEqual(["cheese", "cheese", "cheese"]);
  });
  it("arma un pedido claro para WhatsApp", () => {
    const t = buildCombo3Message(["American", "Bacon", "Bacon"], ["Coca 600", "Sprite 600", "Coca Zero 600"]);
    expect(t).toContain("1. American doble + Coca 600");
    expect(t).toContain("$50.000");
  });
  it("la línea del carrito viaja al sistema con las burgers y bebidas elegidas", () => {
    const item = buildCombo3CartItem(
      [{ id: "american", name: "American" }, { id: "bacon", name: "Bacon" }, { id: "bacon", name: "Bacon" }],
      [{ id: "coca_600", label: "Coca 600" }, { id: "sprite_600", label: "Sprite 600" }, { id: "coca_600", label: "Coca 600" }],
    );
    expect(item.unitPrice).toBe(50000);
    expect(cartToOsLines([item])).toEqual({
      lines: [{ type: "promo3", productId: "promo3", qty: 1, burgerIds: ["american", "bacon", "bacon"], drinkIds: ["coca_600", "sprite_600", "coca_600"] }],
      unsupported: null,
    });
  });
});
