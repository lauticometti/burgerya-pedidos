import { formatMoney } from "../../utils/formatMoney";
import { TRIPLE_PROMO_PRICE, TRIPLE_PROMO_TAG } from "../../utils/triplePromo";
import styles from "./TriplePromoBanner.module.css";

// Cheese triple entretiempo: solo texto (no hay foto de la triple), mismo
// lenguaje que papas, dips y bebidas. Solo se monta mientras la franja está
// activa (ver Menu.jsx).
export default function TriplePromoBanner({ unavailable = false, onOrder }) {
  return (
    <section className={styles.wrapper} aria-labelledby="triple-promo-title">
      <div className={styles.row}>
        <div className={styles.info}>
          <h2 id="triple-promo-title" className={styles.name}>cheese triple</h2>
          <p className={styles.tag}>{TRIPLE_PROMO_TAG}</p>
        </div>
        <p className={styles.price}>{formatMoney(TRIPLE_PROMO_PRICE)}</p>
      </div>
      <button type="button" className={styles.cta} disabled={unavailable} onClick={onOrder}>
        {unavailable ? "Sin stock" : "pedir cheese triple"}
      </button>
    </section>
  );
}
