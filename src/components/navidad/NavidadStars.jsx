import styles from "./NavidadStars.module.css";

const STARS = [
  { left: "50%", top: "12%", size: 14, delay: "0s" },
  { left: "59%", top: "58%", size: 10, delay: "0.9s" },
  { left: "68%", top: "20%", size: 12, delay: "1.7s" },
];

// Estrellitas doradas que titilan entre el logo y el botón de tema.
export default function NavidadStars() {
  return (
    <span className={styles.stars} aria-hidden="true">
      {STARS.map((s) => (
        <svg
          key={s.left}
          className={styles.star}
          viewBox="0 0 24 24"
          style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }}>
          <path d="M12 1l2.9 7.2L22 9.3l-5.6 5 1.8 7.7L12 18l-6.2 4 1.8-7.7L2 9.3l7.1-1.1z" fill="var(--xmas-warm)" />
        </svg>
      ))}
    </span>
  );
}
