import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { isNavidadActive } from "./navidadConfig";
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
});

describe("bloque de info", () => {
  it("con Navidad: aviso de las fiestas + datos fijos", () => {
    const html = renderToStaticMarkup(<InfoBlock navidad />);
    expect(html).toContain("24 y 31 cerrado");
    expect(html).toContain("25 y 1/1 abierto");
    expect(html).toContain("Malaspina 1602, Hurlingham");
    expect(html).toContain("Envíos a todo Hurlingham");
    expect(html).toContain("Miércoles a domingo de 20 a 00 (pedidos desde las 19:30)");
  });

  it("después del 7/1: solo los datos fijos", () => {
    const html = renderToStaticMarkup(<InfoBlock navidad={false} />);
    expect(html).not.toContain("cerrado");
    expect(html).toContain("Malaspina 1602, Hurlingham");
  });
});

describe("barra de navegación inferior", () => {
  const css = readFileSync("src/components/nav/BottomNav.module.css", "utf8");
  it("solo en celular y respetando la safe-area del iPhone", () => {
    expect(css).toMatch(/@media \(min-width: 768px\)\s*{\s*\.nav\s*{\s*display: none;/);
    expect(css).toContain("env(safe-area-inset-bottom");
  });
  it("en celular el carrito vive en la barra: sin el rectángulo 'ver pedido'", () => {
    const bar = readFileSync("src/components/cart/BottomCartBar.module.css", "utf8");
    expect(bar).toMatch(/@media \(max-width: 767px\)\s*{\s*\.bar\s*{\s*display: none;/);
  });
  it("la página y las barras de abajo le dejan su lugar", () => {
    expect(readFileSync("src/components/layout/Page.module.css", "utf8")).toContain("var(--bottom-nav-h, 0px)");
    expect(readFileSync("src/components/layout/StickyBar.module.css", "utf8")).toContain("bottom: var(--bottom-nav-h, 0px)");
    expect(readFileSync("src/components/cart/BottomCartBar.module.css", "utf8")).toContain("bottom: var(--bottom-nav-h, 0px)");
  });
});
