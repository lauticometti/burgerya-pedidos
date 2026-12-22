import { describe, it, expect } from "vitest";
import { buildCombo3Message, combo3DatosCompletos, isCombo3Day } from "./combo3Promo";

describe("combo3Promo", () => {
  it("solo el día de la promo", () => {
    expect(isCombo3Day("2026-12-22")).toBe(true);
    expect(isCombo3Day("2026-12-23")).toBe(false);
  });
  it("arma un pedido claro", () => {
    const t = buildCombo3Message(["American", "Bacon", "Bacon"], ["Coca 600", "Sprite 600", "Coca Zero 600"]);
    expect(t).toContain("1. American doble + Coca 600");
    expect(t).toContain("3. Bacon doble + Coca Zero 600");
    expect(t).toContain("$50.000");
  });
  it("lleva los datos del cliente", () => {
    const t = buildCombo3Message(["American", "Bacon", "Bacon"], ["Coca 600", "Sprite 600", "Coca Zero 600"], {
      nombre: "Juan", entrega: "delivery", direccion: "Malaspina 1602", pago: "efectivo",
    });
    expect(t).toContain("Nombre: Juan");
    expect(t).toContain("Delivery: Malaspina 1602");
    expect(t).toContain("Pago: efectivo");
  });
  it("pide datos completos", () => {
    expect(combo3DatosCompletos({ nombre: "Juan", entrega: "retiro", pago: "efectivo" })).toBe(true);
    expect(combo3DatosCompletos({ nombre: "Juan", entrega: "delivery", direccion: "", pago: "efectivo" })).toBe(false);
    expect(combo3DatosCompletos({ nombre: "", entrega: "retiro", pago: "efectivo" })).toBe(false);
    expect(combo3DatosCompletos({ nombre: "Juan", entrega: "retiro", pago: "" })).toBe(false);
  });
});
