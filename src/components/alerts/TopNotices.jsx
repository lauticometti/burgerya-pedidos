import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { readCurrentOrder } from "../../utils/currentOrder";
import { trackingUrl } from "../../utils/osCheckout";
import { chromeIntentUrl, isAndroid, isInAppBrowser, NO_JUMP_PARAM, safariUrl } from "../../utils/inAppBrowser";
import styles from "./TopNotices.module.css";
import InstallBanner from "./InstallBanner";

const JUMP_KEY = "burgerya:salto-navegador";

// Avisos arriba de la web: salir del navegador de Instagram y volver al pedido en curso.
export default function TopNotices() {
  const { pathname } = useLocation(); // vuelve a leer el pedido guardado al cambiar de página
  const ua = navigator.userAgent;
  const inApp = isInAppBrowser(ua);
  const android = isAndroid(ua);
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);
  const order = readCurrentOrder();

  // Android: se intenta abrir Chrome una sola vez al entrar.
  useEffect(() => {
    if (!inApp || !android) return;
    if (new URL(window.location.href).searchParams.get(NO_JUMP_PARAM) === "no") return;
    try {
      if (window.sessionStorage.getItem(JUMP_KEY)) return;
      window.sessionStorage.setItem(JUMP_KEY, "1");
    } catch {
      return; // sin storage no se puede saber si ya se intentó
    }
    window.location.href = chromeIntentUrl(window.location.href);
  }, [inApp, android]);

  const copy = async () => {
    const link = window.location.origin + "/";
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      window.prompt("Copiá el link:", link);
    }
  };

  return (
    <>
      {inApp && !dismissed && (
        <section className={styles.notice} role="alert">
          <b>Estás dentro de Instagram</b>
          <p>
            Si salís de acá podés perder tu pedido. Abrilo en {android ? "Chrome" : "Safari"}
            {android ? "" : ": tocá ··· arriba a la derecha y elegí “Abrir en navegador externo”"}.
          </p>
          <div className={styles.actions}>
            <a className={styles.primary} href={android ? chromeIntentUrl(window.location.href) : safariUrl(window.location.href)}>
              Abrir en {android ? "Chrome" : "Safari"}
            </a>
            <button type="button" onClick={copy}>
              {copied ? "Link copiado" : "Copiar link"}
            </button>
            <button type="button" onClick={() => setDismissed(true)}>
              Seguir acá
            </button>
          </div>
        </section>
      )}
      {order && (
        <a className={styles.order} href={trackingUrl(order.token)}>
          <span>Tu pedido #{order.number}</span>
          <b>Ver seguimiento →</b>
        </a>
      )}
      {!inApp && pathname === "/" && <InstallBanner />}
    </>
  );
}
