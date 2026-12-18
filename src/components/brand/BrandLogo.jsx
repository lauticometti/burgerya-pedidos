import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import { navidadLevel } from "../navidad/navidadConfig";
import NavidadStars from "../navidad/NavidadStars";
import styles from "./BrandLogo.module.css";

// Barra superior: logo a la izquierda y botón de tema a la derecha. Al carrito
// se llega por la barra inferior "ver pedido" (components/cart/BottomCartBar).
export default function BrandLogo() {
  const level = navidadLevel();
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
          {level >= 2 ? (
            <svg className={styles.hat} viewBox="0 0 40 30" aria-hidden="true">
              <path d="M4 26C6 12 16 3 30 5c-4 3-5 8-4 14z" fill="var(--xmas-red)" />
              <rect x="1" y="21" width="30" height="8" rx="4" fill="#fff" stroke="var(--hair-strong)" />
              <circle cx="31" cy="6" r="4.2" fill="#fff" stroke="var(--hair-strong)" />
            </svg>
          ) : null}
          burger ya<span className={level >= 1 ? styles.xmasDot : undefined}>.</span>
        </div>
      </Link>
      {level >= 7 ? <NavidadStars /> : null}
      <ThemeToggle />
    </div>
  );
}
