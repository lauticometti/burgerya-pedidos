import styles from "./NavidadTree.module.css";

// Arbolito para el cierre de la web: tres pisos, guirnaldas, luces que
// titilan, estrella que brilla, regalos al pie y un poco de nieve.
export default function NavidadTree({ className = "" }) {
  return (
    <svg className={`${styles.tree} ${className}`} viewBox="0 0 200 250" aria-hidden="true">
      <ellipse className={styles.ground} cx="100" cy="236" rx="92" ry="11" />
      <rect className={styles.trunk} x="90" y="204" width="20" height="26" rx="2" />
      <path className={styles.leaves} d="M100 26 L62 96 H80 L44 150 H64 L28 212 H172 L136 150 H156 L120 96 H138 Z" />
      <path className={styles.leavesShade} d="M100 26 L138 96 H120 L156 150 H136 L172 212 H100 Z" />
      <path className={styles.tinsel} d="M74 92 Q97.0 86.0 120 64" />
      <path className={styles.tinsel} d="M60 146 Q92.0 133.0 124 104" />
      <path className={styles.tinsel} d="M50 182 Q92.0 175.0 134 152" />
      <path className={styles.tinsel} d="M36 208 Q94.0 200.0 152 176" />
      <circle className={`${styles.light} ${styles.red}`} cx="77.8" cy="90.7" r="3.6" style={{ animationDelay: "0.0s" }} />
      <circle className={`${styles.light} ${styles.warm}`} cx="85.5" cy="87.8" r="3.6" style={{ animationDelay: "0.41s" }} />
      <circle className={`${styles.light} ${styles.green}`} cx="93.2" cy="84.2" r="3.6" style={{ animationDelay: "0.82s" }} />
      <circle className={`${styles.light} ${styles.white}`} cx="100.8" cy="79.5" r="3.6" style={{ animationDelay: "1.23s" }} />
      <circle className={`${styles.light} ${styles.red}`} cx="108.5" cy="73.8" r="3.6" style={{ animationDelay: "1.64s" }} />
      <circle className={`${styles.light} ${styles.warm}`} cx="116.2" cy="67.4" r="3.6" style={{ animationDelay: "2.05s" }} />
      <circle className={`${styles.light} ${styles.green}`} cx="65.3" cy="143.5" r="3.6" style={{ animationDelay: "0.06s" }} />
      <circle className={`${styles.light} ${styles.white}`} cx="76.0" cy="138.3" r="3.6" style={{ animationDelay: "0.47s" }} />
      <circle className={`${styles.light} ${styles.red}`} cx="86.7" cy="132.4" r="3.6" style={{ animationDelay: "0.88s" }} />
      <circle className={`${styles.light} ${styles.warm}`} cx="97.3" cy="125.4" r="3.6" style={{ animationDelay: "1.29s" }} />
      <circle className={`${styles.light} ${styles.green}`} cx="108.0" cy="117.3" r="3.6" style={{ animationDelay: "1.7s" }} />
      <circle className={`${styles.light} ${styles.white}`} cx="118.7" cy="108.5" r="3.6" style={{ animationDelay: "2.11s" }} />
      <circle className={`${styles.light} ${styles.red}`} cx="57.0" cy="180.5" r="3.6" style={{ animationDelay: "0.12s" }} />
      <circle className={`${styles.light} ${styles.warm}`} cx="71.0" cy="177.3" r="3.6" style={{ animationDelay: "0.53s" }} />
      <circle className={`${styles.light} ${styles.green}`} cx="85.0" cy="173.4" r="3.6" style={{ animationDelay: "0.94s" }} />
      <circle className={`${styles.light} ${styles.white}`} cx="99.0" cy="168.4" r="3.6" style={{ animationDelay: "1.35s" }} />
      <circle className={`${styles.light} ${styles.red}`} cx="113.0" cy="162.3" r="3.6" style={{ animationDelay: "1.76s" }} />
      <circle className={`${styles.light} ${styles.warm}`} cx="127.0" cy="155.5" r="3.6" style={{ animationDelay: "2.17s" }} />
      <circle className={`${styles.light} ${styles.green}`} cx="45.7" cy="206.4" r="3.6" style={{ animationDelay: "0.18s" }} />
      <circle className={`${styles.light} ${styles.white}`} cx="65.0" cy="202.8" r="3.6" style={{ animationDelay: "0.59s" }} />
      <circle className={`${styles.light} ${styles.red}`} cx="84.3" cy="198.5" r="3.6" style={{ animationDelay: "1.0s" }} />
      <circle className={`${styles.light} ${styles.warm}`} cx="103.7" cy="193.2" r="3.6" style={{ animationDelay: "1.41s" }} />
      <circle className={`${styles.light} ${styles.green}`} cx="123.0" cy="186.8" r="3.6" style={{ animationDelay: "1.82s" }} />
      <circle className={`${styles.light} ${styles.white}`} cx="142.3" cy="179.7" r="3.6" style={{ animationDelay: "2.23s" }} />
      <g className={styles.star}>
        <path d="M100 4l5.6 13.2 14.3 1.3-10.8 9.4 3.2 14-12.3-7.4-12.3 7.4 3.2-14-10.8-9.4 14.3-1.3z" />
      </g>
      <g className={styles.gift}>
        <rect x="18" y="206" width="38" height="28" rx="2" className={styles.giftRed} />
        <rect x="14" y="198" width="46" height="10" rx="2" className={styles.giftRed} />
        <rect x="33" y="198" width="8" height="36" className={styles.ribbon} />
        <path d="M37 198c-10-14-22-6-12 0M37 198c10-14 22-6 12 0" className={styles.bow} />
      </g>
      <g className={styles.gift}>
        <rect x="148" y="214" width="34" height="20" rx="2" className={styles.giftGreen} />
        <rect x="145" y="208" width="40" height="8" rx="2" className={styles.giftGreen} />
        <rect x="161" y="208" width="8" height="26" className={styles.ribbon} />
        <path d="M165 208c-8-11-18-5-9 0M165 208c8-11 18-5 9 0" className={styles.bow} />
      </g>
      <g className={styles.gift}>
        <rect x="118" y="220" width="26" height="14" rx="2" className={styles.giftWarm} />
        <rect x="128" y="220" width="6" height="14" className={styles.ribbonRed} />
      </g>
    </svg>
  );
}
