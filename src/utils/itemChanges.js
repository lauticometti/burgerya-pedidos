// Todo lo que el cliente pidió distinto en un ítem del carrito: se muestra en rojo para que lo vea antes de mandar.
import { formatExtrasNames } from "./extrasFormatting";

const SEP = "\u0001";
const grouped = (list) => (list?.length ? formatExtrasNames(list, SEP).split(SEP).filter(Boolean) : []);

function changesOf({ removedIngredients, extras, papas, note }) {
  return [
    ...(removedIngredients || []).map((r) => `sin ${String(r.label || r.id).toLowerCase()}`),
    ...grouped(extras).map((name) => `+ ${name}`),
    ...grouped(papas).map((name) => `papas con ${name}`),
    ...(note?.trim() ? [`aclaración: ${note.trim()}`] : []),
  ];
}

export function itemChanges(item) {
  const own = changesOf(item || {});
  // Promos: cada burger elegida tiene sus propios cambios.
  const picks = (item?.meta?.picks || []).flatMap((pick) =>
    changesOf(pick).map((text) => `${text} (${pick.name || pick.id})`),
  );
  return [...own, ...picks];
}

/** Todos los cambios del carrito, sin repetir, para el aviso de arriba. */
export function cartChanges(items) {
  return [...new Set((items || []).flatMap(itemChanges))];
}
