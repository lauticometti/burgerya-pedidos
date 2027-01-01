import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { readCurrentOrder } from "../../utils/currentOrder";
import { trackingUrl } from "../../utils/osCheckout";
import { chromeIntentUrl, isAndroid, isInAppBrowser, NO_JUMP_PARAM, safariUrl } from "../../utils/inAppBrowser";
import styles from "./TopNotices.module.css";
import InstallBanner from "./InstallBanner";

const JUMP_KEY = "burgerya:salto-navegador";
const HIDE_KEY = "burgerya:aviso-instagram-oculto";
// Si a este tiempo la página sigue a la vista, el salto no funcionó.
const JUMP_CHECK_MS = 1500;

const readHidden = () => {
  try {
    return window.sessionStorage.getItem(HIDE_KEY) === "1";
  } catch {
    return false;
  }
};

// Avisos arriba de la web: salir del navegador de Instagram y volver al pedido en curso.
export default function TopNotices() {
  const { pathname } = useLocation(); // vuelve a leer el pedido guardado al cambiar de página
  const ua = navigator.userAgent;
  const inApp = isInAppBrowser(ua);
  const android = isAndroid(ua);
  const browser = android ? "Chrome" : "Safari";
  const [hidden, setHidden] = useState(readHidden);
  const [showHelp, setShowHelp] = useState(false);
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

  const hide = () => {
    setHidden(true);
    try {
      window.sessionStorage.setItem(HIDE_KEY, "1");
    } catch {
      // sin storage se oculta solo hasta recargar
    }
  };

  // Intenta abrir el navegador; si Instagram lo frena, muestra cómo hacerlo a mano.
  const openBrowser = () => {
    const href = window.location.href;
    window.location.href = android ? chromeIntentUrl(href) : safariUrl(href);
    window.setTimeout(() => {
      if (document.visibilityState === "visible") setShowHelp(true);
    }, JUMP_CHECK_MS);
  };

  const copy = async () => {
    const link = window.location.href;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      window.prompt("Copiá el link:", link);
    }
  };

  return (
    <>
      {inApp && !hidden && (
        <section className={styles.strip} aria-label="Estás dentro de Instagram">
          <div className={styles.row}>
            <span className={styles.text}>Estás en Instagram</span>
            <button type="button" className={styles.open} onClick={openBrowser}>
              Abrir en {browser}
            </button>
            <button type="button" className={styles.close} onClick={hide} aria-label="Cerrar aviso">
              ×
            </button>
          </div>
          {showHelp && (
            <div className={styles.help}>
              <span>
                {android
                  ? "Tocá ⋮ arriba a la derecha y elegí “Abrir en Chrome”."
                  : "Tocá ··· arriba a la derecha y elegí “Abrir en navegador externo”."}
              </span>
              <button type="button" onClick={copy}>
                {copied ? "Copiado" : "Copiar link"}
              </button>
            </div>
          )}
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
