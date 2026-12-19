import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { isNavidadActive, navidadGreeting, resolvePreviewDay } from "./navidadConfig";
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

  it("el saludo del cierre: 'feliz navidad' hasta el 25 y 'feliz 2027' después", () => {
    expect(navidadGreeting(day("2026-12-16"))).toBe("feliz navidad");
    expect(navidadGreeting(day("2026-12-19"))).toBe("feliz navidad");
    expect(navidadGreeting(day("2026-12-25"))).toBe("feliz navidad");
    expect(navidadGreeting(day("2026-12-26"))).toBe("feliz 2027");
    expect(navidadGreeting(day("2027-01-06"))).toBe("feliz 2027");
    expect(navidadGreeting(day("2027-01-07"))).toBeNull();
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
  it("con Navidad: árbol, saludo, aviso de las fiestas + datos fijos", () => {
    const html = renderToStaticMarkup(<InfoBlock navidad greeting="feliz navidad" />);
    expect(html).toContain("<svg");
    expect(html).toContain("feliz navidad");
    expect(html).toContain("24 y 31 cerrado");
    expect(html).toContain("25 y 1/1 abierto");
    expect(html).toContain("Malaspina 1602, Hurlingham");
    expect(html).toContain("Envíos a todo Hurlingham");
    expect(html).toContain("Miércoles a domingo de 20 a 00 (pedidos desde las 19:30)");
  });

  it("desde el 26: 'feliz 2027.'", () => {
    const nuevo = renderToStaticMarkup(<InfoBlock navidad greeting="feliz 2027" />);
    expect(nuevo).toContain("feliz 2027");
    expect(nuevo).not.toContain("feliz navidad");
  });

  it("después del 7/1: solo los datos fijos", () => {
    const html = renderToStaticMarkup(<InfoBlock navidad={false} greeting={null} />);
    expect(html).not.toContain("cerrado");
    expect(html).not.toContain("<svg");
    expect(html).toContain("Malaspina 1602, Hurlingham");
  });
});

describe("deco en toda la web", () => {
  const menuCss = readFileSync("src/pages/Menu/Menu.module.css", "utf8");
  it("títulos, separadores y burgers se decoran con html[data-navidad]", () => {
    expect(menuCss).toContain(":global(html[data-navidad]) .sectionTitle::before");
    expect(menuCss).toContain(":global(html[data-navidad]) .burgerCard");
  });

  it("las luces cuelgan de la barra fija del menú (acompañan el scroll)", () => {
    expect(readFileSync("src/pages/Menu/Menu.jsx", "utf8")).toContain("<NavidadLights hanging />");
  });

  it("la nieve no se puede tocar y queda bajo 'ver pedido'", () => {
    const snow = readFileSync("src/components/navidad/NavidadSnow.module.css", "utf8");
    expect(snow).toContain("pointer-events: none");
    expect(snow).toContain("z-index: 39");
    expect(snow).toContain("prefers-reduced-motion");
  });
});

describe("carrito en celular", () => {
  it("la barra 'ver pedido' sigue sin cambios y no hay barra de navegación inferior", () => {
    expect(readFileSync("src/components/cart/BottomCartBar.module.css", "utf8")).not.toContain("display: none");
    expect(() => readFileSync("src/components/nav/BottomNav.jsx", "utf8")).toThrow();
  });
});
