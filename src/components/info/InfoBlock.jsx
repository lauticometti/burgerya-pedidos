import { isNavidadActive } from "../navidad/navidadConfig";
import styles from "./InfoBlock.module.css";

// Bloque fijo al final del menú. El aviso de las fiestas se ve solo mientras
// dura el tema navideño (ver navidad/navidadConfig.js); el resto queda siempre.
export default function InfoBlock({ navidad = isNavidadActive() }) {
  return (
    <aside className={styles.block} aria-label="Información del local">
      {navidad ? (
        <p className={styles.holiday}>
          <span className={styles.closed}>24 y 31 cerrado</span>
          <span className={styles.sep} aria-hidden="true"> · </span>
          <span className={styles.open}>25 y 1/1 abierto</span>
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
