import { bebidas, cervezas } from "../../data/menu";
import { isItemUnavailable } from "../../utils/availability";
import { createBebidaItem, createCervezaItem } from "../../utils/cartItemBuilders";
import { formatMoney } from "../../utils/formatMoney";
import styles from "./CartDrinksBlock.module.css";

// Bloque "agregá una bebida." debajo de los ítems del carrito. Usa los mismos
// constructores de ítem que el menú (createBebidaItem / createCervezaItem), así
// que el ítem, su key y su precio son idénticos a agregarla desde el menú.
export default function CartDrinksBlock({ onAdd }) {
  const drinks = [
    ...bebidas.map((item) => ({ item, build: createBebidaItem })),
    ...cervezas.map((item) => ({ item, build: createCervezaItem })),
  ].filter(({ item }) => !isItemUnavailable(item));
  if (!drinks.length) return null;

  return (
    <section className={styles.block} aria-labelledby="cart-drinks-title">
      <h2 id="cart-drinks-title" className={styles.title}>
        agregá una bebida.
      </h2>
      <ul className={styles.list}>
        {drinks.map(({ item, build }) => (
          <li key={item.id} className={styles.row}>
            <div className={styles.info}>
              <span className={styles.name}>{item.name}</span>
              <span className={styles.price}>{formatMoney(item.price)}</span>
            </div>
            <button
              type="button"
              className={styles.add}
              aria-label={`sumar ${item.name}, ${formatMoney(item.price)}`}
              onClick={() => onAdd(build(item))}>
              sumar
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
