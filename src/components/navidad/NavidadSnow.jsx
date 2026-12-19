import styles from "./NavidadSnow.module.css";

// Nieve liviana: pocos copos, solo transform/opacity, detrás de la barra
// fija y de "ver pedido" (no tapa nada y no se puede tocar).
const FLAKES = Array.from({ length: 22 }, (_, i) => {
  const r = (n) => ((i * 9301 + n * 49297) % 233280) / 233280; // pseudoazar fijo
  return {
    left: `${Math.round(r(1) * 100)}%`,
    size: 4 + Math.round(r(2) * 6),
    duration: `${(9 + r(3) * 9).toFixed(1)}s`,
    delay: `${(-r(4) * 18).toFixed(1)}s`,
    drift: `${Math.round((r(5) - 0.5) * 60)}px`,
    star: i % 4 === 0,
  };
});

export default function NavidadSnow() {
  return (
    <div className={styles.snow} aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className={f.star ? `${styles.flake} ${styles.star}` : styles.flake}
          style={{
            left: f.left,
            width: f.size,
            height: f.size,
            fontSize: f.size * 2,
            animationDuration: f.duration,
            animationDelay: f.delay,
            "--drift": f.drift,
          }}>
          {f.star ? "❄" : null}
        </span>
      ))}
    </div>
  );
}
