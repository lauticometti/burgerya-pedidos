import { isNavidadActive } from "./navidadConfig";
import styles from "./NavidadLights.module.css";

const BULBS = 22;

// Franja de lucecitas arriba de todo. Solo CSS (opacidad), sin nieve.
export default function NavidadLights() {
  if (!isNavidadActive()) return null;
  return (
    <div className={styles.strip} aria-hidden="true">
      {Array.from({ length: BULBS }, (_, i) => (
        <span key={i} className={styles.bulb} />
      ))}
    </div>
  );
}
