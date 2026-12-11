import { formatMoney } from "../../utils/formatMoney";
import { TRIPLE_PROMO_PRICE, TRIPLE_PROMO_TAG } from "../../utils/triplePromo";
import styles from "./TriplePromoBanner.module.css";

// Cheese triple entretiempo: solo texto (no hay foto de la triple), bloque
// invertido de ancho completo. Solo se monta mientras la franja está activa
// (ver Menu.jsx). El precio normal tachado es solo visual.
export default function TriplePromoBanner({ normalPrice, unavailable = false, onOrder }) {
  return (
    <section className={styles.wrapper} aria-labelledby="triple-promo-title">
      <h2 id="triple-promo-title" className={styles.name}>cheese triple</h2>
      <p className={styles.tag}>{TRIPLE_PROMO_TAG}</p>
      <p className={styles.prices}>
        <span className={styles.price}>{formatMoney(TRIPLE_PROMO_PRICE)}</span>
        {normalPrice > TRIPLE_PROMO_PRICE ? (
          <s className={styles.old}>{formatMoney(normalPrice)}</s>
        ) : null}
      </p>
      <button type="button" className={styles.cta} disabled={unavailable} onClick={onOrder}>
        {unavailable ? "Sin stock" : "pedir cheese triple"}
      </button>
    </section>
  );
}
