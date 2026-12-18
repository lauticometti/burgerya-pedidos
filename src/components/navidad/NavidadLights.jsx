import { navidadLevel } from "./navidadConfig";
import styles from "./NavidadLights.module.css";

const BULBS = 22;
const BALLS = [12, 36, 61, 86]; // % desde la izquierda

// Franja de lucecitas arriba de todo. Solo CSS (opacidad), sin nieve.
// Desde el nivel 3 cuelgan además unas bolas de la guirnalda.
export default function NavidadLights() {
  const level = navidadLevel();
  if (level < 1) return null;
  const withBalls = level >= 3;
  return (
    <div className={`${styles.strip}${withBalls ? ` ${styles.tall}` : ""}`} aria-hidden="true">
      {Array.from({ length: BULBS }, (_, i) => (
        <span key={i} className={styles.bulb} />
      ))}
      {withBalls
        ? BALLS.map((left, i) => (
            <span key={left} className={`${styles.ball} ${styles[`ball${i % 3}`]}`} style={{ left: `${left}%` }} />
          ))
        : null}
    </div>
  );
}
