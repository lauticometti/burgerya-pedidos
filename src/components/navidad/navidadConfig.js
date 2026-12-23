/* global __VERCEL_ENV__ */
import { getArgentinaTimeParts, getStoreNow } from "../../utils/storeClosedMode";

// Tema de las fiestas. Se apaga SOLO el 7/1/2027 a las 00:00 hora Argentina.
// Para apagarlo ya mismo: NAVIDAD_ENABLED = false.
export const NAVIDAD_ENABLED = true;
export const NAVIDAD_ENDS = "2027-01-07"; // ese día ya no se ve

// Calendario (hora Argentina): cada fila vale desde su fecha hasta la siguiente.
// Partes de la deco:
//   lights   guirnalda fija arriba, se ve siempre al scrollear
//   sides    luces a los costados, gorro y estrellas en el logo (Navidad), pestañas a rayas
//   titles   gorrito, primera letra roja, acebo y guirnalda de pino en cada título (solo Navidad)
//   cards    separadores de colores, bolas colgando, combos con borde a rayas, recomendada destacada
//   extra    fondo con estrellitas, cinta que corre arriba, cierre grande (árbol o fuegos artificiales)
//   final    doble guirnalda y cierre de noche (verde en Navidad, negro en Año Nuevo)
//   snow     nieve que cae (24 y 25)
//   confetti papel picado dorado (desde el 31)
//   ny       modo Año Nuevo: todo pasa a dorado y plata
// Además, arriba del menú: el 24 cartel de nochebuena con cuenta regresiva y
// el 25 hasta las 19:30 el saludo del equipo; el 31 y el 1/1 lo mismo con el
// año nuevo (ver navidadBanner).
const XMAS = ["lights", "sides", "titles", "cards", "extra"];
const NY = ["ny", "lights", "sides", "cards", "extra"];
export const NAVIDAD_CALENDAR = [
  ["2026-12-17", ["lights"]],
  ["2026-12-20", ["lights", "sides"]],
  ["2026-12-21", ["lights", "sides", "titles"]],
  ["2026-12-22", ["lights", "sides", "titles", "cards"]],
  ["2026-12-23", XMAS],
  ["2026-12-24", [...XMAS, "final", "snow"]],
  ["2026-12-26", ["ny", "lights"]],
  ["2026-12-27", ["ny", "lights", "sides"]],
  ["2026-12-28", ["ny", "lights", "sides", "cards"]],
  ["2026-12-29", NY],
  ["2026-12-30", [...NY, "final"]],
  ["2026-12-31", [...NY, "final", "confetti"]],
];
export const NAVIDAD_HOLIDAY_UNTIL = "2027-01-01"; // último día que se ve el aviso de cerrado/abierto
const OPENS_AT = 19 * 60 + 30; // los días de fiesta que abrimos, pedidos desde las 19:30

const PRODUCTION_HOSTS = ["burgerya.com.ar", "www.burgerya.com.ar"];

// Vista previa de otro día y hora: ?navidad=2026-12-24 (a las 21:00) o
// ?navidad=2026-12-24T23:59:50. Solo fuera de producción (mismos candados que
// el modo de prueba, ver utils/testMode.js). Devuelve "AAAA-MM-DDTHH:MM:SS".
export function resolvePreviewDay({ search = "", vercelEnv = "", hostname = "", isDev = false }) {
  const raw = new URLSearchParams(search).get("navidad");
  const m = raw && raw.match(/^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2})(:\d{2})?)?$/);
  if (!m) return null;
  if (PRODUCTION_HOSTS.includes(hostname.toLowerCase())) return null;
  const allowed = vercelEnv ? vercelEnv === "preview" || vercelEnv === "development" : isDev;
  return allowed ? `${m[1]}T${m[2] || "21:00"}${m[3] || ":00"}` : null;
}

// Se lee una sola vez al cargar; el reloj de la vista previa sigue corriendo.
const PREVIEW =
  typeof window === "undefined"
    ? null
    : resolvePreviewDay({
        search: window.location.search,
        vercelEnv: typeof __VERCEL_ENV__ === "undefined" ? "" : __VERCEL_ENV__,
        hostname: window.location.hostname,
        isDev: Boolean(import.meta.env?.DEV),
      });
const PREVIEW_OFFSET = PREVIEW ? Date.parse(`${PREVIEW}-03:00`) - Date.now() : 0;

// "Ahora" para las fiestas: el de la vista previa, o la hora de la web.
export function navidadNowMs() {
  return PREVIEW ? Date.now() + PREVIEW_OFFSET : getStoreNow().getTime();
}

const nowParts = (parts) => parts || getArgentinaTimeParts(new Date(navidadNowMs()));
const todayKey = (parts) => nowParts(parts).dateKey;

export function isNavidadActive(parts) {
  const day = todayKey(parts);
  return NAVIDAD_ENABLED && day >= NAVIDAD_CALENDAR[0][0] && day < NAVIDAD_ENDS;
}

// Qué partes de la deco se ven ahora (Set vacío fuera de la temporada).
export function navidadFeatures(parts) {
  if (!isNavidadActive(parts)) return new Set();
  const day = todayKey(parts);
  const row = NAVIDAD_CALENDAR.filter(([from]) => from <= day).pop();
  return new Set(row[1]);
}

