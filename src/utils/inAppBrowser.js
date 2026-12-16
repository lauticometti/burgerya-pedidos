// Instagram y Facebook abren los links en su propio navegador: si el cliente
// sale de esa pantalla, pierde la página.

export const isInAppBrowser = (ua) => /Instagram|FBAN|FBAV/.test(ua || "");
export const isAndroid = (ua) => /Android/i.test(ua || "");

// Marca para no volver a intentar el salto si el celular nos devuelve acá.
export const NO_JUMP_PARAM = "abrir";

/** Link que en Android abre la misma página en Chrome. */
export function chromeIntentUrl(href) {
  const url = new URL(href);
  const back = new URL(href);
  back.searchParams.set(NO_JUMP_PARAM, "no");
  return `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(back.href)};end`;
}

/** iPhone: esquema no oficial de Safari. Solo al tocar; si Instagram no lo acepta, no pasa nada. */
export const safariUrl = (href) => href.replace(/^https:\/\//, "x-safari-https://");
