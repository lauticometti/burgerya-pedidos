import React from "react";
import { getBurgerPriceInfo } from "../../utils/burgerPricing";
import { formatMoney } from "../../utils/formatMoney";
import { resolvePublicPath } from "../../utils/assetPath";
import BurgerNotice from "../../components/burgers/BurgerNotice";
import ProductName from "../../components/ui/ProductName";
import { getEffectiveNotice } from "../../utils/availability";
import { MATCH_DAY_CAMPAIGN } from "../../utils/dailyFeaturePromo";
import { getArgentinaTimeParts } from "../../utils/storeClosedMode";
import {
  CUADRUPLE_SIZE,
  isBurgerSizeUnavailable,
  getBurgerSizeUnavailableReason,
} from "../../utils/burgerSizes";
import styles from "./BurgerDelDia.module.css";

const SIZES = [
  { size: "simple", label: "Simple" },
  { size: "doble",  label: "Doble"  },
  { size: "triple", label: "Triple" },
];

// Tamaño protagonista de la recomendada: doble si existe, si no el primero con precio.
function pickHeroSize(burger) {
  const hasPrice = (size) => {
    const info = getBurgerPriceInfo(burger, size);
    return Boolean(info && info.basePrice);
  };
  if (hasPrice("doble")) return "doble";
  return SIZES.find(({ size }) => hasPrice(size))?.size ?? null;
}

