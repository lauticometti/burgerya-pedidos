/**
 * WhatsApp message formatters for different item types
 * Extracted from buildWhatsAppText to reduce complexity
 */

import { getArgentinaName } from "./argentinaNames";
import { formatExtrasNames } from "./extrasFormatting";
import { getEffectiveNotice } from "./availability";
import {
  FRIES_UPGRADE_TICKET_LINE,
  hasFriesUpgrade,
  isFriesUpgradeEntry,
} from "./friesUpgrade";

// Nombre a usar en el mensaje de WhatsApp: el argentino directo (sin tachado,
// esto es texto plano) si hay mapeo vigente, si no el nombre original.
function displayName(name) {
  return getArgentinaName(name) || name;
}

/**
 * Get size label for an item (simple, doble, triple, cuádruple)
 */
export function getSizeLabel(item) {
  if (item.meta?.size === "doble") return item.qty > 1 ? "dobles" : "doble";
  if (item.meta?.size === "triple") return item.qty > 1 ? "triples" : "triple";
  if (item.meta?.size === "simple") return item.qty > 1 ? "simples" : "simple";
  if (item.meta?.size === "cuadruple") return item.qty > 1 ? "cuádruples" : "cuádruple";
  return "";
}

/**
 * Format promo picks (with deduplication)
 */
export function formatPromoPicks(picks, itemType) {
  const lines = [];
  const countByName = picks.reduce((acc, pick) => {
    const key = (pick.name || pick.id || "").toLowerCase();
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const hasRepeats = Object.values(countByName).some((count) => count > 1);
  const promoQueue = new Map();

  picks.forEach((pick, idx) => {
    const pickName = displayName(pick.name || pick.id || "");
    const extrasKey = (pick.extras || [])
      .map((extra) => extra.name)
      .sort()
      .join("|")
      .toLowerCase();
    const papasKey = (pick.papas || [])
      .map((extra) => extra.name)
      .sort()
      .join("|")
      .toLowerCase();
    const removedKey = (pick.removedIngredients || [])
      .map((rem) => rem.label || rem.name || rem.id || rem)
      .sort()
      .join("|")
      .toLowerCase();
    const noteKey = (pick.note || "").trim().toLowerCase();
    const baseKey = pickName.toLowerCase();
    const signature = `${baseKey}__${extrasKey}__${papasKey}__${removedKey}__${noteKey}`;
    const groupKey = hasRepeats ? signature : `${signature}__${idx}`;

    if (!promoQueue.has(groupKey)) {
      promoQueue.set(groupKey, { name: pickName, picks: [pick] });
    } else {
      promoQueue.get(groupKey).picks.push(pick);
    }
  });

  const joiner = itemType === "promo" ? " / " : " + ";

  for (const pickGroup of promoQueue.values()) {
    const qtyPrefix = `${pickGroup.picks.length} `;
    const pickLine = ` · ${qtyPrefix}${pickGroup.name.toUpperCase()}`;
    lines.push(pickLine);

    const samplePick = pickGroup.picks[0];
    if (samplePick.removedIngredients?.length) {
      samplePick.removedIngredients.forEach((removal) => {
        const label = removal.label || removal.name || removal.id || removal;
        lines.push(`  - Sin ${label}`);
      });
    }
    if (samplePick.extras?.length) {
      lines.push(`  Agregados: ${formatExtrasNames(samplePick.extras, joiner)}`);
    }
    if (samplePick.papas?.length) {
      lines.push(
        `  Mejorar papas: ${samplePick.papas
          .map((extra) => extra.name)
          .join(joiner)}`,
      );
    }
    if (samplePick.note?.trim()) {
      lines.push(`  Aclaracion: ${samplePick.note.trim()}`);
    }
  }

  return lines;
}

/**
 * Format extra modifiers for an item (extras, papas)
 *
 * La mejora de papas sale en MAYUSCULA y en su propia linea, colgada de la
 * variante: el carrito ya agrupa las unidades identicas, asi que "2 Smoklahoma
 * doble" + "PAPAS: CHEDDAR + BACON" significa que esas DOS llevan las papas
 * especiales, y las que no aparecen con esa linea van normales. Es la unica
 * linea en mayuscula debajo de una burger, para que en cocina no haya que
 * leer el pedido entero para encontrarlas.
 *
 * `burgersById` (opcional) deja mostrar el aviso de ingrediente sin stock
 * vigente (ej. "Sin lechuga") en la comanda: mismo aviso que ya ve el
 * cliente al elegir la burger (ver utils/availability.js), para que no se
 * pierda al llegar a cocina.
 */
export function formatItemModifiers(item, burgersById = {}) {
  const lines = [];
  const joiner = item.meta?.type === "promo" ? " / " : " + ";
  const isPapasItem = item.meta?.type === "papas";

  if (item.meta?.type === "burger") {
    const notice = getEffectiveNotice(burgersById[item.meta?.burgerId]);
    if (notice) lines.push(`  Aviso: ${notice}`);
  }

  if (item.extras?.length) {
    lines.push(`  Agregados: ${formatExtrasNames(item.extras, joiner)}`);
  }
  if (!isPapasItem) {
    if (hasFriesUpgrade(item)) {
      lines.push(`  ${FRIES_UPGRADE_TICKET_LINE}`);
    }
    // Mejoras de papas que no son la actual: carritos viejos guardados en
    // localStorage con opciones que ya no se ofrecen.
    const otherPapas = (item.papas || []).filter(
      (extra) => !isFriesUpgradeEntry(extra),
    );
    if (otherPapas.length) {
      lines.push(
        `  Mejorar papas: ${otherPapas.map((extra) => extra.name).join(joiner)}`,
      );
    }
  }

  return lines;
}
