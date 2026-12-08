import { describe, expect, it } from "vitest";
import { getOpeningCopy, OPENING_COPY, OPENING_COPY_LATE } from "./openingCopy";

describe("línea 'pedí desde las 19:30'", () => {
  it("se ve abierto entre 19:30 y 19:59", () => {
    expect(getOpeningCopy({ isClosed: false, minutes: 19 * 60 + 30 })).toBe(OPENING_COPY);
    expect(getOpeningCopy({ isClosed: false, minutes: 19 * 60 + 59 })).toBe(OPENING_COPY);
  });
  it("desde las 20:00 con el local abierto cambia al mensaje tardío", () => {
    expect(getOpeningCopy({ isClosed: false, minutes: 20 * 60 })).toBe(OPENING_COPY_LATE);
    expect(getOpeningCopy({ isClosed: false, minutes: 22 * 60 })).toBe(OPENING_COPY_LATE);
  });
  it("cerrado no muestra nada (manda el banner de cierre)", () => {
    expect(getOpeningCopy({ isClosed: true, minutes: 19 * 60 })).toBe(null);
    expect(getOpeningCopy({ isClosed: true, minutes: 21 * 60 })).toBe(null);
  });
});
