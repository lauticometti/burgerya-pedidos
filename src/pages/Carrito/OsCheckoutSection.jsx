import React from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { TextInput } from "../../components/ui/FormFields";
import {
  buildOsPayload,
  cartToOsLines,
  confirmedTotalView,
  createOsOrder,
  idempotencyKeyFor,
  parsePaysWith,
  quoteOsOrder,
  trackingUrl,
} from "../../utils/osCheckout";
import { formatMoney } from "../../utils/formatMoney";
import styles from "./OsCheckoutSection.module.css";

// Solo se muestra con VITE_OS_FUNCTIONS_URL y VITE_OS_TRACKING_ORIGIN (checkout contra Burger Ya OS).
// El pedido se guarda en el servidor ANTES de mostrar el alias: el alias y el
// botón YA TRANSFERÍ están en la página de seguimiento que devuelve el servidor.
// El botón de WhatsApp sigue debajo como contingencia.

export default function OsCheckoutSection({ form, items, totals, hasPromo, canSend, isClosed }) {
  const [phone, setPhone] = React.useState("");
  const [consent, setConsent] = React.useState(true);
  const [paysWith, setPaysWith] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState(null);

  const { lines, unsupported } = React.useMemo(() => cartToOsLines(items), [items]);
  const [quote, setQuote] = React.useState(null);
  const [quoteState, setQuoteState] = React.useState({ loading: true, failed: false });
  const quoteKey = JSON.stringify([lines, form.deliveryMode, form.selectedLocation?.lat, form.selectedLocation?.lng]);
  React.useEffect(() => {
    if (unsupported || hasPromo) return undefined;
    let alive = true;
    setQuoteState({ loading: true, failed: false });
    const t = setTimeout(() => {
      quoteOsOrder({ lines, form })
        .then((q) => {
          if (!alive) return;
          setQuote(q);
          setQuoteState({ loading: false, failed: false });
        })
        .catch(() => {
          if (!alive) return;
          setQuote(null);
          setQuoteState({ loading: false, failed: true });
        });
    }, 300);
    return () => {
      alive = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteKey, unsupported, hasPromo]);
  const view = confirmedTotalView(quote, totals.grandTotal, { ...quoteState, isDelivery: form.deliveryMode === "Delivery" });
  const isCash = form.pay === "Efectivo";
  const paysWithParsed = parsePaysWith(isCash ? paysWith : "", view.total ?? totals.grandTotal);
  const reason = hasPromo ? "tu pedido tiene un descuento o promo" : unsupported;
  const phoneOk = String(phone).replace(/\D/g, "").length >= 8;

  if (reason) {
    return (
      <Card className={styles.card}>
        <div className={styles.note}>Este pedido va por WhatsApp ({reason}).</div>
      </Card>
    );
  }

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const base = buildOsPayload({
        idempotencyKey: "",
        form,
        phone,
        consent,
        lines,
        grandTotal: quote?.totalPesos ?? totals.grandTotal,
        paysWithPesos: paysWithParsed.pesos,
      });
      const { idempotencyKey: _ignored, ...withoutKey } = base;
      const payload = { ...base, idempotencyKey: idempotencyKeyFor(withoutKey) };
      const result = await createOsOrder(payload);
      window.location.assign(trackingUrl(result.token));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Card className={styles.card}>
      <div className={styles.title}>Confirmá tu pedido</div>
      <div className={styles.total} aria-live="polite">
        {view.kind === "ok" ? (
          <>
            <span>Total confirmado</span>
            <b>{formatMoney(view.total)}</b>
          </>
        ) : view.kind === "loading" ? (
          <span className={styles.note}>Confirmando el total…</span>
        ) : view.kind === "no-zone" ? (
          <span className={styles.note}>Marcá tu ubicación en el mapa para confirmar el envío.</span>
        ) : (
          <span className={styles.note}>No pudimos confirmar el total ahora. Si no se registra, mandalo por WhatsApp.</span>
        )}
      </div>
      {view.changed ? (
        <div className={styles.note}>El total se actualizó con los precios de hoy: es el que vas a pagar.</div>
      ) : null}
      <TextInput
        placeholder="Teléfono (obligatorio)"
        inputMode="tel"
        autoComplete="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      {isCash ? (
        <>
          <TextInput
            placeholder="¿Con cuánto pagás? (opcional, para tu vuelto)"
            inputMode="numeric"
            value={paysWith}
            onChange={(e) => setPaysWith(e.target.value.replace(/\D/g, ""))}
            aria-label="¿Con cuánto pagás?"
          />
          {paysWithParsed.error ? <div className={styles.error}>{paysWithParsed.error}</div> : null}
        </>
      ) : null}
      <label className={styles.consent}>
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        Quiero recibir avisos de mi pedido por WhatsApp
      </label>
      <Button variant="primary" disabled={isClosed || !canSend || !phoneOk || busy || view.kind === "loading" || view.kind === "no-zone" || Boolean(paysWithParsed.error)} onClick={submit}>
        {busy ? "Registrando…" : "Confirmar pedido"}
      </Button>
      {error ? <div className={styles.error}>{error}</div> : null}
      <div className={styles.note}>
        Te mostramos el seguimiento y, si pagás por transferencia, los datos para transferir.
      </div>
      <div className={styles.note}>Si preferís, también podés mandarlo por WhatsApp con el botón de abajo.</div>
    </Card>
  );
}
