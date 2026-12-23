import { useEffect } from "react";
import { DBARDO_NIGHT_URL } from "./navidadConfig";
import styles from "./DbardoNight.module.css";

const REDIRECT_AFTER_MS = 4000;

// Pantalla de la noche del 24 y el 31: Burger Ya cerrado, festejá con D BARDO.
// A los 4 segundos manda solo; el botón es por si el navegador no salta.
export default function DbardoNight({ redirect = true }) {
  useEffect(() => {
    if (!redirect || typeof window === "undefined") return undefined;
    const id = setTimeout(() => window.location.assign(DBARDO_NIGHT_URL), REDIRECT_AFTER_MS);
    return () => clearTimeout(id);
  }, [redirect]);
  return (
    <main className={styles.page}>
      <p className={styles.brand}>burger ya<span className={styles.dot}>.</span></p>
      <p className={styles.closed}>hoy la cocina descansa</p>
      <h1 className={styles.title}>festejá con nuestros amigos</h1>
      <a className={styles.button} href={DBARDO_NIGHT_URL}>
        ir a D BARDO
      </a>
      <p className={styles.note}>te llevamos en unos segundos · mañana abrimos, pedidos desde las 19:30</p>
    </main>
  );
}
