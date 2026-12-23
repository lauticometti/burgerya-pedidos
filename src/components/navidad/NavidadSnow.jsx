import styles from "./NavidadSnow.module.css";

// Nieve (24 y 25) o papel picado dorado (desde el 31): pocos copos, solo transform/opacity, detrás de la barra
// fija y de "ver pedido" (no tapa nada y no se puede tocar). En celus viejos
// o con "reducir movimiento" los copos quedan quietos, repartidos por la pantalla.
const FLAKES = Array.from({ length: 30 }, (_, i) => {
  const r = (n) => ((i * 9301 + n * 49297) % 233280) / 233280; // pseudoazar fijo
  return {
    left: `${Math.round(r(1) * 100)}%`,
    size: 4 + Math.round(r(2) * 7),
    duration: `${(9 + r(3) * 9).toFixed(1)}s`,
    delay: `${(-r(4) * 18).toFixed(1)}s`,
    drift: `${Math.round((r(5) - 0.5) * 60)}px`,
    y: `${Math.round(r(6) * 96)}%`, // dónde queda quieto si no hay animación
    star: i % 4 === 0,
  };
});

export default function NavidadSnow({ confetti = false }) {
  return (
    <div className={`${styles.snow}${confetti ? ` ${styles.confetti}` : ""}`} aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className={f.star && !confetti ? `${styles.flake} ${styles.star}` : styles.flake}
          style={{
            left: f.left,
            width: f.size,
            height: f.size,
            fontSize: f.size * 2,
            animationDuration: f.duration,
            animationDelay: f.delay,
            "--drift": f.drift,
            "--y": f.y,
          }}>
          {f.star && !confetti ? "❄" : null}
        </span>
      ))}
    </div>
  );
}
