import React from "react";
import { getActiveTheme, setTheme, subscribeTheme } from "../../utils/theme";
import styles from "./ThemeToggle.module.css";

// Botón chico del header: dice a qué tema cambia ("oscuro" o "claro").
export default function ThemeToggle() {
  const theme = React.useSyncExternalStore(subscribeTheme, getActiveTheme, () => "light");
  const next = theme === "dark" ? "light" : "dark";
  const label = next === "dark" ? "oscuro" : "claro";

  return (
    <button
      type="button"
      className={styles.toggle}
      aria-label={`${label}: cambiar a modo ${label}`}
      onClick={() => setTheme(next)}>
      {label}
    </button>
  );
}
