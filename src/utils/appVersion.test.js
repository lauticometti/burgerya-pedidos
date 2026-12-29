import { describe, expect, it, vi } from "vitest";
import { reloadIfNewVersion } from "./appVersion";

const run = async (v, extra = {}) => {
  const data = new Map();
  const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, val) => data.set(k, val) };
  const reload = vi.fn();
  const deps = { current: "a", fetchImpl: async () => ({ ok: true, json: async () => ({ v }) }), reload, storage: () => storage, ...extra };
  await reloadIfNewVersion(deps);
  await reloadIfNewVersion(deps);
  return reload;
};

describe("versión nueva publicada", () => {
  it("recarga una sola vez", async () => expect(await run("b")).toHaveBeenCalledTimes(1));
  it("misma versión: no recarga", async () => expect(await run("a")).not.toHaveBeenCalled());
  it("sin conexión: no recarga", async () => {
    const reload = await run("b", { fetchImpl: async () => Promise.reject(new Error("sin red")) });
    expect(reload).not.toHaveBeenCalled();
  });
});
