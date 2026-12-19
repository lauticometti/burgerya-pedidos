import { isNavidadActive, navidadGreeting } from "../navidad/navidadConfig";
import NavidadTree from "../navidad/NavidadTree";
import styles from "./InfoBlock.module.css";

// Bloque fijo al final del menú. Mientras dura el tema navideño (ver
// navidad/navidadConfig.js) es el cierre fuerte de la web: árbol con luces,
// regalos, saludo y los días de las fiestas. El resto del año, solo los datos.
export default function InfoBlock({ navidad = isNavidadActive(), greeting = navidadGreeting() }) {
  return (
    <aside className={`${styles.block}${navidad ? ` ${styles.xmas}` : ""}`} aria-label="Información del local">
      {navidad ? (
        <>
          <NavidadTree className={styles.tree} />
          {greeting ? (
            <p className={styles.greeting}>
              {greeting}
              <span className={styles.greetingDot}>.</span>
            </p>
          ) : null}
          <p className={styles.holiday}>
            <span className={styles.closed}>24 y 31 cerrado</span>
            <span className={styles.sep} aria-hidden="true"> · </span>
            <span className={styles.open}>25 y 1/1 abierto</span>
          </p>
        </>
      ) : null}
      <ul className={styles.list}>
        <li>Malaspina 1602, Hurlingham</li>
        <li>Envíos a todo Hurlingham</li>
        <li>Miércoles a domingo de 20 a 00 (pedidos desde las 19:30)</li>
      </ul>
    </aside>
  );
}
