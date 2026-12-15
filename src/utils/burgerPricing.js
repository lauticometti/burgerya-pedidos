import {
  FRIDAY_TRIPLE_PROMO_BADGE_TEXT,
  FRIDAY_TRIPLE_PROMO_DATE_KEY,
  FRIDAY_TRIPLE_PROMO_OFFER_ID,
  DAILY_FEATURE_PROMO_OFFER_ID,
  FLASH_15_OFFER_ID,
  FLASH_15_DATE_KEY,
  FLASH_15_END_MINUTES,
  getStoreNow,
  getStoreStatus,
  getArgentinaTimeParts,
} from "./storeClosedMode";
import { getDailyFeaturePrices } from "./dailyFeaturePromo";
import {
  isDomingoCrazyDay,
  DOMINGO_CRAZY_BURGER_ID,
  DOMINGO_CRAZY_SIZE,
  DOMINGO_CRAZY_PRICE,
  DOMINGO_CRAZY_OFFER_ID,
  DOMINGO_CRAZY_SOLD_OUT,
} from "./domingoCrazy";
import {
  isTriplePromoActive,
  TRIPLE_PROMO_BURGER_ID,
  TRIPLE_PROMO_SIZE,
  TRIPLE_PROMO_PRICE,
  TRIPLE_PROMO_OFFER_ID,
} from "./triplePromo";

// Configurable manual offers remain empty unless explicitly activated.
export const BURGER_PRICE_OFFERS = [];

// FLASH 30% OFF — simples y dobles de CUALQUIER burger (no solo la
// recomendada del día). Triple: no participa, mantiene el precio reco de
// siempre. Si una burger es además la recomendada del día, getActiveOffer ya
// elige el precio más bajo entre esta oferta y la del día, así que nunca se
// pisan ni se acumulan. Ventana (fecha/hora) definida en storeClosedMode.js,
// única fuente de verdad también para el banner con cuenta regresiva.
function getFlash15Offer(burger, size, date = getStoreNow()) {
  if (size !== "simple" && size !== "doble") return null;
  const parts = getArgentinaTimeParts(date);
  if (parts.dateKey !== FLASH_15_DATE_KEY || parts.minutes >= FLASH_15_END_MINUTES) {
    return null;
  }
  const basePrice = burger?.prices?.[size];
  if (typeof basePrice !== "number") return null;
  return {
    id: FLASH_15_OFFER_ID,
    finalPrice: Math.round(basePrice * 0.7),
    label: "30% OFF",
    badgeText: "30% OFF HOY",
  };
}

function getAutomaticOffer(burger, size, date = getStoreNow()) {
  const status = getStoreStatus(date);
  const doublePrice = burger?.prices?.doble;
  const triplePrice = burger?.prices?.triple;

  if (!status.isTriplePromoPricingActive) return null;
  if (size !== "triple") return null;
  if (typeof doublePrice !== "number" || typeof triplePrice !== "number") {
    return null;
  }
  if (doublePrice >= triplePrice) return null;

  return {
    id: FRIDAY_TRIPLE_PROMO_OFFER_ID,
    finalPrice: doublePrice,
    label:
      status.dateKey === FRIDAY_TRIPLE_PROMO_DATE_KEY
        ? "Hoy conviene este"
        : "Promo viernes",
    badgeText: FRIDAY_TRIPLE_PROMO_BADGE_TEXT,
  };
}

function getDailyFeatureOffer(burger, size, date = getStoreNow()) {
  const status = getStoreStatus(date);
  if (!status.isDailyFeaturePromoActive) return null;
  if (burger?.id !== status.dailyFeatureBurgerId) return null;
  const prices = getDailyFeaturePrices(burger.id, date);
  const finalPrice = prices?.[size];
  if (typeof finalPrice !== "number") return null;
  const basePrice = burger?.prices?.[size];
  if (typeof basePrice !== "number" || finalPrice >= basePrice) return null;
  return {
    id: DAILY_FEATURE_PROMO_OFFER_ID,
    finalPrice,
    label: "Recomendada de hoy",
    badgeText: "OFERTA HOY",
  };
}

