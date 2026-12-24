import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { isDbardoNight, isLowEndDevice, isNavidadActive, navidadBanner, splitCountdown, navidadFeatures, navidadGreeting, navidadHoliday, resolvePreviewDay, ribbonText } from "./navidadConfig";
import { BannerView } from "./NavidadBanner";
import { DATE_OVERRIDES } from "../../utils/schedule";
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

  it("se revela por día con saltos grandes, y el Año Nuevo también paso a paso", () => {
    const f = (d) => [...navidadFeatures(day(d))].join(" ");
    expect(f("2026-12-16")).toBe("");
    expect(f("2026-12-19")).toBe("lights");
    expect(f("2026-12-20")).toBe("lights sides");
    expect(f("2026-12-21")).toBe("lights sides titles");
    expect(f("2026-12-22")).toBe("lights sides titles cards");
    expect(f("2026-12-23")).toBe("lights sides titles cards extra");
    expect(f("2026-12-24")).toBe("lights sides titles cards extra final snow");
    expect(f("2026-12-25")).toBe("lights sides titles cards extra final snow");
    expect(f("2026-12-26")).toBe("ny lights");
    expect(f("2026-12-27")).toBe("ny lights sides");
    expect(f("2026-12-28")).toBe("ny lights sides cards");
    expect(f("2026-12-29")).toBe("ny lights sides cards extra");
    expect(f("2026-12-30")).toBe("ny lights sides cards extra final");
    expect(f("2026-12-31")).toBe("ny lights sides cards extra final confetti");
    expect(f("2027-01-06")).toBe("ny lights sides cards extra final confetti");
    expect(f("2027-01-07")).toBe("");
  });

  it("saludos: nochebuena el 24, navidad el 25, y el año nuevo de a poco", () => {
    expect(navidadGreeting(day("2026-12-23"))).toBeNull();
    expect(navidadGreeting(day("2026-12-24"))).toBe("feliz nochebuena");
    expect(navidadGreeting(day("2026-12-25"))).toBe("feliz navidad");
    expect(navidadGreeting(day("2026-12-26"))).toBeNull();
    expect(navidadGreeting(day("2026-12-29"))).toBe("se viene el 2027");
    expect(navidadGreeting(day("2026-12-31"))).toBe("feliz año nuevo");
    expect(navidadGreeting(day("2027-01-01"))).toBe("feliz 2027");
    expect(navidadGreeting(day("2027-01-07"))).toBeNull();
  });

  it("cartel de arriba: 24 nochebuena con reloj, 25 a la mañana el saludo, 31 y 1/1 igual con el año nuevo", () => {
    const at = (d, minutes) => navidadBanner({ dateKey: d, minutes });
    expect(at("2026-12-23", 1200)).toBeNull();
    const noche = at("2026-12-24", 1200);
    expect(noche.eyebrow).toBe("burger ya te desea");
    expect(noche.title).toBe("feliz nochebuena");
    expect(noche.countdownTo).toBe(Date.parse("2026-12-25T00:00:00-03:00"));
    const navidad = at("2026-12-25", 60);
    expect(navidad.title).toBe("feliz navidad");
    expect(navidad.body).toBe("de parte de todo el equipo de burger ya, nos vemos a la noche.");
    expect(at("2026-12-25", 19 * 60 + 30)).toBeNull();
    expect(at("2026-12-31", 600).countdownTo).toBe(Date.parse("2027-01-01T00:00:00-03:00"));
    expect(at("2027-01-01", 120).title).toBe("feliz 2027");
    expect(at("2027-01-01", 20 * 60)).toBeNull();
  });

  it("la cuenta regresiva se arma en horas, minutos y segundos", () => {
    expect(splitCountdown(3 * 3600e3 + 5 * 60e3 + 9e3)).toEqual(["03", "05", "09"]);
    expect(splitCountdown(-5)).toEqual(["00", "00", "00"]);
    const html = renderToStaticMarkup(
      <BannerView banner={navidadBanner({ dateKey: "2026-12-24", minutes: 1200 })} now={Date.parse("2026-12-24T20:00:00-03:00")} />,
    );
    expect(html).toContain("feliz nochebuena");
    expect(html).toContain(">04<");
    expect(html).toContain("para navidad");
  });

  it("el 24 y el 31 de 20 a 00 la web manda a D BARDO", () => {
    const at = (d, minutes) => isDbardoNight({ dateKey: d, minutes });
    expect(at("2026-12-24", 19 * 60 + 59)).toBe(false);
    expect(at("2026-12-24", 20 * 60)).toBe(true);
    expect(at("2026-12-24", 23 * 60 + 59)).toBe(true);
    expect(at("2026-12-25", 0)).toBe(false);
    expect(at("2026-12-31", 21 * 60)).toBe(true);
    expect(at("2027-01-01", 0)).toBe(false);
    expect(at("2026-12-23", 21 * 60)).toBe(false);
  });

  it("el 24 y el 31 la web está cerrada", () => {
    expect(DATE_OVERRIDES["2026-12-24"]).toEqual([]);
    expect(DATE_OVERRIDES["2026-12-31"]).toEqual([]);
  });

  it("celus viejos o con ahorro de datos ven la deco quieta", () => {
    expect(isLowEndDevice({ hardwareConcurrency: 4 })).toBe(true);
    expect(isLowEndDevice({ deviceMemory: 2, hardwareConcurrency: 8 })).toBe(true);
    expect(isLowEndDevice({ connection: { saveData: true }, hardwareConcurrency: 8 })).toBe(true);
    expect(isLowEndDevice({ deviceMemory: 4, hardwareConcurrency: 8 })).toBe(false);
    expect(isLowEndDevice({})).toBe(false);
  });

  it("aviso de las fiestas: 24/31 y 25/1-1, después solo 31 y 1/1, y se va el 2/1", () => {
    expect(navidadHoliday(day("2026-12-19"))).toEqual({ closed: "24 y 31 cerrado", open: "25 y 1/1 abierto" });
    expect(navidadHoliday(day("2026-12-27"))).toEqual({ closed: "31 cerrado", open: "1/1 abierto" });
    expect(navidadHoliday(day("2027-01-01"))).not.toBeNull();
    expect(navidadHoliday(day("2027-01-02"))).toBeNull();
  });

  it("la cinta no saluda antes del 24", () => {
    const antes = ribbonText({ greeting: navidadGreeting(day("2026-12-23")), holiday: navidadHoliday(day("2026-12-23")) });
    expect(antes).not.toContain("feliz");
    expect(antes).toContain("24 y 31 cerrado");
    expect(ribbonText({ greeting: "feliz nochebuena", holiday: null })).toContain("feliz nochebuena");
  });

  it("?navidad=fecha solo funciona fuera de producción", () => {
    const search = "?navidad=2026-12-20";
    expect(resolvePreviewDay({ search, vercelEnv: "preview", hostname: "x.vercel.app" })).toBe("2026-12-20T21:00:00");
    expect(resolvePreviewDay({ search: "?navidad=2026-12-24T23:59:50", vercelEnv: "preview", hostname: "x.vercel.app" })).toBe("2026-12-24T23:59:50");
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

  it("23/12 árbol sin saludo; 24 'feliz nochebuena.'; 25 'feliz navidad.'", () => {
    expect(render("2026-12-23")).toContain("<svg");
    expect(render("2026-12-23")).not.toContain("feliz");
    expect(render("2026-12-24")).toContain("feliz nochebuena");
    expect(render("2026-12-25")).toContain("feliz navidad");
  });

  it("Año Nuevo: 28 sin fuegos ni saludo; 29 fuegos y 'se viene el 2027'; 1/1 'feliz 2027.'", () => {
    const html = render("2026-12-28");
    expect(html).toContain("31 cerrado");
    expect(html).not.toContain("<svg");
    expect(html).not.toContain("feliz");
    expect(render("2026-12-29")).toContain("se viene el 2027");
    expect(render("2026-12-29")).toContain("<svg");
    expect(render("2027-01-02")).toContain("feliz 2027");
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

  it("nieve solo el 24 y 25; papel picado desde el 31; quietos si no hay animación", () => {
    const fx = readFileSync("src/components/navidad/NavidadEffects.jsx", "utf8");
    expect(fx).toContain('f.has("snow") || f.has("confetti")');
    const snow = readFileSync("src/components/navidad/NavidadSnow.module.css", "utf8");
    expect(snow).toContain(":global(html[data-navidad-lite]) .flake");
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
