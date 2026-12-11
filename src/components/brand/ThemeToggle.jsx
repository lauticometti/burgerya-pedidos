import React from "react";
import { getActiveTheme, setTheme, subscribeTheme } from "../../utils/theme";
import styles from "./ThemeToggle.module.css";

const ICON_PROPS = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: "false",
};

function SunIcon() {
  return (
    <svg {...ICON_PROPS}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

// Botón del header: el ícono muestra a qué tema cambia (luna: pasar a oscuro;
// sol: pasar a claro).
export default function ThemeToggle() {
  const theme = React.useSyncExternalStore(subscribeTheme, getActiveTheme, () => "light");
  const next = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      className={styles.toggle}
      aria-label={next === "dark" ? "cambiar a modo oscuro" : "cambiar a modo claro"}
      onClick={() => setTheme(next)}>
      {next === "dark" ? <MoonIcon /> : <SunIcon />}
    </button>
  );
}
