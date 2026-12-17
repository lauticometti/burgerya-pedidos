import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import { isNavidadActive } from "../navidad/navidadConfig";
import styles from "./BrandLogo.module.css";

// Barra superior: logo a la izquierda y botón de tema a la derecha. Al carrito
// se llega por la barra inferior "ver pedido" (components/cart/BottomCartBar).
export default function BrandLogo() {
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
        <div className={styles.text}>
          burger ya<span className={isNavidadActive() ? styles.xmasDot : undefined}>.</span>
        </div>
      </Link>
      <ThemeToggle />
    </div>
  );
}
