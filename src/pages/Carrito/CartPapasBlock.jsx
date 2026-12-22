import { papas as papasData } from "../../data/menu";
import {
  buildPapasCartItem,
  buildPapasOptionsBySize,
  indexPapasById,
} from "../Papas/papasUtils";
import { formatMoney } from "../../utils/formatMoney";
import styles from "./CartDrinksBlock.module.css";

// Bloque "agregá papas." debajo de los ítems del carrito. Usa el mismo
// constructor que el menú (buildPapasCartItem), así que el ítem, su key y su
// precio son idénticos a agregarlas desde el menú y viajan igual al sistema.
export default function CartPapasBlock({ onAdd }) {
  const optionsBySize = buildPapasOptionsBySize(indexPapasById(papasData));
  const rows = ["chica", "grande"]
    .map((size) => ({ size, option: optionsBySize[size]?.[0] }))
    .filter(({ option }) => option && option.isAvailable && option.price > 0);
  if (!rows.length) return null;

  return (
    <section className={styles.block} aria-labelledby="cart-papas-title">
      <h2 id="cart-papas-title" className={styles.title}>
        agregá papas.
      </h2>
      <ul className={styles.list}>
        {rows.map(({ size, option }) => (
          <li key={size} className={styles.row}>
            <div className={styles.info}>
              <span className={styles.name}>{option.label.toLowerCase()}</span>
              <span className={styles.price}>{formatMoney(option.price)}</span>
            </div>
            <button
              type="button"
              className={styles.add}
              aria-label={`sumar ${option.label}, ${formatMoney(option.price)}`}
              onClick={() => onAdd(buildPapasCartItem(size, option))}>
              sumar
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
