import { navidadFeatures, navidadGreeting, navidadHoliday } from "../navidad/navidadConfig";
import NavidadTree from "../navidad/NavidadTree";
import NavidadFireworks from "../navidad/NavidadFireworks";
import styles from "./InfoBlock.module.css";

// Bloque fijo al final del menú. En las fiestas (ver navidad/navidadConfig.js)
// suma el aviso de cerrado/abierto; desde el 23/12 es un cierre grande con el
// árbol (en Año Nuevo, fuegos artificiales) y desde el 24 el saludo.
export default function InfoBlock({
  features = navidadFeatures(),
  greeting = navidadGreeting(),
  holiday = navidadHoliday(),
}) {
  const ny = features.has("ny");
  const big = features.has("extra");
  const classes = [
    styles.block,
    big ? styles.xmas : "",
    features.has("final") ? styles.final : "",
    ny ? styles.ny : "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <aside className={classes} aria-label="Información del local">
      {big ? ny ? <NavidadFireworks className={styles.art} /> : <NavidadTree className={styles.art} /> : null}
      {greeting ? (
        <p className={styles.greeting}>
          {greeting}
          <span className={styles.greetingDot}>.</span>
        </p>
      ) : null}
      {holiday ? (
        <p className={styles.holiday}>
          <span className={styles.closed}>{holiday.closed}</span>
          <span className={styles.sep} aria-hidden="true"> · </span>
          <span className={styles.open}>{holiday.open}</span>
        </p>
      ) : null}
      <ul className={styles.list}>
        <li>Malaspina 1602, Hurlingham</li>
        <li>Envíos a todo Hurlingham</li>
        <li>Miércoles a domingo de 20 a 00 (pedidos desde las 19:30)</li>
      </ul>
    </aside>
  );
}
