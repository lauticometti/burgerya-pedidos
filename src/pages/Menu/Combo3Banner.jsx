import { useState } from "react";
import { WHATSAPP_NUMBER } from "../../data/menu";
import { resolvePublicPath } from "../../utils/assetPath";
import { formatMoney } from "../../utils/formatMoney";
import { isItemUnavailable } from "../../utils/availability";
import {
  COMBO3_BURGER_IDS,
  COMBO3_DRINK_IDS,
  COMBO3_PRICE,
  buildCombo3Message,
} from "../../utils/combo3Promo";
import styles from "./Combo3Banner.module.css";

const drinkLabel = (d) => (d.orderName || d.name).replace(/ml$/i, "").replace(/Coca Cola/i, "Coca").trim();

export default function Combo3Banner({ burgersById, bebidas }) {
  const options = COMBO3_BURGER_IDS.map((id) => burgersById[id]).filter(Boolean);
  const drinks = COMBO3_DRINK_IDS.map((id) => bebidas.find((b) => b.id === id)).filter(
    (d) => d && !isItemUnavailable(d),
  );
  const [picks, setPicks] = useState([0, 1, 2].map((i) => options[i % options.length]?.id));
  const [drinkPicks, setDrinkPicks] = useState([0, 0, 0].map(() => drinks[0]?.id));
  if (options.length === 0 || drinks.length === 0) return null;

  const setPick = (slot, id) => setPicks((p) => p.map((v, i) => (i === slot ? id : v)));
  const setDrink = (slot, id) => setDrinkPicks((p) => p.map((v, i) => (i === slot ? id : v)));

  const burgerNames = picks.map((id) => burgersById[id]?.name || "");
  const drinkNames = drinkPicks.map((id) => drinkLabel(drinks.find((d) => d.id === id) || drinks[0]));
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    buildCombo3Message(burgerNames, drinkNames),
  )}`;

  return (
    <div className={styles.wrapper}>
      <p className={styles.eyebrow}>solo hoy.</p>
      <h2 className={styles.title}>3 dobles a elección.</h2>
      <p className={styles.sub}>con papas y bebida.</p>
      <p className={styles.price}>{formatMoney(COMBO3_PRICE)}</p>

      <div className={styles.slots}>
        {[0, 1, 2].map((slot) => (
          <div key={slot} className={styles.slot}>
            <span className={styles.slotNum}>{slot + 1}.</span>
            <div className={styles.choices}>
              {options.map((b) => {
                const unavailable = isItemUnavailable(b);
                return (
                  <button
                    key={b.id}
                    type="button"
                    disabled={unavailable}
                    aria-pressed={picks[slot] === b.id}
                    className={`${styles.choice} ${picks[slot] === b.id ? styles.choiceOn : ""}`}
                    onClick={() => setPick(slot, b.id)}>
                    <img src={resolvePublicPath(b.img)} alt="" className={styles.choiceImg} />
                    <span>{b.name.toLowerCase()}</span>
                  </button>
                );
              })}
            </div>
            <select
              className={styles.drink}
              aria-label={`Bebida ${slot + 1}`}
              value={drinkPicks[slot]}
              onChange={(e) => setDrink(slot, e.target.value)}>
              {drinks.map((d) => (
                <option key={d.id} value={d.id}>
                  {drinkLabel(d).toLowerCase()}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <a className={styles.cta} href={href} target="_blank" rel="noreferrer">
        pedila por whatsapp.
      </a>
    </div>
  );
}