export default function BurgerDelDia({ burger, weekdayLabel, eyebrow, onOpen, onAddToCart, unavailable = false, unavailableReason = "" }) {
  if (!burger) return null;

  const heroSize = pickHeroSize(burger);
  const heroInfo = heroSize ? getBurgerPriceInfo(burger, heroSize) : null;
  // Cuádruple: venta directa igual que en el listado de burgers.jsx (mismo
  // criterio: nunca lleva descuento de "recomendada del día" ni otras
  // promos, por eso no hace falta mostrar precio tachado acá); stock propio,
  // independiente del de la burger.
  const cuadrupleInfo = getBurgerPriceInfo(burger, CUADRUPLE_SIZE);
  const cuadrupleOff = unavailable || isBurgerSizeUnavailable(burger, CUADRUPLE_SIZE);
  const cuadrupleReason = cuadrupleOff
    ? (unavailable ? unavailableReason : getBurgerSizeUnavailableReason(burger, CUADRUPLE_SIZE))
    : "";
  const eyebrowText = eyebrow
    || (weekdayLabel ? `RECOMENDADA DEL ${weekdayLabel}` : "RECOMENDADA DE HOY");

  // Día del Amigo (2026-07-20): frase discreta bajo la descripción, sin
  // combos ni descuentos. Quitar esta condición para revertir.
  const isFriendsDay = getArgentinaTimeParts().dateKey === "2026-07-20";

  return (
    <div
      className={`${styles.wrapper} ${unavailable ? styles.wrapperUnavailable : ""}`}
      onClick={onOpen} role="button" tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onOpen(e); }}
    >

      {/* TEMP ARGENTINA MATCH DAY: decoración festiva en las esquinas del hero. Quitar este bloque (o MATCH_DAY_CAMPAIGN=false) para revertir. */}
      {MATCH_DAY_CAMPAIGN ? (
        <div className={styles.matchDayDecor} aria-hidden="true">
          <svg className={styles.decorPennants} viewBox="0 0 400 46" preserveAspectRatio="none" width="100%" height="40">
            <path className={styles.decorString} d="M0 4 Q 100 34, 200 4 T 400 4" fill="none" stroke="currentColor" strokeWidth="1.2" />
            {(() => {
              const n = 13;
              const flags = [];
              for (let i = 0; i < n; i++) {
                const t = i / (n - 1);
                const x = t * 400;
                const y = 4 + Math.sin(t * Math.PI) * 26 + Math.sin(t * Math.PI * 2) * 4;
                const isBlue = i % 2 === 0;
                flags.push(
                  <path
                    key={i}
                    d={`M${x - 8} ${y} L${x + 8} ${y} L${x} ${y + 15} Z`}
                    fill={isBlue ? "currentColor" : "#fff"}
                    fillOpacity={isBlue ? 1 : 0.85}
                  />
                );
              }
              return flags;
            })()}
          </svg>
          <svg className={styles.decorPennantsGhost} viewBox="0 0 400 46" preserveAspectRatio="none" width="100%" height="34">
            {(() => {
              const n = 9;
              const flags = [];
              for (let i = 0; i < n; i++) {
                const t = i / (n - 1);
                const x = t * 400;
                const y = 2 + Math.sin(t * Math.PI) * 18;
                const isBlue = i % 2 === 0;
                flags.push(
                  <path
                    key={i}
                    d={`M${x - 7} ${y} L${x + 7} ${y} L${x} ${y + 13} Z`}
                    fill={isBlue ? "currentColor" : "#fff"}
                  />
                );
              }
              return flags;
            })()}
          </svg>
        </div>
      ) : null}

      {MATCH_DAY_CAMPAIGN ? (
        <div className={styles.matchDayHead}>
          <span className={styles.matchDayBar} aria-hidden="true" />
          <p className={styles.matchDayEyebrow}>Hoy juega Argentina</p>
          <p className={styles.matchDayTitle}>
            <span className={styles.matchDayTitleWhite}>{burger.name}</span>
            <br />
            <span className={styles.matchDayTitleAccent}>para el partido</span>
          </p>
        </div>
      ) : (
        <p className={styles.eyebrow}>{eyebrowText}</p>
      )}

      {unavailable ? (
        <span className={styles.soldOutBadge}>{unavailableReason || "Sin stock"}</span>
      ) : null}

      <div className={styles.body}>
        <div className={styles.info}>
          {MATCH_DAY_CAMPAIGN ? null : (
            <ProductName
              as="h2"
              className={styles.name}
              name={burger.name}
              suffix={
                <span className={styles.nameSize}>{heroSize ? `${heroSize}.` : "."}</span>
              }
            />
          )}
          {getEffectiveNotice(burger) ? (
            <BurgerNotice notice={getEffectiveNotice(burger)} />
          ) : null}
          {burger.desc ? <p className={styles.desc}>{burger.desc}</p> : null}
          {isFriendsDay ? (
            <p className={styles.friendsDayNote}>Hoy la excusa es juntarse.</p>
          ) : null}
        </div>

        <div className={styles.imgWrap}>
          <img
            src={resolvePublicPath(burger.img)}
            alt={burger.name}
            width={900}
            height={560}
            fetchPriority="high"
            className={styles.img}
          />
        </div>

        {heroInfo ? (
          <div className={styles.buy}>
            <p className={styles.price}>{formatMoney(heroInfo.finalPrice)}</p>
            <p className={styles.priceNote}>
              {heroInfo.hasDiscount
                ? `normal ${formatMoney(heroInfo.basePrice)} · solo hoy`
                : "con papas incluidas"}
            </p>
            <button
              type="button"
              className={styles.cta}
              disabled={unavailable}
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart(burger, heroSize);
              }}
              aria-label={`pedir ${burger.name} ${heroSize} por ${formatMoney(heroInfo.finalPrice)}`}>
              pedir {burger.name} {heroSize}
            </button>

            <div className={styles.sizeButtons}>
              {SIZES.filter(({ size }) => size !== heroSize).map(({ size, label }) => {
                const info = getBurgerPriceInfo(burger, size);
                if (!info || !info.basePrice) return null;
                return (
                  <button
                    key={size}
                    type="button"
                    className={styles.sizeBtn}
                    disabled={unavailable}
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCart(burger, size);
                    }}
                    aria-label={`${label} ${info.hasDiscount ? `${formatMoney(info.basePrice)} ` : ""}${formatMoney(info.finalPrice)}, agregar ${burger.name} ${label}`}>
                    <span className={styles.priceBtnLabel} aria-hidden="true">{label}</span>
                    {info.hasDiscount ? (
                      <span className={styles.sizeBtnPriceOriginal}>{formatMoney(info.basePrice)}</span>
                    ) : null}
                    <span>{formatMoney(info.finalPrice)}</span>
                  </button>
                );
              })}
              {cuadrupleInfo?.basePrice > 0 ? (
                <button
                  type="button"
                  className={styles.sizeBtn}
                  disabled={cuadrupleOff}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddToCart(burger, CUADRUPLE_SIZE);
                  }}
                  aria-label={`C ${
                    cuadrupleOff ? cuadrupleReason : formatMoney(cuadrupleInfo.finalPrice)
                  }, agregar ${burger.name} cuádruple`}>
                  <span aria-hidden="true">C</span>
                  <span>
                    {cuadrupleOff ? cuadrupleReason : formatMoney(cuadrupleInfo.finalPrice)}
                  </span>
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
