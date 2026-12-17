import { navidadLevel } from "../navidad/navidadConfig";
import styles from "./InfoBlock.module.css";

// Bloque fijo al final del menú. El aviso de las fiestas se ve solo mientras
// dura el tema navideño (ver navidad/navidadConfig.js); el resto queda siempre.
export default function InfoBlock({ navidad = navidadLevel() >= 1, level = navidadLevel() }) {
  return (
    <aside className={styles.block} aria-label="Información del local">
      {navidad && level >= 4 ? (
        <svg className={styles.gifts} viewBox="0 0 64 40" aria-hidden="true">
          <rect x="4" y="16" width="26" height="22" rx="2" fill="var(--xmas-red)" />
          <rect x="15" y="16" width="4" height="22" fill="var(--xmas-warm)" />
          <rect x="2" y="11" width="30" height="7" rx="2" fill="var(--xmas-red)" />
          <rect x="15" y="11" width="4" height="7" fill="var(--xmas-warm)" />
          <path d="M17 11c-6-9-12-4-8 0M17 11c6-9 12-4 8 0" fill="none" stroke="var(--xmas-warm)" strokeWidth="2.2" />
          <rect x="36" y="22" width="24" height="16" rx="2" fill="var(--xmas-green)" />
          <rect x="46" y="22" width="4" height="16" fill="var(--xmas-warm)" />
          <rect x="34" y="18" width="28" height="6" rx="2" fill="var(--xmas-green)" />
          <rect x="46" y="18" width="4" height="6" fill="var(--xmas-warm)" />
        </svg>
      ) : null}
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
