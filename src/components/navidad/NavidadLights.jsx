import { navidadFeatures } from "./navidadConfig";
import styles from "./NavidadLights.module.css";

// Guirnalda de lamparitas sobre un cable que cae en ondas.
// - hanging: cuelga debajo de la barra fija del menú, así acompaña todo el scroll.
// - sin hanging: tira arriba de todo (carrito, papas, envíos).
const SWAGS = 8; // ondas del cable
const PER_SWAG = 3; // lamparitas por onda
const COLORS = ["red", "warm", "green", "white"];

const BULBS = Array.from({ length: SWAGS * PER_SWAG }, (_, i) => {
  const swag = Math.floor(i / PER_SWAG);
  const frac = ((i % PER_SWAG) + 1) / (PER_SWAG + 1); // 0.25, 0.5, 0.75
  const left = ((swag + frac) / SWAGS) * 100;
  const sag = Math.sin(Math.PI * frac); // 0 en los ganchos, 1 en el medio
  return {
    left,
    top: 2 + sag * 10,
    tilt: (frac - 0.5) * -40,
    color: COLORS[i % COLORS.length],
    delay: `${((i * 0.37) % 2.4).toFixed(2)}s`,
  };
});

const WIRE = Array.from({ length: SWAGS }, (_, s) => {
  const x0 = (s * 400) / SWAGS;
  const x1 = ((s + 1) * 400) / SWAGS;
  return `M${x0} 2 Q${(x0 + x1) / 2} 22 ${x1} 2`;
}).join(" ");

function Strand({ className }) {
  return (
    <div className={className} aria-hidden="true">
      <svg className={styles.wire} viewBox="0 0 400 24" preserveAspectRatio="none">
        <path d={WIRE} fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
      {BULBS.map((b, i) => (
        <span
          key={i}
          className={`${styles.bulb} ${styles[b.color]}`}
          style={{
            left: `${b.left}%`,
            top: `${b.top}px`,
            transform: `rotate(${b.tilt}deg)`,
            animationDelay: b.delay,
          }}
        />
      ))}
    </div>
  );
}

// Desde el 24/12 cuelga una segunda tira más abajo, corrida media onda.
export default function NavidadLights({ hanging = false }) {
  const f = navidadFeatures();
  if (!f.has("lights")) return null;
  const place = hanging ? styles.hanging : styles.strip;
  return (
    <>
      <Strand className={`${styles.garland} ${place}`} />
      {hanging && f.has("final") ? <Strand className={`${styles.garland} ${place} ${styles.second}`} /> : null}
    </>
  );
}
