import { describe, expect, it } from "vitest";
import { shouldShowOpeningCopy } from "./openingCopy";

describe("línea 'pedí desde las 19:30'", () => {
  it("se ve abierto entre 19:30 y 19:59", () => {
    expect(shouldShowOpeningCopy({ isClosed: false, minutes: 19 * 60 + 30 })).toBe(true);
    expect(shouldShowOpeningCopy({ isClosed: false, minutes: 19 * 60 + 59 })).toBe(true);
  });
  it("desde las 20:00 con el local abierto no se muestra", () => {
    expect(shouldShowOpeningCopy({ isClosed: false, minutes: 20 * 60 })).toBe(false);
    expect(shouldShowOpeningCopy({ isClosed: false, minutes: 22 * 60 })).toBe(false);
  });
  it("cerrado nunca (manda el banner de cierre)", () => {
    expect(shouldShowOpeningCopy({ isClosed: true, minutes: 19 * 60 })).toBe(false);
  });
});
