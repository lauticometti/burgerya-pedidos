import { useState } from "react";
import { useCart } from "../../store/useCart";
import { useListingPageActions } from "../../hooks/useListingPageActions";
import useEscapeToClose from "../../hooks/useEscapeToClose";
import CloseButton from "../../components/ui/CloseButton";
import { resolvePublicPath } from "../../utils/assetPath";
import { formatMoney } from "../../utils/formatMoney";
import { isItemUnavailable } from "../../utils/availability";
import { getComboDrinks } from "../../utils/combos";
import { toast } from "../../utils/toast";
import { COMBO3_DRINK_IDS, COMBO3_PRICE, buildCombo3CartItem, getCombo3BurgerIds, getCombo3NormalPrice } from "../../utils/combo3Promo";
import modal from "../Combos/CombosSection.module.css";
import styles from "./Combo3Banner.module.css";

const MAX = 3;

// Cuenta cuántas veces se tocó cada id y devuelve la lista expandida (en el orden del menú).
const expand = (counts, order) => order.flatMap((id) => Array(counts[id] || 0).fill(id));
const total = (counts) => Object.values(counts).reduce((a, b) => a + b, 0);

export default function Combo3Banner({ burgersById, dateKey }) {
  const cart = useCart();
  const { canAddItem } = useListingPageActions();
  const [open, setOpen] = useState(false);
  const [burgerCounts, setBurgerCounts] = useState({});
  const [drinkCounts, setDrinkCounts] = useState({});

  const burgers = getCombo3BurgerIds(dateKey).map((id) => burgersById[id]).filter(Boolean);
  // Un solo tipo de burger (ej. 3 Cheese): no hay nada que elegir, van las 3 fijas.
  const fixed = burgers.length === 1 ? burgers[0] : null;
  const normalPrice = getCombo3NormalPrice(dateKey);
  const drinks = getComboDrinks().filter((d) => COMBO3_DRINK_IDS.includes(d.id));
  const close = () => {
    setOpen(false);
    setBurgerCounts({});
    setDrinkCounts({});
  };
  useEscapeToClose(open, close);
  if (burgers.length === 0 || drinks.length === 0) return null;

  const tap = (setter, counts, id) => {
    if (total(counts) >= MAX) return;
    setter({ ...counts, [id]: (counts[id] || 0) + 1 });
  };
  const nBurgers = fixed ? MAX : total(burgerCounts);
  const nDrinks = total(drinkCounts);
  const ready = nBurgers === MAX && nDrinks === MAX;

  function confirm() {
    if (!ready || !canAddItem()) return;
    const burgerIds = fixed ? Array(MAX).fill(fixed.id) : expand(burgerCounts, burgers.map((b) => b.id));
    const item = buildCombo3CartItem(
      burgerIds.map((id) => burgersById[id]),
      expand(drinkCounts, drinks.map((d) => d.id)).map((id) => drinks.find((d) => d.id === id)),
    );
    cart.add(item);
    toast.added(item.name);
    close();
  }

  const Tile = ({ label, count, disabled, onClick }) => (
    <button
      type="button"
      className={`${styles.tile} ${count ? styles.tileOn : ""}`}
      disabled={disabled}
      onClick={onClick}>
      <span>{label}</span>
      {count ? <span className={styles.count}>{count}</span> : null}
    </button>
  );

  const Section = ({ title, n, onClear, children }) => (
    <div className={styles.section}>
      <div className={styles.sectionHead}>
        <span className={styles.sectionTitle}>{title}</span>
        <span className={styles.sectionCount}>{n}/{MAX}</span>
        {n ? (
          <button type="button" className={styles.clear} onClick={onClear}>
            borrar
          </button>
        ) : null}
      </div>
      {children}
    </div>
  );

  return (
    <div className={styles.card}>
      <p className={styles.eyebrow}>solo hoy.</p>
      <div className={styles.row}>
        <div>
          <h2 className={styles.title}>{fixed ? `3 ${fixed.name.toLowerCase()} dobles.` : "3 dobles a elección."}</h2>
          {fixed ? null : <p className={styles.detail}>american, lautiboom o bacon.</p>}
          <p className={styles.detail}>con papas y 3 bebidas de 600 a elección.</p>
        </div>
        <div>
          {normalPrice ? <p className={styles.detail}><s>{formatMoney(normalPrice)}</s></p> : null}
          <p className={styles.price}>{formatMoney(COMBO3_PRICE)}</p>
        </div>
      </div>
      <div className={styles.thumbs}>
        {(fixed ? [fixed, fixed, fixed] : burgers).map((b, i) => (
          <img key={`${b.id}-${i}`} src={resolvePublicPath(b.img)} alt={b.name} className={styles.thumb} />
        ))}
      </div>
      <button type="button" className={styles.cta} onClick={() => setOpen(true)}>
        pedir combo.
      </button>

      {open ? (
        <div className={modal.backdrop} onMouseDown={close}>
          <div
            className={modal.modal}
            onMouseDown={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={fixed ? "Elegí tus 3 bebidas" : "Elegí tus 3 dobles y tus 3 bebidas"}>
            <div className={modal.modalHead}>
              <div>
                <div className={modal.modalTitle}>{fixed ? `3 ${fixed.name.toLowerCase()} dobles.` : "3 dobles a elección."}</div>
                <div className={modal.includes}>{fixed ? "cada una con papas. elegí tus 3 bebidas." : "tocá para sumar. cada una con papas."}</div>
              </div>
              <CloseButton onClick={close} aria-label="Cerrar" />
            </div>
            {fixed ? null : (
            <Section title="dobles." n={nBurgers} onClear={() => setBurgerCounts({})}>
              <div className={styles.grid3}>
                {burgers.map((b) => (
                  <Tile
                    key={b.id}
                    label={b.name.toLowerCase()}
                    count={burgerCounts[b.id]}
                    disabled={isItemUnavailable(b)}
                    onClick={() => tap(setBurgerCounts, burgerCounts, b.id)}
                  />
                ))}
              </div>
            </Section>
            )}
            <Section title="bebidas." n={nDrinks} onClear={() => setDrinkCounts({})}>
              <div className={styles.grid2}>
                {drinks.map((d) => (
                  <Tile
                    key={d.id}
                    label={d.label.toLowerCase()}
                    count={drinkCounts[d.id]}
                    disabled={d.unavailable}
                    onClick={() => tap(setDrinkCounts, drinkCounts, d.id)}
                  />
                ))}
              </div>
            </Section>
            <button type="button" className={modal.cta} disabled={!ready} onClick={confirm}>
              agregar · {formatMoney(COMBO3_PRICE)}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
