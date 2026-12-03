// Tema claro/oscuro. Sin elección guardada se sigue al sistema
// (prefers-color-scheme); la elección va en data-theme de <html>, que gana en
// styles/global.css. index.html repite la lectura antes del primer pintado.
export const THEME_STORAGE_KEY = "burgerya:tema";
const THEME_COLORS = { light: "#ffffff", dark: "#0b0b0b" };

export function getStoredTheme() {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function systemQuery() {
  if (typeof window === "undefined" || !window.matchMedia) return null;
  return window.matchMedia("(prefers-color-scheme: dark)");
}

export function getActiveTheme() {
  if (typeof document === "undefined") return "light";
  const forced = document.documentElement.getAttribute("data-theme");
  if (forced === "light" || forced === "dark") return forced;
  return systemQuery()?.matches ? "dark" : "light";
}

export function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", THEME_COLORS[theme]));
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // sin storage la elección dura hasta recargar
  }
  window.dispatchEvent(new Event("burgerya:tema"));
}

export function subscribeTheme(onChange) {
  const query = systemQuery();
  window.addEventListener("burgerya:tema", onChange);
  query?.addEventListener?.("change", onChange);
  return () => {
    window.removeEventListener("burgerya:tema", onChange);
    query?.removeEventListener?.("change", onChange);
  };
}
