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
  combo3DatosCompletos,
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
  const [datos, setDatos] = useState({ nombre: "", entrega: "", direccion: "", pago: "" });
  if (options.length === 0 || drinks.length === 0) return null;

  const setPick = (slot, id) => setPicks((p) => p.map((v, i) => (i === slot ? id : v)));
  const setDrink = (slot, id) => setDrinkPicks((p) => p.map((v, i) => (i === slot ? id : v)));

  const burgerNames = picks.map((id) => burgersById[id]?.name || "");
  const drinkNames = drinkPicks.map((id) => drinkLabel(drinks.find((d) => d.id === id) || drinks[0]));
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    buildCombo3Message(burgerNames, drinkNames, datos),
  )}`;
  const completos = combo3DatosCompletos(datos);
  const setDato = (key, value) => setDatos((d) => ({ ...d, [key]: value }));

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

      <div className={styles.datos}>
        <input
          className={styles.field}
          type="text"
          placeholder="tu nombre"
          aria-label="Tu nombre"
          autoComplete="name"
          value={datos.nombre}
          onChange={(e) => setDato("nombre", e.target.value)}
        />
        <div className={styles.toggle}>
          {[
            ["delivery", "delivery"],
            ["retiro", "retiro en el local"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={datos.entrega === value}
              className={`${styles.toggleBtn} ${datos.entrega === value ? styles.toggleOn : ""}`}
              onClick={() => setDato("entrega", value)}>
              {label}
            </button>
          ))}
        </div>
        {datos.entrega === "delivery" ? (
          <input
            className={styles.field}
            type="text"
            placeholder="dirección y entre calles"
            aria-label="Dirección"
            autoComplete="street-address"
            value={datos.direccion}
            onChange={(e) => setDato("direccion", e.target.value)}
          />
        ) : null}
        <div className={styles.toggle}>
          {["efectivo", "transferencia"].map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={datos.pago === value}
              className={`${styles.toggleBtn} ${datos.pago === value ? styles.toggleOn : ""}`}
              onClick={() => setDato("pago", value)}>
              {value}
            </button>
          ))}
        </div>
      </div>

      {completos ? (
        <a className={styles.cta} href={href} target="_blank" rel="noreferrer">
          pedila por whatsapp.
        </a>
      ) : (
        <button type="button" className={`${styles.cta} ${styles.ctaOff}`} disabled>
          completá tus datos.
        </button>
      )}
    </div>
  );
}
