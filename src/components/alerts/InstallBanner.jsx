import { useState } from "react";
import { isAndroid } from "../../utils/inAppBrowser";
import { safeStorage } from "../../utils/safeStorage";
import styles from "./InstallBanner.module.css";

// "Agregá Burger Ya a tu inicio". Misma clave que el seguimiento (/su-envio, mismo dominio): se cierra una sola vez.
const INSTALL_CLOSED_KEY = "burgerya:inicio-cerrado";
const storage = safeStorage();

function installPlatform(ua) {
  if (/iphone|ipad|ipod/i.test(ua)) return "ios";
  return isAndroid(ua) ? "android" : null;
}

export default function InstallBanner() {
  const os = installPlatform(navigator.userAgent);
  const [closed, setClosed] = useState(
    () => storage.getItem(INSTALL_CLOSED_KEY) === "1" || window.matchMedia?.("(display-mode: standalone)").matches,
  );
  if (!os || closed) return null;

  return (
    <section className={styles.install}>
      <b>Agregá Burger Ya a tu inicio</b>
      <p>
        {os === "ios"
          ? "En Safari: tocá Compartir → Agregar a inicio."
          : "En Chrome: tocá el menú ⋮ → Instalar o Agregar a pantalla principal."}
      </p>
      <button
        type="button"
        aria-label="Cerrar"
        onClick={() => {
          setClosed(true);
          storage.setItem(INSTALL_CLOSED_KEY, "1");
        }}>
        ✕
      </button>
    </section>
  );
}
