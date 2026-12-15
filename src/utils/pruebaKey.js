// MODO PRUEBA con clave: ?prueba=CLAVE deja pedir fuera de horario y los pedidos quedan marcados PRUEBA en el OS
// (no cuentan en caja ni en ventas; Pulga los puede borrar). La web NO valida la clave: la manda al OS, que la
// compara con su variable de entorno PRUEBA_CLAVE. Un cliente normal no la tiene y ve la web cerrada.
// Se recuerda en la pestaña (sessionStorage) para no perderla al recargar; ?prueba= (vacío) la saca.
const STORAGE_KEY = "burgerya:prueba-clave";

export function resolvePruebaKey({ search = "", storage } = {}) {
  const param = new URLSearchParams(search).get("prueba");
  try {
    if (param !== null) {
      if (param.trim()) storage?.setItem(STORAGE_KEY, param.trim());
      else storage?.removeItem(STORAGE_KEY);
    }
    if (param !== null && param.trim()) return param.trim();
    return storage?.getItem(STORAGE_KEY) || "";
  } catch {
    // storage bloqueado: vale solo el parámetro de la URL
    return param?.trim() || "";
  }
}

function getSessionStorage() {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}

// Se lee una sola vez al cargar y sigue valiendo al navegar sin recargar.
export const PRUEBA_KEY =
  typeof window !== "undefined" ? resolvePruebaKey({ search: window.location.search, storage: getSessionStorage() }) : "";

/** Campos para mandar al OS: vacío si no hay clave. */
export const pruebaField = (key = PRUEBA_KEY) => (key ? { testKey: key } : {});
