import { getArgentinaTimeParts } from "./storeClosedMode";

// TEMP ARGENTINA MATCH DAY: flag única de campaña. Poner en true para reactivar el próximo partido.
export const MATCH_DAY_CAMPAIGN = false;

// Acento visual celeste en el banner de estado (identidad Argentina), sin
// texto ni mención a ningún partido. Independiente de MATCH_DAY_CAMPAIGN:
// se puede dejar prendido aunque no haya campaña de partido activa.
export const ARGENTINA_ACCENT_THEME = false;

// Override manual: si querés forzar otra burger un día puntual, poné el id
// acá (ej: "bacon") y la fecha en DAILY_FEATURE_OVERRIDE_DATE. Se aplica
// SOLO ese día: a partir de las 00hs del día siguiente se ignora solo y
// vuelve el mapping automático de siempre. null = sin override.
// ACTIVO 2026-12-08 (martes): hoy la recomendada es Cheese en vez de
// Smoklahoma (mapping normal de los martes). Precios promo: reutiliza
// PRICES_CHEESE vía findPricesForBurgerId (ya está en el mapping de los
// lunes). El mapping normal del martes (Smoklahoma) vuelve solo mañana.
// ACTIVO 2026-12-22 (martes): sin recomendada; arriba va la promo de 3 dobles (Combo3Banner).
export const DAILY_FEATURE_OVERRIDE_ID = "off";
// ACTIVO 2026-12-29 (martes): sin recomendada; arriba va la promo de 3 Cheese dobles.
export const DAILY_FEATURE_OVERRIDE_DATE = "2026-12-29";

// Texto del eyebrow cuando usás override manual. null = muestra "RECOMENDADA DEL <DÍA>" normal.
// Mismo motivo que el cartel de la tele: avisa por qué cambió antes de mostrar la nueva burger.
export const DAILY_FEATURE_OVERRIDE_LABEL = null;

// Día del Amigo: fecha puntual con label especial en vez de DAILY_FEATURE_OVERRIDE_LABEL.
const FRIENDS_DAY_DATE_KEY = "2026-07-20";
const FRIENDS_DAY_OVERRIDE_LABEL = "PARA COMPARTIR CON AMIGOS";

// Fallback de stock: cuando se agota la burger del día, poné el id acá (ej: "cheese").
// null = sin fallback, se muestra la burger del día normal.
export const STOCK_FALLBACK_ID = null;

// Burgers adicionales que salen al precio promo del día (con tachado).
// { burgerId: precioOverride } — null = sin promos extras.
export const DAILY_FEATURE_EXTRA_PROMOS = null;

// Sets de precios promo del día.
const PRICES_PREMIUM = { simple: 12000, doble: 15000, triple: 19500 }; // normal: 12500/16500/20500
const PRICES_DELUXE  = { simple: 12500, doble: 15500, triple: 20000 }; // normal: 13000/17000/21000
const PRICES_CHEESE  = { simple: 11000, doble: 14000, triple: 19000 }; // normal: 11500/15500/19500

// día (0=Dom..6=Sáb) → burger destacada + precios promo del día.
const DAILY_FEATURE_BY_WEEKDAY = {
  0: { burgerId: "lautiboom",  prices: PRICES_PREMIUM }, // Domingo
  1: { burgerId: "cheese",     prices: PRICES_CHEESE  }, // Lunes
  2: { burgerId: "smoklahoma", prices: PRICES_DELUXE  }, // Martes
  3: { burgerId: "american",   prices: PRICES_PREMIUM }, // Miércoles
  4: { burgerId: "smoklahoma", prices: PRICES_DELUXE  }, // Jueves
  5: { burgerId: "bbqueen",    prices: PRICES_DELUXE  }, // Viernes
  6: { burgerId: "bacon",      prices: PRICES_PREMIUM }, // Sábado
};

const WEEKDAY_LABELS = [
  "DOMINGO",
  "LUNES",
  "MARTES",
  "MIÉRCOLES",
  "JUEVES",
  "VIERNES",
  "SÁBADO",
];

// Si se usa override hacia una burger que aparece en otro día del mapping,
// reutilizamos ese set de precios. Si la burger override no está en el mapping,
// se destaca sin descuento (prices = null).
function findPricesForBurgerId(burgerId) {
  for (const entry of Object.values(DAILY_FEATURE_BY_WEEKDAY)) {
    if (entry.burgerId === burgerId) return entry.prices;
  }
  return null;
}

export function getDailyFeature(date = null) {
  const { day, dateKey } = getArgentinaTimeParts(date);
  const entry = DAILY_FEATURE_BY_WEEKDAY[day];
  if (!entry) return null;

  const overrideActive =
    DAILY_FEATURE_OVERRIDE_ID && dateKey === DAILY_FEATURE_OVERRIDE_DATE;

  if (overrideActive && DAILY_FEATURE_OVERRIDE_ID === "off") return null;

  if (overrideActive) {
    const eyebrow = dateKey === FRIENDS_DAY_DATE_KEY
      ? FRIENDS_DAY_OVERRIDE_LABEL
      : (DAILY_FEATURE_OVERRIDE_LABEL || null);
    return {
      burgerId: DAILY_FEATURE_OVERRIDE_ID,
      prices: findPricesForBurgerId(DAILY_FEATURE_OVERRIDE_ID),
      weekdayLabel: WEEKDAY_LABELS[day],
      eyebrow,
    };
  }

  if (STOCK_FALLBACK_ID && STOCK_FALLBACK_ID !== entry.burgerId) {
    return {
      burgerId: STOCK_FALLBACK_ID,
      prices: findPricesForBurgerId(STOCK_FALLBACK_ID),
      weekdayLabel: WEEKDAY_LABELS[day],
    };
  }

  return {
    burgerId: entry.burgerId,
    prices: entry.prices,
    weekdayLabel: WEEKDAY_LABELS[day],
  };
}

export function getDailyFeaturePrices(burgerId, date = null) {
  const feature = getDailyFeature(date);
  if (!feature) return null;
  if (feature.burgerId === burgerId) return feature.prices;
  if (DAILY_FEATURE_EXTRA_PROMOS?.[burgerId]) return DAILY_FEATURE_EXTRA_PROMOS[burgerId];
  return null;
}
