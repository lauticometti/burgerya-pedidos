import { navidadFeatures, navidadGreeting, navidadHoliday, ribbonText } from "./navidadConfig";
import styles from "./NavidadRibbon.module.css";

// Cinta roja que corre arriba del menú (desde el 23/12). No es fija: se va
// al scrollear, así no le quita lugar a la barra de arriba.
export default function NavidadRibbon() {
  const f = navidadFeatures();
  if (!f.has("extra")) return null;
  const text = ribbonText({ greeting: navidadGreeting(), holiday: navidadHoliday() });
  return (
    <div className={styles.ribbon}>
      <p className={styles.sr}>{text}</p>
      <div className={styles.track} aria-hidden="true">
        <span>{text.repeat(3)}</span>
        <span>{text.repeat(3)}</span>
      </div>
    </div>
  );
}
