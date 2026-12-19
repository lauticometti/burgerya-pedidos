/* global __VERCEL_ENV__ */
import { getArgentinaTimeParts } from "../../utils/storeClosedMode";

// Tema navideño. Se apaga SOLO el 7/1/2027 a las 00:00 hora Argentina.
// Para apagarlo ya mismo: NAVIDAD_ENABLED = false.
export const NAVIDAD_ENABLED = true;
export const NAVIDAD_ENDS = "2027-01-07"; // ese día ya no se ve

// Toda la deco va completa desde el primer día (luces fijas arriba, nieve,
// guirnaldas, acebo en los títulos, bordes de bastón y el cierre con el
// árbol). Lo único que cambia con la fecha es el saludo del final.
export const NAVIDAD_NEW_YEAR_FROM = "2026-12-26"; // desde acá dice "feliz 2027."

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

// Saludo del cierre: "feliz navidad" hasta el 25, "feliz 2027" después.
export function navidadGreeting(parts) {
  if (!isNavidadActive(parts)) return null;
  return todayKey(parts) >= NAVIDAD_NEW_YEAR_FROM ? "feliz 2027" : "feliz navidad";
}

// Marca <html data-navidad> para que los CSS de cada sección se decoren solos.
export function syncNavidadFlag(parts) {
  if (typeof document === "undefined") return;
  document.documentElement.toggleAttribute("data-navidad", isNavidadActive(parts));
}
