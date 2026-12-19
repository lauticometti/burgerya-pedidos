import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { isNavidadActive, navidadFeatures, navidadGreeting, navidadHoliday, resolvePreviewDay, ribbonText } from "./navidadConfig";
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

  it("se revela por día con saltos grandes y pasa a Año Nuevo el 26", () => {
    const f = (d) => [...navidadFeatures(day(d))].join(" ");
    expect(f("2026-12-16")).toBe("");
    expect(f("2026-12-19")).toBe("lights");
    expect(f("2026-12-20")).toBe("lights snow");
    expect(f("2026-12-21")).toBe("lights snow titles");
    expect(f("2026-12-22")).toBe("lights snow titles cards");
    expect(f("2026-12-23")).toBe("lights snow titles cards extra");
    expect(f("2026-12-24")).toBe("lights snow titles cards extra final");
    expect(f("2026-12-25")).toBe("lights snow titles cards extra final");
    expect(f("2026-12-26")).toContain("ny");
    expect(f("2026-12-26")).not.toContain("titles");
    expect(f("2027-01-06")).toContain("ny");
    expect(f("2027-01-07")).toBe("");
  });

  it("'feliz navidad' recién el 24 y 25; 'feliz 2027' desde el 26", () => {
    expect(navidadGreeting(day("2026-12-19"))).toBeNull();
    expect(navidadGreeting(day("2026-12-23"))).toBeNull();
    expect(navidadGreeting(day("2026-12-24"))).toBe("feliz navidad");
    expect(navidadGreeting(day("2026-12-25"))).toBe("feliz navidad");
    expect(navidadGreeting(day("2026-12-26"))).toBe("feliz 2027");
    expect(navidadGreeting(day("2027-01-07"))).toBeNull();
  });

  it("aviso de las fiestas: 24/31 y 25/1-1, después solo 31 y 1/1, y se va el 2/1", () => {
    expect(navidadHoliday(day("2026-12-19"))).toEqual({ closed: "24 y 31 cerrado", open: "25 y 1/1 abierto" });
    expect(navidadHoliday(day("2026-12-27"))).toEqual({ closed: "31 cerrado", open: "1/1 abierto" });
    expect(navidadHoliday(day("2027-01-01"))).not.toBeNull();
    expect(navidadHoliday(day("2027-01-02"))).toBeNull();
  });

  it("la cinta no dice 'feliz navidad' antes del 24", () => {
    const antes = ribbonText({ greeting: navidadGreeting(day("2026-12-23")), holiday: navidadHoliday(day("2026-12-23")) });
    expect(antes).not.toContain("feliz");
    expect(antes).toContain("24 y 31 cerrado");
    expect(ribbonText({ greeting: "feliz navidad", holiday: null })).toContain("feliz navidad");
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
  const H = { closed: "24 y 31 cerrado", open: "25 y 1/1 abierto" };
  const render = (d) =>
    renderToStaticMarkup(
      <InfoBlock features={navidadFeatures(day(d))} greeting={navidadGreeting(day(d))} holiday={navidadHoliday(day(d))} />,
    );

  it("hoy (19/12): aviso de las fiestas + datos fijos, sin árbol ni saludo", () => {
    const html = render("2026-12-19");
    expect(html).toContain("24 y 31 cerrado");
    expect(html).toContain("25 y 1/1 abierto");
    expect(html).toContain("Malaspina 1602, Hurlingham");
    expect(html).toContain("Envíos a todo Hurlingham");
    expect(html).toContain("Miércoles a domingo de 20 a 00 (pedidos desde las 19:30)");
    expect(html).not.toContain("<svg");
    expect(html).not.toContain("feliz");
  });

  it("23/12 árbol sin saludo; 24/12 árbol + 'feliz navidad.'", () => {
    expect(render("2026-12-23")).toContain("<svg");
    expect(render("2026-12-23")).not.toContain("feliz");
    expect(render("2026-12-24")).toContain("feliz navidad");
  });

  it("Año Nuevo: 'feliz 2027.' y sin 'feliz navidad'", () => {
    const html = render("2026-12-28");
    expect(html).toContain("feliz 2027");
    expect(html).toContain("31 cerrado");
    expect(html).not.toContain("feliz navidad");
  });

  it("después del 7/1: solo los datos fijos", () => {
    const html = renderToStaticMarkup(<InfoBlock features={new Set()} greeting={null} holiday={null} />);
    expect(html).not.toContain("cerrado");
    expect(html).not.toContain("<svg");
    expect(html).toContain("Malaspina 1602, Hurlingham");
    expect(H.closed).toBe("24 y 31 cerrado");
  });
});

describe("deco en toda la web", () => {
  const menuCss = readFileSync("src/pages/Menu/Menu.module.css", "utf8");
  it("títulos (21/12) y burgers (22/12) se decoran según el día", () => {
    expect(menuCss).toContain(':global(html[data-navidad~="titles"]) .sectionTitle::before');
    expect(menuCss).toContain(':global(html[data-navidad~="cards"]) .burgerCard');
  });

  it("las luces cuelgan de la barra fija del menú (acompañan el scroll)", () => {
    expect(readFileSync("src/pages/Menu/Menu.jsx", "utf8")).toContain("<NavidadLights hanging />");
  });

  it("sin nieve en Navidad (solo papel picado en Año Nuevo)", () => {
    const fx = readFileSync("src/components/navidad/NavidadEffects.jsx", "utf8");
    expect(fx).toContain('f.has("ny") ? <NavidadSnow confetti />');
  });

  it("el papel picado no se puede tocar y queda bajo 'ver pedido'", () => {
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
