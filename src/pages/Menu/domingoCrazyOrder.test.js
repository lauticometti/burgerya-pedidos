import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { burgers } from "../../data/menu";
import { toast } from "../../utils/toast";
import { addDomingoCrazyBurger, DOMINGO_CRAZY_ADDED_MESSAGE } from "./domingoCrazyOrder";
import { __setDomingoCrazyDateKeyForTests } from "../../utils/domingoCrazy";

// Simula el Crazy del 13/12/2026 (hoy el código no tiene fecha: DATE_KEY = null).
__setDomingoCrazyDateKeyForTests("2026-12-13");

// Estos tests son del Crazy ACTIVO: fijan el interruptor "se terminaron" en
// false para que sigan valiendo aunque en main se pase a true.
vi.mock("../../utils/domingoCrazy", async (importOriginal) => ({
  ...(await importOriginal()),
  DOMINGO_CRAZY_SOLD_OUT: false,
}));

const TODAY = new Date("2026-12-13T21:00:00-03:00");
const cheese = burgers.find((b) => b.id === "cheese");

describe("botón 'pedir cheese doble'", () => {
  it("dos toques = 2 cheese dobles a $11.500, misma línea y sin extras", () => {
    const added = [];
    const messages = [];
    const unsubscribe = toast._subscribe((t) => messages.push(t.message));
    const cart = { add: (item) => added.push(item) };

    addDomingoCrazyBurger({ burger: cheese, cart, date: TODAY });
    addDomingoCrazyBurger({ burger: cheese, cart, date: TODAY });
    unsubscribe();

    expect(added).toHaveLength(2);
    for (const item of added) {
      expect(item.qty).toBe(1);
      expect(item.unitPrice).toBe(11500);
      expect(item.meta.size).toBe("doble");
      expect(item.extras).toEqual([]);
    }
    // Misma key: el carrito las junta en una línea con cantidad 2.
    expect(added[0].key).toBe(added[1].key);
    expect(messages[0]).toBe(DOMINGO_CRAZY_ADDED_MESSAGE);
  });

  it("el botón agrega directo: no abre el modal", () => {
    const menu = readFileSync(new URL("./Menu.jsx", import.meta.url), "utf8");
    const block = menu.slice(menu.indexOf("<DomingoCrazyBanner"), menu.indexOf("<DomingoCrazyBanner") + 500);
    expect(block).toContain("addDomingoCrazyBurger");
    expect(block).not.toContain("openBurger");
  });
});
