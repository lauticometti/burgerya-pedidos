import { describe, expect, it } from "vitest";
import { resolveTestMode, shouldForceOpen } from "./testMode";
import { getStoreStatus } from "./storeClosedMode";

// Domingo 29/11/2026 17:30 (BA): antes de abrir.
const CLOSED_TIME = new Date("2026-11-29T17:30:00-03:00");
const PREVIEW_HOST = "burgerya-pedidos-abc.vercel.app";

const statusFor = (params) =>
  getStoreStatus(CLOSED_TIME, { forceOpen: shouldForceOpen(params) });

const memoryStorage = () => {
  const data = new Map();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
};

describe("modo de prueba recordado en la pestaña", () => {
  const preview = { vercelEnv: "preview", hostname: PREVIEW_HOST };

  it("sigue activo al recargar sin el parámetro y se apaga con ?abierto=0", () => {
    const storage = memoryStorage();
    expect(resolveTestMode({ ...preview, storage, search: "?abierto=1" })).toBe(true);
    expect(resolveTestMode({ ...preview, storage, search: "" })).toBe(true);
    expect(resolveTestMode({ ...preview, storage, search: "?abierto=0" })).toBe(false);
    expect(resolveTestMode({ ...preview, storage, search: "" })).toBe(false);
  });

  it("lo recordado no vale en producción ni en burgerya.com.ar", () => {
    const storage = memoryStorage();
    storage.setItem("burgerya:modo-prueba", "1");
    expect(resolveTestMode({ storage, vercelEnv: "production", hostname: PREVIEW_HOST })).toBe(false);
    expect(resolveTestMode({ storage, vercelEnv: "preview", hostname: "burgerya.com.ar" })).toBe(false);
  });

  it("con el storage bloqueado sigue valiendo el parámetro", () => {
    const storage = { getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); }, removeItem() { throw new Error("x"); } };
    expect(resolveTestMode({ ...preview, storage, search: "?abierto=1" })).toBe(true);
  });
});

describe("modo de prueba ?abierto=1", () => {
  it("en producción sigue cerrado", () => {
    for (const hostname of ["burgerya.com.ar", "www.burgerya.com.ar", PREVIEW_HOST]) {
      const status = statusFor({ search: "?abierto=1", vercelEnv: "production", hostname });
      expect(status.isClosed).toBe(true);
      expect(status.bannerState.type).toBe("closed");
    }
  });

  it("en el dominio real sigue cerrado aunque el build diga preview o dev", () => {
    for (const params of [
      { vercelEnv: "preview" },
      { vercelEnv: "", isDev: true },
    ]) {
      const status = statusFor({ search: "?abierto=1", hostname: "burgerya.com.ar", ...params });
      expect(status.isClosed).toBe(true);
    }
  });

  it("sin VERCEL_ENV y fuera de desarrollo queda cerrado", () => {
    expect(statusFor({ search: "?abierto=1", hostname: PREVIEW_HOST }).isClosed).toBe(true);
  });

  it("en preview queda abierto", () => {
    const status = statusFor({
      search: "?abierto=1",
      vercelEnv: "preview",
      hostname: PREVIEW_HOST,
    });
    expect(status.isOpenNow).toBe(true);
    expect(status.isClosed).toBe(false);
    expect(status.bannerState.type).not.toBe("closed");
  });

  it("sin el parámetro, horario normal", () => {
    for (const search of ["", "?abierto=0", "?otro=1"]) {
      const status = statusFor({ search, vercelEnv: "preview", hostname: PREVIEW_HOST });
      expect(status.isClosed).toBe(true);
    }
    expect(getStoreStatus(CLOSED_TIME).isClosed).toBe(true);
    expect(getStoreStatus(new Date("2026-11-29T20:30:00-03:00")).isClosed).toBe(false);
  });
});
