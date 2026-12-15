import { describe, expect, it } from "vitest";
import { getDomingoCrazyCountdown, DOMINGO_CRAZY_OPENS_AT_TS } from "./domingoCrazy";
import { __setDomingoCrazyDateKeyForTests } from "./domingoCrazy";

// Simula el Crazy del 13/12/2026 (hoy el código no tiene fecha: DATE_KEY = null).
__setDomingoCrazyDateKeyForTests("2026-12-13");

const OPENS = Date.parse("2026-12-13T19:30:00-03:00");
const at = (iso) => getDomingoCrazyCountdown(Date.parse(iso), OPENS);

describe("Domingo Crazy: reloj del banner", () => {
  it("sin fecha de Crazy no hay hora de apertura", () => {
    expect(Number.isNaN(DOMINGO_CRAZY_OPENS_AT_TS)).toBe(true);
    expect(new Date(OPENS).toISOString()).toBe("2026-12-13T22:30:00.000Z");
  });

  it("antes de las 19:30 cuenta regresiva hh:mm:ss", () => {
    expect(at("2026-12-13T17:00:00-03:00")).toEqual({ isOpen: false, label: "02:30:00" });
    expect(at("2026-12-13T19:29:59-03:00")).toEqual({ isOpen: false, label: "00:00:01" });
    expect(at("2026-12-13T19:29:59.400-03:00")).toEqual({ isOpen: false, label: "00:00:01" });
    expect(at("2026-12-13T00:00:00-03:00").label).toBe("19:30:00");
  });

  it("desde las 19:30 está abierto", () => {
    expect(at("2026-12-13T19:30:00-03:00").isOpen).toBe(true);
    expect(at("2026-12-13T23:59:00-03:00").isOpen).toBe(true);
  });
});
