// ¿Se publicó una versión nueva desde que se abrió la web? El build deja su identificador en /version.json.
const KEY = "burgerya:version-reload";
// eslint-disable-next-line no-undef
const CURRENT = typeof __BUILD_ID__ === "string" ? __BUILD_ID__ : "";

export async function reloadIfNewVersion({
  current = CURRENT,
  fetchImpl = (...args) => fetch(...args),
  reload = () => window.location.reload(),
  storage = () => window.sessionStorage,
} = {}) {
  if (!current) return false;
  try {
    const res = await fetchImpl(`${import.meta.env.BASE_URL}version.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return false;
    const { v } = await res.json();
    if (!v || v === current) return false;
    // Una sola recarga por versión: si el celu sigue sirviendo la vieja, no entra en bucle.
    if (storage().getItem(KEY) === v) return false;
    storage().setItem(KEY, v);
    reload();
    return true;
  } catch {
    // Sin conexión, sin archivo (desarrollo) o sin storage: se sigue como está.
    return false;
  }
}
