import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { bebidas } from "../../data/menu";
import ComingSoonDrinks from "./ComingSoonDrinks";

describe("bloque único 'próximamente.'", () => {
  const soon = bebidas.filter((b) => b.comingSoon);

  it("nombra todas las próximamente, 'desde $4.500', sin botones ni las que se venden", () => {
    const html = renderToStaticMarkup(<ComingSoonDrinks items={bebidas} />);
    expect(html).toContain("próximamente.");
    expect(html).toContain("desde $4.500");
    for (const b of soon) expect(html).toContain(b.name);
    expect(html).not.toContain("Coca Cola");
    expect(html).not.toContain("<button");
  });

  it("al activar una sale del bloque; sin ninguna, el bloque no existe", () => {
    const activadas = bebidas.map((b) => (b.id === "sprite_175" ? { ...b, comingSoon: undefined } : b));
    expect(renderToStaticMarkup(<ComingSoonDrinks items={activadas} />)).not.toContain("Sprite 1.75L");
    expect(renderToStaticMarkup(<ComingSoonDrinks items={bebidas.filter((b) => !b.comingSoon)} />)).toBe("");
  });
});
