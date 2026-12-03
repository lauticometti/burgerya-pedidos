import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { safeStorage } from "./safeStorage";

// Simula el navegador con el almacenamiento bloqueado: con solo LEER
// window.localStorage / sessionStorage ya tira error.
function blockedWindow() {
  const win = { location: { search: "", hostname: "localhost" } };
  for (const name of ["localStorage", "sessionStorage"]) {
    Object.defineProperty(win, name, {
      get() {
        throw new Error("SecurityError: storage bloqueado");
      },
    });
  }
  return win;
}

describe("storage bloqueado", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal("window", blockedWindow());
  });
  afterEach(() => vi.unstubAllGlobals());

  it("safeStorage no tira y recuerda en memoria", () => {
    for (const kind of ["localStorage", "sessionStorage"]) {
      const storage = safeStorage(kind);
      expect(storage.getItem("k")).toBeNull();
      storage.setItem("k", 1);
      expect(storage.getItem("k")).toBe("1");
      storage.removeItem("k");
      expect(storage.getItem("k")).toBeNull();
    }
  });

  it("coupons.js carga y sus lecturas dan un valor por defecto", async () => {
    const coupons = await import("./coupons");
    expect(coupons.loadCoupons()).toEqual([]);
    expect(() => coupons.couponStorage.setItem("usado", "1")).not.toThrow();
    expect(coupons.couponStorage.getItem("usado")).toBe("1");
  });

  it("el número de pedido, el tema y el modo prueba tampoco rompen", async () => {
    const { getNextOrderId } = await import("./orderCounter");
    expect(getNextOrderId()).toBe("1");
    expect(getNextOrderId()).toBe("2");
    const { getStoredTheme } = await import("./theme");
    expect(getStoredTheme()).toBeNull();
    await expect(import("./testMode")).resolves.toBeTruthy();
    await expect(import("./regaloCampaign")).resolves.toBeTruthy();
  });
});

describe("storage sano", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("lee y escribe en el nativo", () => {
    const data = new Map([["a", "1"]]);
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k) => data.get(k) ?? null,
        setItem: (k, v) => data.set(k, String(v)),
        removeItem: (k) => data.delete(k),
      },
    });
    const storage = safeStorage();
    expect(storage.getItem("a")).toBe("1");
    storage.setItem("b", 2);
    expect(data.get("b")).toBe("2");
    storage.removeItem("a");
    expect(data.has("a")).toBe(false);
  });
});