// Domingo Crazy (ver utils/domingoCrazy.js): solo la Cheese doble, solo por fecha.
// Agotada (DOMINGO_CRAZY_SOLD_OUT) ya no se vende a $11.500, salvo las líneas
// que ya estaban en el carrito (keepDomingoCrazy, ver CartProvider).
function getDomingoCrazyOffer(
  burger,
  size,
  date = getStoreNow(),
  { soldOut = DOMINGO_CRAZY_SOLD_OUT, keepDomingoCrazy = false } = {},
) {
  if (burger?.id !== DOMINGO_CRAZY_BURGER_ID || size !== DOMINGO_CRAZY_SIZE) return null;
  if (!isDomingoCrazyDay(getArgentinaTimeParts(date).dateKey)) return null;
  if (soldOut && !keepDomingoCrazy) return null;
  return {
    id: DOMINGO_CRAZY_OFFER_ID,
    finalPrice: DOMINGO_CRAZY_PRICE,
    label: "Domingo Crazy",
    badgeText: "DOMINGO CRAZY",
  };
}

// Cheese triple entretiempo (ver utils/triplePromo.js): solo la Cheese triple,
// solo domingo 06/12/2026 de 22 a 23 hs de Buenos Aires.
function getTriplePromoOffer(burger, size, date = getStoreNow()) {
  if (burger?.id !== TRIPLE_PROMO_BURGER_ID || size !== TRIPLE_PROMO_SIZE) return null;
  if (!isTriplePromoActive(getArgentinaTimeParts(date))) return null;
  return {
    id: TRIPLE_PROMO_OFFER_ID,
    finalPrice: TRIPLE_PROMO_PRICE,
    label: "Cheese triple",
    badgeText: "22 A 23 · SOLO HOY",
  };
}

export function isTriplePromoEligibleBurger(burger) {
  return (
    typeof burger?.prices?.doble === "number" &&
    typeof burger?.prices?.triple === "number"
  );
}

function matchesOffer(offer, burger, size) {
  if (Array.isArray(offer?.sizes) && !offer.sizes.includes(size)) return false;
  if (Array.isArray(offer?.tiers) && !offer.tiers.includes(burger?.tier)) {
    return false;
  }
  if (Array.isArray(offer?.burgerIds) && !offer.burgerIds.includes(burger?.id)) {
    return false;
  }
  return true;
}

function getActiveOffer(burger, size, date = getStoreNow(), options = {}) {
  let best = null;
  const basePrice = burger?.prices?.[size];
  const offers = [
    getAutomaticOffer(burger, size, date),
    getDailyFeatureOffer(burger, size, date),
    getFlash15Offer(burger, size, date),
    getDomingoCrazyOffer(burger, size, date, options),
    getTriplePromoOffer(burger, size, date),
    ...BURGER_PRICE_OFFERS,
  ].filter(Boolean);

  for (const offer of offers) {
    if (!matchesOffer(offer, burger, size)) continue;
    const finalFromOffer =
      typeof offer?.computeFinalPrice === "function"
        ? offer.computeFinalPrice(burger, size)
        : offer?.finalPrice;
    const discountAmount =
      typeof offer?.discountAmount === "function"
        ? offer.discountAmount(burger, size)
        : offer?.discountAmount;

    const candidateFinal =
      typeof finalFromOffer === "number" && finalFromOffer >= 0
        ? finalFromOffer
        : typeof discountAmount === "number"
          ? Math.max((basePrice || 0) - discountAmount, 0)
          : null;

    if (candidateFinal == null || basePrice == null) continue;
    if (candidateFinal >= basePrice) continue;

    const currentBestFinal = best?.finalPrice ?? Number.POSITIVE_INFINITY;
    if (candidateFinal < currentBestFinal) {
      best = { ...offer, finalPrice: candidateFinal };
    }
  }

  return best;
}

export function getBurgerPriceInfo(burger, size, date = getStoreNow(), options = {}) {
  const basePrice = burger?.prices?.[size];
  if (typeof basePrice !== "number") {
    return {
      basePrice: 0,
      finalPrice: 0,
      discountAmount: 0,
      hasDiscount: false,
      offerId: null,
      offerLabel: null,
      offerBadgeText: null,
    };
  }

  const activeOffer = getActiveOffer(burger, size, date, options);
  const finalPrice =
    typeof activeOffer?.finalPrice === "number"
      ? activeOffer.finalPrice
      : Math.max(basePrice - Math.max(activeOffer?.discountAmount || 0, 0), 0);
  const discountAmount = Math.max(basePrice - finalPrice, 0);
  const hasDiscount = discountAmount > 0;

  return {
    basePrice,
    finalPrice,
    discountAmount,
    hasDiscount,
    offerId: activeOffer?.id || null,
    offerLabel: activeOffer?.label || null,
    offerBadgeText: activeOffer?.badgeText || null,
  };
}

export function getBurgerPrice(burger, size, date = getStoreNow()) {
  return getBurgerPriceInfo(burger, size, date).finalPrice;
}
