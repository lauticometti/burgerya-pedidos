import { cartChanges, itemChanges } from "../../utils/itemChanges";
import styles from "./CartChanges.module.css";

export function ChangeTags({ changes }) {
  if (!changes.length) return null;
  return (
    <div className={styles.tags}>
      {changes.map((text) => (
        <span key={text} className={styles.tag}>
          {text}
        </span>
      ))}
    </div>
  );
}

/** Aviso "Tu pedido tiene cambios". Con `detailed` (paso 2) repite debajo de qué ítem es cada uno. */
export default function CartChanges({ items, detailed = false }) {
  const all = cartChanges(items);
  if (!all.length) return null;
  const changed = detailed ? items.filter((it) => itemChanges(it).length) : [];
  return (
    <section className={styles.box} aria-label="Cambios de tu pedido">
      <p className={styles.title}>Tu pedido tiene cambios: {all.join(", ")}</p>
      {changed.map((it) => (
        <div key={it.key} className={styles.item}>
          <b>
            {it.qty}× {it.name}
            {it.meta?.size && !it.meta?.combo ? ` ${it.meta.size}` : ""}
          </b>
          <ChangeTags changes={itemChanges(it)} />
        </div>
      ))}
    </section>
  );
}
