import styles from "./NavidadSideLights.module.css";

// Tiras de luces verticales en los dos bordes de la pantalla (desde el 23/12).
// Solo fondos CSS: no agrega elementos por lamparita.
export default function NavidadSideLights() {
  return (
    <>
      <div className={`${styles.side} ${styles.left}`} aria-hidden="true" />
      <div className={`${styles.side} ${styles.right}`} aria-hidden="true" />
    </>
  );
}
