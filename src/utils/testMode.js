/* global __VERCEL_ENV__ */
// MODO DE PRUEBA: ?abierto=1 muestra el local como abierto, SOLO fuera de
// producción. No toca horarios (schedule.js): solo el estado que ve la web.
//
// Doble candado, y ante la duda queda cerrado:
//   1. VERCEL_ENV se graba en el build (vite.config.js): en "production" nunca.
//   2. En burgerya.com.ar tampoco, aunque el build estuviera mal configurado.
const PRODUCTION_HOSTS = ["burgerya.com.ar", "www.burgerya.com.ar"];

export function shouldForceOpen({
  search = "",
  vercelEnv = "",
  hostname = "",
  isDev = false,
  param = "abierto",
}) {
  if (new URLSearchParams(search).get(param) !== "1") return false;
  if (PRODUCTION_HOSTS.includes(hostname.toLowerCase())) return false;
  if (vercelEnv) return vercelEnv === "preview" || vercelEnv === "development";
  // Sin VERCEL_ENV: solo el servidor de desarrollo local.
  return isDev;
}

const STORAGE_KEY = "burgerya:modo-prueba";

// El parámetro se recuerda en la pestaña (sessionStorage) para no perderlo al
// recargar o volver a entrar sin él. ?abierto=0 lo apaga. Los mismos candados
// de shouldForceOpen valen también para lo recordado.
export function resolveTestMode({
  search = "",
  storage,
  param: paramName = "abierto",
  storageKey = STORAGE_KEY,
  ...env
}) {
  const param = new URLSearchParams(search).get(paramName);
  let remembered = false;
  try {
    if (param !== null && param !== "1") storage?.removeItem(storageKey);
    remembered = param === null && storage?.getItem(storageKey) === "1";
  } catch {
    // storage bloqueado: vale solo el parámetro de la URL
  }
  const active = shouldForceOpen({
    ...env,
    param: paramName,
    search: remembered ? `?${paramName}=1` : search,
  });
  if (active) {
    try {
      storage?.setItem(storageKey, "1");
    } catch {
      // sin storage sigue valiendo mientras no se recargue
    }
  }
  return active;
}

function getSessionStorage() {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}

// Se lee una sola vez al cargar: sigue valiendo al navegar al carrito sin
// recargar la página.
export const TEST_FORCE_OPEN =
  typeof window !== "undefined" &&
  resolveTestMode({
    storage: getSessionStorage(),
    search: window.location.search,
    vercelEnv: typeof __VERCEL_ENV__ === "undefined" ? "" : __VERCEL_ENV__,
    hostname: window.location.hostname,
    isDev: Boolean(import.meta.env?.DEV),
  });

// ?triple=1 fuerza la promo "Cheese triple entretiempo" activa (sin importar
// fecha ni hora), con los mismos candados: nunca en producción.
export const TEST_FORCE_TRIPLE_PROMO =
  typeof window !== "undefined" &&
  resolveTestMode({
    storage: getSessionStorage(),
    search: window.location.search,
    param: "triple",
    storageKey: "burgerya:modo-prueba-triple",
    vercelEnv: typeof __VERCEL_ENV__ === "undefined" ? "" : __VERCEL_ENV__,
    hostname: window.location.hostname,
    isDev: Boolean(import.meta.env?.DEV),
  });
