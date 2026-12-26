import { describe, expect, it } from "vitest";
import { cartChanges, itemChanges } from "./itemChanges";

const item = {
  removedIngredients: [{ id: "onion", label: "Cebolla" }],
  extras: [{ id: "c", name: "Cheddar" }, { id: "c", name: "Cheddar" }],
  note: " bien cocida ",
};

describe("cambios del pedido", () => {
  it("sin, extras repetidos agrupados y aclaración", () => {
    expect(itemChanges(item)).toEqual(["sin cebolla", "+ Cheddar x2", "aclaración: bien cocida"]);
  });

  it("los cambios de cada burger de una promo dicen de cuál son", () => {
    const promo = { meta: { picks: [{ name: "American", removedIngredients: [{ label: "Ketchup" }] }] } };
    expect(itemChanges(promo)).toEqual(["sin ketchup (American)"]);
  });

  it("aviso de arriba sin repetidos, y vacío si no cambió nada", () => {
    expect(cartChanges([item, item])).toHaveLength(3);
    expect(cartChanges([{ name: "Coca" }])).toEqual([]);
  });
});
