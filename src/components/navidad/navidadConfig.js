/* global __VERCEL_ENV__ */
import { getArgentinaTimeParts } from "../../utils/storeClosedMode";

// Tema navideño. Se apaga SOLO el 7/1/2027 a las 00:00 hora Argentina.
// Para apagarlo ya mismo: NAVIDAD_ENABLED = false.
export const NAVIDAD_ENABLED = true;
export const NAVIDAD_ENDS = "2027-01-07"; // ese día ya no se ve

// La deco crece sola: cada fecha de esta lista suma un nivel (ver NavidadDeco).
// 1 (17/12) luces + punto rojo · 2 (18) gorro de Papá Noel · 3 (19) bolas
// colgando de las luces · 4 (20) regalos en el bloque de info · 5 (21) bastón
// de caramelo bajo las pestañas · 6 (22) pinitos en el bloque de info ·
// 7 (23) estrellitas junto al logo · 8 (24) "feliz navidad." · 9 (31) "feliz 2027.".
// Para sumar más deco: nueva fecha acá + el elemento que la usa con navidadLevel() >= N.
export const NAVIDAD_STEPS = [
  "2026-12-17",
  "2026-12-18",
  "2026-12-19",
  "2026-12-20",
  "2026-12-21",
  "2026-12-22",
  "2026-12-23",
  "2026-12-24",
  "2026-12-31",
];

const PRODUCTION_HOSTS = ["burgerya.com.ar", "www.burgerya.com.ar"];

// Vista previa de otro día: ?navidad=2026-12-20. Solo fuera de producción
// (mismos candados que el modo de prueba, ver utils/testMode.js).
export function resolvePreviewDay({ search = "", vercelEnv = "", hostname = "", isDev = false }) {
  const day = new URLSearchParams(search).get("navidad");
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  if (PRODUCTION_HOSTS.includes(hostname.toLowerCase())) return null;
  const allowed = vercelEnv ? vercelEnv === "preview" || vercelEnv === "development" : isDev;
  return allowed ? day : null;
}

// Se lee una sola vez al cargar: sigue valiendo al navegar sin recargar.
const PREVIEW_DAY =
  typeof window === "undefined"
    ? null
    : resolvePreviewDay({
        search: window.location.search,
        vercelEnv: typeof __VERCEL_ENV__ === "undefined" ? "" : __VERCEL_ENV__,
        hostname: window.location.hostname,
        isDev: Boolean(import.meta.env?.DEV),
      });

const todayKey = (parts) => PREVIEW_DAY || (parts || getArgentinaTimeParts()).dateKey;

export function isNavidadActive(parts) {
  return NAVIDAD_ENABLED && todayKey(parts) < NAVIDAD_ENDS;
}

// 0 si no hay Navidad; si no, cuántas fechas de NAVIDAD_STEPS ya llegaron.
export function navidadLevel(parts) {
  if (!isNavidadActive(parts)) return 0;
  const day = todayKey(parts);
  return NAVIDAD_STEPS.filter((d) => d <= day).length;
}
