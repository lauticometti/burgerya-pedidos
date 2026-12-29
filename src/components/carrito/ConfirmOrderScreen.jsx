import { createPortal } from "react-dom";
import Button from "../ui/Button";
import { ChangeTags } from "./CartChanges";
import { itemChanges } from "../../utils/itemChanges";
import { formatMoney } from "../../utils/formatMoney";
import { formatPickNames } from "../../utils/formatPicks";
import useEscapeToClose from "../../hooks/useEscapeToClose";
import styles from "./ConfirmOrderScreen.module.css";

/** Última pantalla antes de mandar: lista y total. Nada se manda hasta tocar "Está bien, seguir". */
export default function ConfirmOrderScreen({ open, items, total, onConfirm, onClose }) {
  useEscapeToClose(open, onClose);
  if (!open) return null;

  return createPortal(
    <div className={styles.screen} role="dialog" aria-modal="true" aria-label="Confirmá tu pedido">
      <div className={styles.inner}>
        <h2 className={styles.title}>Confirmá tu pedido</h2>
        <ul className={styles.list}>
          {items.map((it) => (
            <li key={it.key} className={styles.item}>
              <span className={styles.qty}>{it.qty}×</span>
              <div>
                <b>
                  {it.name}
                  {it.meta?.size && !it.meta?.combo && it.meta?.type === "burger" ? ` ${it.meta.size}` : ""}
                </b>
                {it.meta?.picks?.length ? <div className={styles.picks}>{formatPickNames(it.meta.picks)}</div> : null}
                <ChangeTags changes={itemChanges(it)} />
              </div>
            </li>
          ))}
        </ul>
        <div className={styles.total}>
          <span>Total</span>
          <b>{formatMoney(total)}</b>
        </div>
        <div className={styles.actions}>
          <Button variant="primary" type="button" onClick={onConfirm}>
            Está bien, seguir
          </Button>
          <Button type="button" onClick={onClose}>
            Corregir
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
