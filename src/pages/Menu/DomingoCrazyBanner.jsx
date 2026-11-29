import { resolvePublicPath } from "../../utils/assetPath";
import { formatMoney } from "../../utils/formatMoney";
import { DOMINGO_CRAZY_PRICE, DOMINGO_CRAZY_SIZE } from "../../utils/domingoCrazy";
import styles from "./DomingoCrazyBanner.module.css";

// Protagonista de "/" el 29/11/2026. Textos iguales al flyer.
export default function DomingoCrazyBanner({ burger, unavailable = false, onOrder }) {
  const normalPrice = burger.prices[DOMINGO_CRAZY_SIZE];

  return (
    <section className={styles.wrapper} aria-labelledby="domingo-crazy-title">
      <p className={styles.eyebrow}>solo hoy.</p>
      <h2 id="domingo-crazy-title" className={styles.title}>domingo crazy.</h2>
      <p className={styles.claim}>pagás simple. comés doble.</p>
      <p className={styles.sub}>cheese doble al precio de la simple.</p>
      <img src={resolvePublicPath(burger.img)} alt="Cheese doble" className={styles.photo} />
      <p className={styles.price}>{formatMoney(DOMINGO_CRAZY_PRICE)}</p>
      <p className={styles.note}>
        normal {formatMoney(normalPrice)} · hasta que se termine la carne
      </p>
      <button type="button" className={styles.cta} disabled={unavailable} onClick={onOrder}>
        {unavailable ? "Sin stock" : "pedir cheese doble"}
      </button>
    </section>
  );
}
