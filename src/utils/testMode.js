/* global __VERCEL_ENV__ */
// MODO DE PRUEBA: ?abierto=1 muestra el local como abierto, SOLO fuera de
// producción. No toca horarios (schedule.js): solo el estado que ve la web.
//
// Doble candado, y ante la duda queda cerrado:
//   1. VERCEL_ENV se graba en el build (vite.config.js): en "production" nunca.
//   2. En burgerya.com.ar tampoco, aunque el build estuviera mal configurado.
const PRODUCTION_HOSTS = ["burgerya.com.ar", "www.burgerya.com.ar"];

export function shouldForceOpen({ search = "", vercelEnv = "", hostname = "", isDev = false }) {
  if (new URLSearchParams(search).get("abierto") !== "1") return false;
  if (PRODUCTION_HOSTS.includes(hostname.toLowerCase())) return false;
  if (vercelEnv) return vercelEnv === "preview" || vercelEnv === "development";
  // Sin VERCEL_ENV: solo el servidor de desarrollo local.
  return isDev;
}

// Se lee una sola vez al cargar: sigue valiendo al navegar al carrito sin
// recargar la página.
export const TEST_FORCE_OPEN =
  typeof window !== "undefined" &&
  shouldForceOpen({
    search: window.location.search,
    vercelEnv: typeof __VERCEL_ENV__ === "undefined" ? "" : __VERCEL_ENV__,
    hostname: window.location.hostname,
    isDev: Boolean(import.meta.env?.DEV),
  });
