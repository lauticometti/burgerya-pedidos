import { describe, expect, it } from "vitest";
import { getDomingoCrazyCountdown, DOMINGO_CRAZY_OPENS_AT_TS } from "./domingoCrazy";

const at = (iso) => getDomingoCrazyCountdown(Date.parse(iso));

describe("Domingo Crazy: reloj del banner", () => {
  it("abre a las 19:30 hora argentina", () => {
    expect(new Date(DOMINGO_CRAZY_OPENS_AT_TS).toISOString()).toBe("2026-12-13T22:30:00.000Z");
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
