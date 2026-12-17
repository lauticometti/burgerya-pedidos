import { describe, expect, it } from "vitest";
import { formatArPhone, normalizeArPhone } from "./phone.js";

describe("teléfono del cliente", () => {
  it("de cualquier forma sale igual: celular de 10 dígitos", () => {
    const same = [
      "1123456789",
      "11 2345 6789",
      "11-2345-6789",
      "(11) 2345-6789",
      "011 2345 6789",
      "011 15 2345 6789",
      "11 15 2345 6789",
      "011-15-2345-6789",
      "+54 11 2345 6789",
      "+54 9 11 2345 6789",
      "+5491123456789",
      "0054 9 11 2345 6789",
      "54 11 2345 6789",
      "  11.2345.6789 ",
    ];
    for (const s of same) expect(normalizeArPhone(s), s).toBe("1123456789");
  });

  it("otras zonas: área de 3 y 4 dígitos, con 0 y 15", () => {
    expect(normalizeArPhone("0351 15 123 4567")).toBe("3511234567");
    expect(normalizeArPhone("351 123 4567")).toBe("3511234567");
    expect(normalizeArPhone("+54 9 351 123 4567")).toBe("3511234567");
    expect(normalizeArPhone("02281 15 123456")).toBe("2281123456");
  });

  it("15 sin código de área: se toma el 11", () => {
    expect(normalizeArPhone("15 2345 6789")).toBe("1123456789");
  });

  it("lo que no se entiende da null", () => {
    for (const s of ["", "  ", "abc", "2345 6789", "11 2345 678", "11 2345 67890", "0000000000", "123", null, undefined]) {
      expect(normalizeArPhone(s), String(s)).toBeNull();
    }
  });

  it("es idempotente: volver a normalizar lo ya guardado no lo cambia", () => {
    for (const s of ["011 15 2345 6789", "+54 9 351 123 4567", "15 2345 6789"]) {
      const once = normalizeArPhone(s);
      expect(normalizeArPhone(once)).toBe(once);
    }
  });

  it("se muestra con el mismo formato; lo viejo o raro, tal cual", () => {
    expect(formatArPhone("1123456789")).toBe("11 2345 6789");
    expect(formatArPhone("011 15-2345-6789")).toBe("11 2345 6789");
    expect(formatArPhone("3511234567")).toBe("351 123 4567");
    expect(formatArPhone("12345678")).toBe("12345678");
    expect(formatArPhone("")).toBe("");
    expect(formatArPhone(undefined)).toBe("");
  });
});
