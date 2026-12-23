import { useEffect, useState } from "react";
import { navidadBanner, navidadNowMs } from "./navidadConfig";
import styles from "./NavidadBanner.module.css";

// Cartel grande arriba del menú en los días de fiesta (24, 25 a la mañana,
// 31 y 1/1 a la mañana; ver navidadBanner en navidadConfig.js). El 24 y el 31
// cuenta hasta las 00; a esa hora cambia solo al saludo del día siguiente.
const pad = (n) => String(n).padStart(2, "0");

export function splitCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60].map(pad);
}

export function BannerView({ banner, now }) {
  const parts = banner.countdownTo ? splitCountdown(banner.countdownTo - now) : null;
  return (
    <section className={`${styles.banner} ${banner.kind === "ny" ? styles.ny : styles.xmas}`} aria-live="off">
      {banner.eyebrow ? <p className={styles.eyebrow}>{banner.eyebrow}</p> : null}
      <p className={styles.title}>
        {banner.title}
        <span className={styles.dot}>.</span>
      </p>
      {banner.body ? <p className={styles.body}>{banner.body}</p> : null}
      {parts ? (
        <div className={styles.countdown} aria-label={`faltan ${parts[0]} horas, ${parts[1]} minutos y ${parts[2]} segundos ${banner.countdownLabel}`}>
          <div className={styles.clock} aria-hidden="true">
            {parts.map((value, i) => (
              <span key={i} className={styles.cell}>
                <span className={styles.num}>{value}</span>
                <span className={styles.unit}>{["horas", "min", "seg"][i]}</span>
              </span>
            ))}
          </div>
          <p className={styles.label}>{banner.countdownLabel}</p>
        </div>
      ) : null}
      {banner.note ? <p className={styles.note}>{banner.note}</p> : null}
    </section>
  );
}

export default function NavidadBanner() {
  const [now, setNow] = useState(() => navidadNowMs());
  const banner = navidadBanner();
  const ticking = Boolean(banner?.countdownTo);
  useEffect(() => {
    // Con reloj: cada segundo. Sin reloj: cada minuto, para que el cartel de
    // la mañana se vaya solo a las 19:30.
    const id = setInterval(() => setNow(navidadNowMs()), ticking ? 1000 : 60000);
    return () => clearInterval(id);
  }, [ticking]);
  if (!banner) return null;
  return <BannerView banner={banner} now={now} />;
}
