import { lazy, Suspense } from "react";

// Páginas que no hacen falta para ver el menú (carrito, envíos, /trabajo) se
// bajan aparte, así el menú carga antes en el celu.
//
// - preload(): las baja en segundo plano apenas el menú terminó de cargar, para
//   que al tocar "ver pedido" el carrito ya esté listo.
// - Si la descarga falla porque se publicó una versión nueva mientras el
//   cliente tenía la web abierta (el archivo viejo ya no existe), recarga la
//   página una sola vez en vez de mostrar el error.
const RELOAD_KEY = "burgerya:lazy-reload";

function withReloadOnce(load) {
  return () =>
    load().then(
      (mod) => {
        try {
          window.sessionStorage.removeItem(RELOAD_KEY);
        } catch {
          /* sin sessionStorage: nada que limpiar */
        }
        return mod;
      },
      (err) => {
        let alreadyReloaded = false;
        try {
          alreadyReloaded = window.sessionStorage.getItem(RELOAD_KEY) === "1";
          if (!alreadyReloaded) window.sessionStorage.setItem(RELOAD_KEY, "1");
        } catch {
          alreadyReloaded = true;
        }
        if (!alreadyReloaded) {
          window.location.reload();
          return new Promise(() => {});
        }
        throw err;
      },
    );
}

export function lazyPage(load) {
  const safeLoad = withReloadOnce(load);
  let pending = null;
  const preload = () => {
    if (!pending) {
      pending = safeLoad().catch((err) => {
        pending = null;
        throw err;
      });
    }
    return pending;
  };
  const Lazy = lazy(preload);
  function LazyPage(props) {
    return (
      <Suspense fallback={null}>
        <Lazy {...props} />
      </Suspense>
    );
  }
  LazyPage.preload = preload;
  return LazyPage;
}

// Baja en segundo plano las páginas, cuando el navegador está libre.
export function preloadWhenIdle(pages) {
  if (typeof window === "undefined") return;
  const run = () => {
    for (const page of pages) page.preload().catch(() => {});
  };
  const idle = () => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(run, { timeout: 4000 });
    else window.setTimeout(run, 1500);
  };
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
}
