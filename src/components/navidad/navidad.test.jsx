import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { isNavidadActive, navidadLevel, resolvePreviewDay } from "./navidadConfig";
import InfoBlock from "../info/InfoBlock";

const day = (dateKey) => ({ dateKey });

describe("tema navideño", () => {
  it("se ve hasta el 6/1/2027 inclusive y se apaga solo el 7/1", () => {
    expect(isNavidadActive(day("2026-12-17"))).toBe(true);
    expect(isNavidadActive(day("2026-12-24"))).toBe(true);
    expect(isNavidadActive(day("2027-01-06"))).toBe(true);
    expect(isNavidadActive(day("2027-01-07"))).toBe(false);
    expect(isNavidadActive(day("2027-02-01"))).toBe(false);
  });

  it("la deco suma un nivel por día y no baja hasta el final", () => {
    expect(navidadLevel(day("2026-12-16"))).toBe(0);
    expect(navidadLevel(day("2026-12-17"))).toBe(1);
    expect(navidadLevel(day("2026-12-18"))).toBe(2);
    expect(navidadLevel(day("2026-12-19"))).toBe(3);
    expect(navidadLevel(day("2026-12-20"))).toBe(4);
    expect(navidadLevel(day("2026-12-31"))).toBe(4);
    expect(navidadLevel(day("2027-01-07"))).toBe(0);
  });

  it("?navidad=fecha solo funciona fuera de producción", () => {
    const search = "?navidad=2026-12-20";
    expect(resolvePreviewDay({ search, vercelEnv: "preview", hostname: "x.vercel.app" })).toBe("2026-12-20");
    expect(resolvePreviewDay({ search, vercelEnv: "production", hostname: "burgerya.com.ar" })).toBeNull();
    expect(resolvePreviewDay({ search, vercelEnv: "preview", hostname: "burgerya.com.ar" })).toBeNull();
    expect(resolvePreviewDay({ search, vercelEnv: "", hostname: "localhost", isDev: false })).toBeNull();
    expect(resolvePreviewDay({ search: "?navidad=hoy", vercelEnv: "preview" })).toBeNull();
  });
});

describe("bloque de info", () => {
  it("con Navidad: aviso de las fiestas + datos fijos", () => {
    const html = renderToStaticMarkup(<InfoBlock navidad level={1} />);
    expect(html).toContain("24 y 31 cerrado");
    expect(html).toContain("25 y 1/1 abierto");
    expect(html).toContain("Malaspina 1602, Hurlingham");
    expect(html).toContain("Envíos a todo Hurlingham");
    expect(html).toContain("Miércoles a domingo de 20 a 00 (pedidos desde las 19:30)");
  });

  it("después del 7/1: solo los datos fijos", () => {
    const html = renderToStaticMarkup(<InfoBlock navidad={false} level={0} />);
    expect(html).not.toContain("cerrado");
    expect(html).toContain("Malaspina 1602, Hurlingham");
  });
});

describe("carrito en celular", () => {
  it("la barra 'ver pedido' sigue sin cambios y no hay barra de navegación inferior", () => {
    expect(readFileSync("src/components/cart/BottomCartBar.module.css", "utf8")).not.toContain("display: none");
    expect(() => readFileSync("src/components/nav/BottomNav.jsx", "utf8")).toThrow();
  });
});