export const hasNavidad = (feature, parts) => navidadFeatures(parts).has(feature);

// Saludo del cierre y de la cinta.
export function navidadGreeting(parts) {
  if (!isNavidadActive(parts)) return null;
  const day = todayKey(parts);
  if (day >= "2027-01-01") return "feliz 2027";
  if (day === "2026-12-31") return "feliz año nuevo";
  if (day >= "2026-12-29") return "se viene el 2027";
  if (day === "2026-12-25") return "feliz navidad";
  if (day === "2026-12-24") return "feliz nochebuena";
  return null;
}

// Aviso de los días de fiesta (hasta el 1/1).
export function navidadHoliday(parts) {
  if (!isNavidadActive(parts) || todayKey(parts) > NAVIDAD_HOLIDAY_UNTIL) return null;
  if (todayKey(parts) >= "2026-12-26") return { closed: "31 cerrado", open: "1/1 abierto" };
  return { closed: "24 y 31 cerrado", open: "25 y 1/1 abierto" };
}

// Cartel grande arriba del menú en los días de fiesta, o null.
// countdownTo: hora (ms) hasta la que cuenta el reloj.
export function navidadBanner(parts) {
  if (!isNavidadActive(parts)) return null;
  const p = nowParts(parts);
  const day = p.dateKey;
  const beforeOpening = (p.minutes ?? 0) < OPENS_AT;
  if (day === "2026-12-24") {
    return {
      kind: "xmas",
      eyebrow: "burger ya te desea",
      title: "feliz nochebuena",
      countdownTo: Date.parse("2026-12-25T00:00:00-03:00"),
      countdownLabel: "para navidad",
      note: "hoy estamos cerrados · mañana 25 abrimos, pedidos desde las 19:30",
    };
  }
  if (day === "2026-12-25" && beforeOpening) {
    return {
      kind: "xmas",
      title: "feliz navidad",
      body: "de parte de todo el equipo de burger ya, nos vemos a la noche.",
      note: "hoy pedidos desde las 19:30",
    };
  }
  if (day === "2026-12-31") {
    return {
      kind: "ny",
      eyebrow: "burger ya te desea",
      title: "feliz año nuevo",
      countdownTo: Date.parse("2027-01-01T00:00:00-03:00"),
      countdownLabel: "para el 2027",
      note: "hoy estamos cerrados · mañana 1/1 abrimos, pedidos desde las 19:30",
    };
  }
  if (day === "2027-01-01" && beforeOpening) {
    return {
      kind: "ny",
      title: "feliz 2027",
      body: "de parte de todo el equipo de burger ya, nos vemos a la noche.",
      note: "hoy pedidos desde las 19:30",
    };
  }
  return null;
}

// Marca <html data-navidad="lights sides ..."> para que los CSS de cada
// sección se decoren solos según el día.
export function syncNavidadFlag(parts) {
  if (typeof document === "undefined") return;
  const f = [...navidadFeatures(parts)];
  const root = document.documentElement;
  if (f.length) root.setAttribute("data-navidad", f.join(" "));
  else root.removeAttribute("data-navidad");
  root.toggleAttribute("data-navidad-lite", f.length > 0 && isLowEndDevice());
}

// Celus viejos o con ahorro de datos: la deco se ve quieta (sin animaciones).
export function isLowEndDevice(nav = typeof navigator === "undefined" ? null : navigator) {
  if (!nav) return false;
  if (nav.connection?.saveData) return true;
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) return true;
  if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 4) return true;
  return false;
}

// Texto de la cinta que corre arriba del menú (ver NavidadRibbon).
export function ribbonText({ greeting, holiday }) {
  const parts = [];
  if (greeting) parts.push(greeting);
  if (holiday) parts.push(holiday.closed, holiday.open);
  parts.push("envíos a todo hurlingham");
  return parts.join("  ✦  ") + "  ✦  ";
}

// Cuenta regresiva del cartel: ["HH", "MM", "SS"].
const pad = (n) => String(n).padStart(2, "0");

export function splitCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60].map(pad);
}

// Noche del 24 y del 31: de 20 a 00 la web manda a la gente a D BARDO
// ("festejá con nuestros amigos"). Para sacarlo: DBARDO_NIGHT_ENABLED = false.
export const DBARDO_NIGHT_ENABLED = true;
export const DBARDO_NIGHT_URL = "https://www.instagram.com/dbardo.hur/";
export const DBARDO_NIGHT_DAYS = ["2026-12-24", "2026-12-31"];
const DBARDO_NIGHT_FROM = 20 * 60; // 20:00 hasta las 00:00

export function isDbardoNight(parts) {
  if (!DBARDO_NIGHT_ENABLED) return false;
  const p = nowParts(parts);
  return DBARDO_NIGHT_DAYS.includes(p.dateKey) && (p.minutes ?? 0) >= DBARDO_NIGHT_FROM;
}

// ¿Hoy hay noche de D BARDO? (para saber si vale la pena mirar el reloj)
export const isDbardoNightDay = (parts) => DBARDO_NIGHT_ENABLED && DBARDO_NIGHT_DAYS.includes(todayKey(parts));
