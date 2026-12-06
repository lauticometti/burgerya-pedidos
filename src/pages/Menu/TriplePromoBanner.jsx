import { resolvePublicPath } from "../../utils/assetPath";
import { formatMoney } from "../../utils/formatMoney";
import { TRIPLE_PROMO_PRICE, TRIPLE_PROMO_SIZE, TRIPLE_PROMO_TAG } from "../../utils/triplePromo";
import styles from "./DomingoCrazyBanner.module.css";

// Cheese triple entretiempo: mismo lenguaje visual que Domingo Crazy.
// Solo se monta mientras la franja está activa (ver Menu.jsx).
export default function TriplePromoBanner({ burger, unavailable = false, onOrder }) {
  const normalPrice = burger.prices[TRIPLE_PROMO_SIZE];

  return (
    <section className={styles.wrapper} aria-labelledby="triple-promo-title">
      <p className={styles.eyebrow}>{TRIPLE_PROMO_TAG}</p>
      <h2 id="triple-promo-title" className={styles.claim}>cheese triple al precio de la doble.</h2>
      <img src={resolvePublicPath(burger.img)} alt="Cheese triple" className={styles.photo} />
      <p className={styles.price}>{formatMoney(TRIPLE_PROMO_PRICE)}</p>
      <p className={styles.note}>normal {formatMoney(normalPrice)} · incluye papas</p>
      <button type="button" className={styles.cta} disabled={unavailable} onClick={onOrder}>
        {unavailable ? "Sin stock" : "pedir cheese triple"}
      </button>
    </section>
  );
}
