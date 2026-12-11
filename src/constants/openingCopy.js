// Línea de horario de la home cuando el local está abierto. Es solo copy:
// los horarios reales (apertura, cocina, cierre) salen de utils/schedule.js.
// Con el local cerrado no se muestra: ahí manda el banner negro de cierre.
export const OPENING_COPY =
  "pedí desde las 19:30 · los que piden antes de las 20, salen primero.";

// Desde las 20:00 "salen primero" ya no tiene sentido (a esa hora ya está
// todo en cocina): cambia a este otro texto en vez de desaparecer.
export const OPENING_COPY_LATE = "estamos haciendo burgers · pedí y comé la tuya.";

export const OPENING_COPY_UNTIL_MINUTES = 20 * 60;

// Texto a mostrar, o null si no corresponde mostrar nada (local cerrado).
export function getOpeningCopy({ isClosed, minutes }) {
  if (isClosed) return null;
  return minutes < OPENING_COPY_UNTIL_MINUTES ? OPENING_COPY : OPENING_COPY_LATE;
}
