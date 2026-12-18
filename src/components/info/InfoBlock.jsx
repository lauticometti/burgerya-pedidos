import { navidadLevel } from "../navidad/navidadConfig";
import styles from "./InfoBlock.module.css";

// Bloque fijo al final del menú. El aviso de las fiestas se ve solo mientras
// dura el tema navideño (ver navidad/navidadConfig.js); el resto queda siempre.
export default function InfoBlock({ navidad = navidadLevel() >= 1, level = navidadLevel() }) {
  return (
    <aside className={styles.block} aria-label="Información del local">
      {navidad && level >= 8 ? (
        <p className={styles.greeting}>
          {level >= 9 ? "feliz 2027" : "feliz navidad"}
          <span className={styles.greetingDot}>.</span>
        </p>
      ) : null}
      {navidad && level >= 6 ? (
        <svg className={styles.pines} viewBox="0 0 56 44" aria-hidden="true">
          <path d="M14 8 5 24h5L2 38h24L18 24h5z" fill="var(--xmas-green)" />
          <rect x="12" y="38" width="4" height="4" fill="var(--hair-strong)" />
          <path d="M14 2l1.2 2.6 2.8.3-2.1 1.9.6 2.8L14 8.2l-2.5 1.4.6-2.8L10 4.9l2.8-.3z" fill="var(--xmas-warm)" />
          <path d="M40 16 33 28h4l-6 10h18l-6-10h4z" fill="var(--xmas-green)" opacity="0.85" />
          <rect x="38" y="38" width="4" height="4" fill="var(--hair-strong)" />
          <path d="M40 10l1 2.2 2.4.3-1.8 1.6.5 2.4L40 15.3l-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z" fill="var(--xmas-warm)" />
        </svg>
      ) : null}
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
