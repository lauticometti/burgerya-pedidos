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
import { COMBO3_BURGER_IDS, COMBO3_DRINK_IDS, COMBO3_PRICE, buildCombo3CartItem } from "../../utils/combo3Promo";
import modal from "../Combos/CombosSection.module.css";
import styles from "./Combo3Banner.module.css";

const SLOTS = [0, 1, 2];

export default function Combo3Banner({ burgersById }) {
  const cart = useCart();
  const { canAddItem } = useListingPageActions();
  const [open, setOpen] = useState(false);
  const [picks, setPicks] = useState([null, null, null]);
  const [drinkPicks, setDrinkPicks] = useState([null, null, null]);

  const burgers = COMBO3_BURGER_IDS.map((id) => burgersById[id]).filter(Boolean);
  const drinks = getComboDrinks().filter((d) => COMBO3_DRINK_IDS.includes(d.id));
  const close = () => {
    setOpen(false);
    setPicks([null, null, null]);
    setDrinkPicks([null, null, null]);
  };
  useEscapeToClose(open, close);
  if (burgers.length === 0 || drinks.length === 0) return null;

  const setAt = (setter, slot, id) => setter((p) => p.map((v, i) => (i === slot ? id : v)));
  const ready = picks.every(Boolean) && drinkPicks.every(Boolean);

  function confirm() {
    if (!ready || !canAddItem()) return;
    const item = buildCombo3CartItem(
      picks.map((id) => burgersById[id]),
      drinkPicks.map((id) => drinks.find((d) => d.id === id)),
    );
    cart.add(item);
    toast.added("3 dobles a elección");
    close();
  }

  return (
    <div className={styles.card}>
      <p className={styles.eyebrow}>solo hoy.</p>
      <div className={styles.row}>
        <div>
          <h2 className={styles.title}>3 dobles a elección.</h2>
          <p className={styles.detail}>american, lautiboom o bacon.</p>
          <p className={styles.detail}>incluye papas y 3 bebidas de 600.</p>
        </div>
        <p className={styles.price}>{formatMoney(COMBO3_PRICE)}</p>
      </div>
      <div className={styles.thumbs}>
        {burgers.map((b) => (
          <img key={b.id} src={resolvePublicPath(b.img)} alt={b.name} className={styles.thumb} />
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
            aria-label="Elegí tus 3 dobles y tus 3 bebidas">
            <div className={modal.modalHead}>
              <div>
                <div className={modal.modalTitle}>elegí tus 3 dobles.</div>
                <div className={modal.includes}>cada una con papas.</div>
              </div>
              <CloseButton onClick={close} aria-label="Cerrar" />
            </div>
            {SLOTS.map((slot) => (
              <div key={`b${slot}`} className={styles.slot}>
                <span className={styles.slotNum}>{slot + 1}.</span>
                <div className={modal.drinks}>
                  {burgers.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className={modal.drink}
                      disabled={isItemUnavailable(b)}
                      aria-pressed={picks[slot] === b.id}
                      onClick={() => setAt(setPicks, slot, b.id)}>
                      <img src={resolvePublicPath(b.img)} alt="" className={styles.burgerImg} />
                      <span>{b.name.toLowerCase()}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <div className={modal.modalTitle}>elegí tus 3 bebidas.</div>
            {SLOTS.map((slot) => (
              <div key={`d${slot}`} className={styles.slot}>
                <span className={styles.slotNum}>{slot + 1}.</span>
                <div className={styles.drinkRow}>
                  {drinks.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      className={`${modal.drink} ${styles.drinkBtn}`}
                      disabled={d.unavailable}
                      aria-pressed={drinkPicks[slot] === d.id}
                      onClick={() => setAt(setDrinkPicks, slot, d.id)}>
                      <img src={resolvePublicPath(d.img)} alt="" className={styles.drinkImg} />
                      <span>{d.label.toLowerCase()}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button type="button" className={modal.cta} disabled={!ready} onClick={confirm}>
              agregar · {formatMoney(COMBO3_PRICE)}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
