/* global __VERCEL_ENV__ */
import { getArgentinaTimeParts } from "../../utils/storeClosedMode";

// Tema navideño. Se apaga SOLO el 7/1/2027 a las 00:00 hora Argentina.
// Para apagarlo ya mismo: NAVIDAD_ENABLED = false.
export const NAVIDAD_ENABLED = true;
export const NAVIDAD_ENDS = "2027-01-07"; // ese día ya no se ve

// La deco se revela por fecha (hora Argentina), con un salto grande por día.
// Cada parte se prende desde su fecha y queda hasta el 25 inclusive:
//   lights  (17/12) guirnalda fija arriba, se ve siempre al scrollear
//   snow    (20/12) nieve + gorro y estrellas en el logo + pestañas de bastón
//   titles  (21/12) gorrito, primera letra roja, acebo y guirnalda de pino en cada título
//   cards   (22/12) separadores rojo/verde, bolas colgando, combos con borde de bastón, recomendada con gorro
//   extra   (23/12) fondo con estrellitas, luces a los costados, cinta que corre arriba, cierre con árbol
//   final   (24/12) "feliz navidad." en la cinta y en el cierre, doble guirnalda, cierre en verde oscuro
// Desde el 26/12 pasa a Año Nuevo ("ny"): todo en dorado, papel picado en vez
// de nieve, cierre con fuegos artificiales y "feliz 2027.". Se apaga el 7/1.
export const NAVIDAD_FEATURES = [
  ["lights", "2026-12-17"],
  ["snow", "2026-12-20"],
  ["titles", "2026-12-21"],
  ["cards", "2026-12-22"],
  ["extra", "2026-12-23"],
  ["final", "2026-12-24"],
];
export const NAVIDAD_NEW_YEAR_FROM = "2026-12-26";
export const NAVIDAD_HOLIDAY_UNTIL = "2027-01-01"; // último día que se ve el aviso de cerrado/abierto
const NEW_YEAR_FEATURES = ["lights", "snow", "cards", "extra", "final", "ny"];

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

// Qué partes de la deco se ven hoy (Set vacío fuera de la temporada).
export function navidadFeatures(parts) {
  if (!isNavidadActive(parts)) return new Set();
  const day = todayKey(parts);
  if (day >= NAVIDAD_NEW_YEAR_FROM) return new Set(NEW_YEAR_FEATURES);
  return new Set(NAVIDAD_FEATURES.filter(([, from]) => from <= day).map(([name]) => name));
}

export const hasNavidad = (feature, parts) => navidadFeatures(parts).has(feature);

// Saludo: "feliz navidad" el 24 y 25, "feliz 2027" desde el 26; antes, nada.
export function navidadGreeting(parts) {
  const f = navidadFeatures(parts);
  if (f.has("ny")) return "feliz 2027";
  return f.has("final") ? "feliz navidad" : null;
}

// Aviso de los días de fiesta (hasta el 1/1).
export function navidadHoliday(parts) {
  if (!isNavidadActive(parts) || todayKey(parts) > NAVIDAD_HOLIDAY_UNTIL) return null;
  if (todayKey(parts) >= NAVIDAD_NEW_YEAR_FROM) return { closed: "31 cerrado", open: "1/1 abierto" };
  return { closed: "24 y 31 cerrado", open: "25 y 1/1 abierto" };
}

// Marca <html data-navidad="lights snow ..."> para que los CSS de cada sección
// se decoren solos según el día.
export function syncNavidadFlag(parts) {
  if (typeof document === "undefined") return;
  const f = [...navidadFeatures(parts)];
  if (f.length) document.documentElement.setAttribute("data-navidad", f.join(" "));
  else document.documentElement.removeAttribute("data-navidad");
}

// Texto de la cinta que corre arriba del menú (ver NavidadRibbon).
export function ribbonText({ greeting, holiday }) {
  const parts = [];
  if (greeting) parts.push(greeting);
  if (holiday) parts.push(holiday.closed, holiday.open);
  parts.push("envíos a todo hurlingham");
  return parts.join("  ✦  ") + "  ✦  ";
}
