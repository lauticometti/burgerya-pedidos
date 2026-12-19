import React from "react";
import { combos } from "../../data/menu";
import { useCart } from "../../store/useCart";
import { useListingPageActions } from "../../hooks/useListingPageActions";
import useEscapeToClose from "../../hooks/useEscapeToClose";
import CloseButton from "../../components/ui/CloseButton";
import ProductName from "../../components/ui/ProductName";
import { resolvePublicPath, burgerThumbSrcSet } from "../../utils/assetPath";
import { getBurgerPriceInfo } from "../../utils/burgerPricing";
import {
  getBurgerSizeUnavailableReason,
  isBurgerSizeUnavailable,
} from "../../utils/burgerSizes";
import { getComboDrinks } from "../../utils/combos";
import { formatMoney } from "../../utils/formatMoney";
import { toast } from "../../utils/toast";
import { buildComboCartItem, getComboBurgers } from "./comboOrder";
import styles from "./CombosSection.module.css";

// Las papas chicas que trae cada doble, entre la burger y la bebida.
const COMBO_FRIES_IMG = "/combos/papas-chicas-cono.webp";

export default function CombosSection({
  featuredBurger,
  pricingDate,
  headClassName,
  titleClassName,
  subClassName,
}) {
  const cart = useCart();
  const { canAddItem } = useListingPageActions();
  const [burgerId, setBurgerId] = React.useState(null);
  const [drinkId, setDrinkId] = React.useState(null);

  const drinks = getComboDrinks();
  const inStock = drinks.filter((drink) => !drink.unavailable);
  const cards = getComboBurgers(featuredBurger, pricingDate);
  const priceFor = (burger) => getBurgerPriceInfo(burger, combos.size, pricingDate);

  const activeBurger = cards.find((burger) => burger.id === burgerId) || null;
  const selected = inStock.find((drink) => drink.id === drinkId) || null;
  const close = () => {
    setBurgerId(null);
    setDrinkId(null);
  };
  useEscapeToClose(Boolean(activeBurger), close);

  function confirm() {
    if (!canAddItem() || !activeBurger || !selected) return;
    const item = buildComboCartItem(activeBurger, selected, priceFor(activeBurger));
    cart.add(item);
    toast.added(item.name);
    close();
  }

  if (!cards.length) return null;

  return (
    <div id="section-combos" className={styles.block}>
      <div className={headClassName}>
        <h2 className={titleClassName}>combos.</h2>
        <p className={subClassName}>doble + papas + bebida.</p>
      </div>

      <div className={styles.list}>
        {cards.map((burger) => {
          const soldOut = isBurgerSizeUnavailable(burger, combos.size);
          const unavailable = soldOut || !inStock.length;
          const price = priceFor(burger).finalPrice + combos.drinkPrice;
          return (
            <button
              key={burger.id}
              type="button"
              className={styles.card}
              disabled={unavailable}
              onClick={() => setBurgerId(burger.id)}>
              <span className={styles.visual} aria-hidden="true">
                <img
                  className={styles.burgerImg}
                  src={resolvePublicPath(burger.img)}
                  srcSet={burgerThumbSrcSet(burger.img)}
                  sizes="(max-width: 600px) 30vw, 200px"
                  alt=""
                  loading="lazy"
                />
                <img
                  className={styles.friesImg}
                  src={resolvePublicPath(COMBO_FRIES_IMG)}
                  alt=""
                  loading="lazy"
                />
                <img
                  className={styles.drinkImg}
                  src={resolvePublicPath((inStock[0] || drinks[0]).img)}
                  alt=""
                  loading="lazy"
                />
              </span>
              <span className={styles.info}>
                <ProductName as="span" className={styles.name} name={burger.name} />
                <span className={styles.includes}>doble + papas + bebida</span>
                <span className={styles.price}>{formatMoney(price)}</span>
                {unavailable ? (
                  <span className={styles.soldOut}>
                    {soldOut ? getBurgerSizeUnavailableReason(burger, combos.size) : "sin bebidas"}
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      {activeBurger ? (
        <div className={styles.backdrop} onMouseDown={close}>
          <div
            className={styles.modal}
            onMouseDown={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Elegí la bebida del combo">
            <div className={styles.modalHead}>
              <div>
                <div className={styles.modalTitle}>elegí tu bebida.</div>
                <div className={styles.includes}>
                  {activeBurger.name} doble + papas
                </div>
              </div>
              <CloseButton onClick={close} aria-label="Cerrar" />
            </div>
            <div className={styles.drinks}>
              {drinks.map((drink) => (
                <button
                  key={drink.id}
                  type="button"
                  className={styles.drink}
                  disabled={drink.unavailable}
                  aria-pressed={selected?.id === drink.id}
                  onClick={() => setDrinkId(drink.id)}>
                  <img src={resolvePublicPath(drink.img)} alt="" />
                  <span>{drink.label}</span>
                  {drink.unavailable ? <small>sin stock</small> : null}
                </button>
              ))}
            </div>
            <button type="button" className={styles.cta} disabled={!selected} onClick={confirm}>
              agregar combo · {formatMoney(priceFor(activeBurger).finalPrice + combos.drinkPrice)}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
