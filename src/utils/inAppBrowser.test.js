import { describe, expect, it } from "vitest";
import { chromeIntentUrl, isAndroid, isInAppBrowser, safariUrl } from "./inAppBrowser";
import { readCurrentOrder, saveCurrentOrder } from "./currentOrder";

const IG_IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0";

describe("navegador de Instagram", () => {
  it("lo detecta y no confunde a Safari ni a Chrome", () => {
    expect(isInAppBrowser(IG_IOS)).toBe(true);
    expect(isAndroid(IG_IOS)).toBe(false);
    expect(isInAppBrowser("Mozilla/5.0 (iPhone) Version/18.0 Mobile Safari/604.1")).toBe(false);
    expect(isInAppBrowser("Mozilla/5.0 (Linux; Android 14) Chrome/130.0 Mobile Safari/537.36")).toBe(false);
  });
  it("arma los links para salir", () => {
    const intent = chromeIntentUrl("https://burgerya.com.ar/?prueba=abc");
    expect(intent).toMatch(/^intent:\/\/burgerya\.com\.ar\/\?prueba=abc#Intent;scheme=https;package=com\.android\.chrome;/);
    expect(intent).toContain(encodeURIComponent("abrir=no"));
    expect(safariUrl("https://burgerya.com.ar/")).toBe("x-safari-https://burgerya.com.ar/");
  });
});

describe("pedido en curso", () => {
  it("se recuerda 12 horas", () => {
    const now = 1_000_000_000_000;
    saveCurrentOrder({ number: 12, token: "abcdefgh12345678" }, now);
    expect(readCurrentOrder(now + 60_000)).toMatchObject({ number: 12, token: "abcdefgh12345678" });
    expect(readCurrentOrder(now + 13 * 3_600_000)).toBeNull();
  });
});
