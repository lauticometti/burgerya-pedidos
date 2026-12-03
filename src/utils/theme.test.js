import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles/global.css", "utf8").replace(/\r\n/g, "\n");
const declarations = (selector) => {
  const start = css.indexOf(`${selector} {`);
  expect(start, selector).toBeGreaterThan(-1);
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
  return body.split("\n").map((line) => line.trim()).filter(Boolean);
};

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

describe("tema oscuro", () => {
  const forced = declarations(':root[data-theme="dark"]');

  it("el botón (data-theme) y el sistema usan exactamente los mismos tokens", () => {
    expect(declarations(':root:not([data-theme="light"])')).toEqual(forced);
  });

  it("la barra 'ver pedido' es negra, con borde claro y contraste >= 4,5:1", () => {
    const value = (name) =>
      forced.find((d) => d.startsWith(`${name}:`)).match(/#[0-9a-f]{6}|\d+px/i)[0];
    expect(value("--bar-bg")).toBe("#0b0b0b");
    expect(value("--bar-border")).toBe("#f2f2f2");
    expect(value("--bar-border-w")).toBe("2px");
    const ratio = (luminance(value("--bar-text")) + 0.05) / (luminance(value("--bar-bg")) + 0.05);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});
