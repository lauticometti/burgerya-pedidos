export function resolvePublicPath(pathname = "") {
  if (!pathname) return pathname;
  if (pathname.startsWith("http")) return pathname;
  if (pathname.startsWith("data:")) return pathname;
  if (!pathname.startsWith("/")) return pathname;
  const base = import.meta.env.BASE_URL || "/";
  return `${base}${pathname.slice(1)}`;
}

// Fotos de burgers que tienen versión chica (600 px) en public/burgers/<id>-600.webp.
// Solo las de esta lista llevan srcSet: una foto nueva sin versión chica sigue
// andando igual (sin srcSet). Se generan con scripts/make-burger-thumbs.mjs.
const BURGER_THUMBS = new Set([
  "american",
  "bacon",
  "bbqueen",
  "cheese",
  "lautiboom",
  "smoklahoma",
]);

// srcSet para una foto de burger que se ve chica (miniaturas del menú y combos).
// El navegador baja la de 600 px si le alcanza y la de 900 px si no.
// Devuelve undefined si la foto no tiene versión chica.
export function burgerThumbSrcSet(pathname = "") {
  const match = /^\/burgers\/([a-z0-9-]+)\.webp$/.exec(pathname || "");
  if (!match || !BURGER_THUMBS.has(match[1])) return undefined;
  const small = resolvePublicPath(`/burgers/${match[1]}-600.webp`);
  const full = resolvePublicPath(pathname);
  return `${small} 600w, ${full} 900w`;
}


// Para miniaturas cuyo tamaño en pantalla depende del tamaño de la foto (combos):
// siempre baja la de 600 px pero el navegador la mide como si fuera la de 900 px
// (sizes="900px"), así se ve exactamente igual que antes.
// Devuelve {} si la foto no tiene versión chica.
export function burgerFixedThumbProps(pathname = "") {
  const match = /^\/burgers\/([a-z0-9-]+)\.webp$/.exec(pathname || "");
  if (!match || !BURGER_THUMBS.has(match[1])) return {};
  return {
    srcSet: `${resolvePublicPath(`/burgers/${match[1]}-600.webp`)} 600w`,
    sizes: "900px",
  };
}
