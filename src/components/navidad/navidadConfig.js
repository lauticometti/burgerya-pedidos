import { getArgentinaTimeParts } from "../../utils/storeClosedMode";

// Tema navideño (solo estética + el aviso de las fiestas en el bloque de info).
// Se apaga SOLO el 7/1/2027 a las 00:00 hora Argentina, aunque nadie toque nada.
// Para apagarlo ya mismo: NAVIDAD_ENABLED = false.
export const NAVIDAD_ENABLED = true;
export const NAVIDAD_ENDS = "2027-01-07"; // ese día ya no se ve

export function isNavidadActive(parts = getArgentinaTimeParts()) {
  return NAVIDAD_ENABLED && parts.dateKey < NAVIDAD_ENDS;
}
