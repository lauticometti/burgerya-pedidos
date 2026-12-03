import { Link } from "react-router-dom";
import { useCart } from "../../store/useCart";
import usePulse from "../../hooks/usePulse";
import ThemeToggle from "./ThemeToggle";
import styles from "./BrandLogo.module.css";

// Barra superior: logo a la izquierda, "carrito · N" en píldora negra a la derecha.
export default function BrandLogo() {
  const cart = useCart();
  const count = cart.items.reduce((sum, item) => sum + (item.qty ?? 1), 0);

  const pulse = usePulse(count);

  function scrollToTop() {
    if (typeof window === "undefined") return;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className={styles.wrap}>
      <Link
        to="/"
        className={styles.link}
        onClick={scrollToTop}
        aria-label="burger ya. Volver al menú de burgers">
        <div className={styles.text}>burger ya.</div>
      </Link>
      <div className={styles.actions}>
        <ThemeToggle />
        <Link
          to="/carrito"
          className={`${styles.cartPill}${pulse ? ` ${styles.cartPillPulse}` : ""}`}
          aria-label={`carrito · ${count} ${count === 1 ? "producto" : "productos"}. Ver carrito`}>
          carrito · {count}
        </Link>
      </div>
    </div>
  );
}
