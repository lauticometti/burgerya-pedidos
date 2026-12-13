import { useEffect, useState } from "react";
import { resolvePublicPath } from "../../utils/assetPath";
import { formatMoney } from "../../utils/formatMoney";
import {
  DOMINGO_CRAZY_LIMIT,
  DOMINGO_CRAZY_PRICE,
  DOMINGO_CRAZY_SIZE,
  getDomingoCrazyCountdown,
} from "../../utils/domingoCrazy";
import styles from "./DomingoCrazyBanner.module.css";

// Reloj en vivo: tic por segundo hasta las 19:30 (hora argentina) y después
// se queda quieto en "abierto". Sólo se monta el día de la promo (Menu.jsx),
// así que mañana desaparece junto con el banner.
function useDomingoCrazyCountdown(stopped) {
  const [now, setNow] = useState(() => Date.now());
  const countdown = getDomingoCrazyCountdown(now);

  useEffect(() => {
    if (countdown.isOpen || stopped) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [countdown.isOpen, stopped]);

  return countdown;
}

// Domingo Crazy (13/12/2026): estética de las historias (amarillo fuerte,
// tipografía negra gruesa) dentro de un marco negro de la marca.
// soldOut (DOMINGO_CRAZY_SOLD_OUT): el banner queda, con sello "agotadas", el
// precio tachado y el botón manda a la recomendada (altBurger / onOrderAlt).
export default function DomingoCrazyBanner({
  burger,
  unavailable = false,
  onOrder,
  soldOut = false,
  altBurger = null,
  onOrderAlt,
}) {
  const normalPrice = burger.prices[DOMINGO_CRAZY_SIZE];
  const { isOpen, label } = useDomingoCrazyCountdown(soldOut);

  return (
    <section
      className={`${styles.frame} ${soldOut ? styles.soldOut : ""}`}
      aria-labelledby="domingo-crazy-title"
    >
      <div className={styles.topBar} role={soldOut ? undefined : "timer"} aria-live="off">
        {soldOut ? (
          <p className={`${styles.status} ${styles.statusSoldOut}`}>
            se terminaron las {DOMINGO_CRAZY_LIMIT}. gracias, hurlingham.
          </p>
        ) : isOpen ? (
          <p className={`${styles.status} ${styles.statusOpen}`}>
            <span className={styles.dot} aria-hidden="true" />
            abierto ahora · solo {DOMINGO_CRAZY_LIMIT}
          </p>
        ) : (
          <p className={styles.status}>
            abre en <span className={styles.clock}>{label}</span>
          </p>
        )}
      </div>

      <div className={styles.panel}>
        <p className={styles.eyebrow}>solo hoy · domingo 13/12</p>
        <h2 id="domingo-crazy-title" className={styles.title}>
          domingo
          <br />
          crazy.
        </h2>
        <p className={styles.claim}>pagás simple. comés doble.</p>

        <div className={styles.hero}>
          <img
            src={resolvePublicPath(burger.img)}
            alt="Cheese doble"
            className={styles.photo}
          />
          {soldOut ? (
            <p className={`${styles.stamp} ${styles.stampSoldOut}`}>agotadas</p>
          ) : (
            <p className={styles.stamp} aria-label={`Solo ${DOMINGO_CRAZY_LIMIT}`}>
              <span className={styles.stampSmall}>solo</span>
              <span className={styles.stampBig}>{DOMINGO_CRAZY_LIMIT}</span>
            </p>
          )}
        </div>

        <p className={styles.prices}>
          {soldOut ? (
            <s className={`${styles.price} ${styles.priceGone}`}>{formatMoney(DOMINGO_CRAZY_PRICE)}</s>
          ) : (
            <span className={styles.price}>{formatMoney(DOMINGO_CRAZY_PRICE)}</span>
          )}
          {!soldOut && normalPrice > DOMINGO_CRAZY_PRICE ? (
            <span className={styles.old}>
              <span className={styles.oldLabel}>antes</span>
              <s>{formatMoney(normalPrice)}</s>
            </span>
          ) : null}
        </p>
        <p className={styles.note}>
          {soldOut
            ? "la cheese sigue en la carta a precio normal."
            : "cheese doble al precio de la simple."}
        </p>

        {soldOut ? (
          altBurger ? (
            <button
              type="button"
              className={styles.cta}
              onClick={onOrderAlt}
            >
              pedí la {altBurger.name.toLowerCase()}
            </button>
          ) : null
        ) : (
          <button
            type="button"
            className={`${styles.cta} ${isOpen && !unavailable ? styles.ctaLive : ""}`}
            disabled={unavailable}
            onClick={onOrder}
          >
            {unavailable ? "sin stock" : "pedir cheese doble"}
          </button>
        )}
      </div>
    </section>
  );
}
