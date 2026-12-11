import { COMING_SOON_LABEL, isComingSoon } from "../../utils/availability";
import { formatMoney } from "../../utils/formatMoney";
import styles from "./ComingSoonDrinks.module.css";

// Un solo bloque gris con todas las bebidas "próximamente" (sin botón: no se
// pueden agregar). Al borrar la línea comingSoon de una en data/menu.js, sale
// de acá y aparece sola en la lista normal.
export default function ComingSoonDrinks({ items }) {
  const soon = items.filter(isComingSoon);
  if (!soon.length) return null;
  const from = Math.min(...soon.map((item) => item.price));

  return (
    <div className={styles.block}>
      <p className={styles.title}>{COMING_SOON_LABEL}</p>
      <p className={styles.names}>{soon.map((item) => item.name).join(" · ")}</p>
      <p className={styles.from}>desde {formatMoney(from)}</p>
    </div>
  );
}
