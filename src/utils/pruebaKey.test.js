import { describe, expect, it } from "vitest";
import { pruebaField, resolvePruebaKey } from "./pruebaKey";

const memoryStorage = () => {
  const data = new Map();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
};

describe("clave del modo prueba", () => {
  it("sin parámetro ni nada guardado: sin clave (cliente normal)", () => {
    expect(resolvePruebaKey({ search: "", storage: memoryStorage() })).toBe("");
    expect(pruebaField("")).toEqual({});
  });

  it("?prueba=CLAVE se recuerda en la pestaña y ?prueba= la saca", () => {
    const storage = memoryStorage();
    expect(resolvePruebaKey({ search: "?prueba=abc123", storage })).toBe("abc123");
    expect(resolvePruebaKey({ search: "", storage })).toBe("abc123");
    expect(resolvePruebaKey({ search: "?prueba=", storage })).toBe("");
    expect(resolvePruebaKey({ search: "", storage })).toBe("");
  });

  it("con el storage bloqueado vale la URL", () => {
    const broken = { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); }, removeItem: () => {} };
    expect(resolvePruebaKey({ search: "?prueba=zzz", storage: broken })).toBe("zzz");
  });

  it("se manda al OS como testKey", () => {
    expect(pruebaField("k")).toEqual({ testKey: "k" });
  });
});
