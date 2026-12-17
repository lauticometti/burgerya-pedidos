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
import { normalizeArPhone, PHONE_HELP } from "../../utils/phone";
import { formatMoney } from "../../utils/formatMoney";
import styles from "./OsCheckoutSection.module.css";
import { saveCurrentOrder } from "../../utils/currentOrder";

// Solo se muestra con VITE_OS_FUNCTIONS_URL (checkout contra Burger Ya OS).
// El pedido se guarda en el servidor ANTES de mostrar el alias: el alias y el
// botón YA TRANSFERÍ están en la página de seguimiento que devuelve el servidor.
// El botón "Confirmar pedido" está en la barra de abajo (Carrito.jsx llama a `submit` por la ref).
// WhatsApp aparece SOLO si el OS no responde (`fallback`). Si algo no se puede pedir, se le dice que lo saque.

const OsCheckoutSection = React.forwardRef(function OsCheckoutSection(
  { form, items, totals, hasPromo, canSend, isClosed, onState },
  ref,
) {
  const [phone, setPhone] = React.useState("");
  const [consent, setConsent] = React.useState(true);
  const [paysWith, setPaysWith] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [outage, setOutage] = React.useState(false);
  const [couponInput, setCouponInput] = React.useState("");
  const [couponCode, setCouponCode] = React.useState("");

  const { lines, unsupported } = React.useMemo(() => cartToOsLines(items), [items]);
  const [quote, setQuote] = React.useState(null);
  const [quoteState, setQuoteState] = React.useState({ loading: true, failed: false, message: null });
  const quoteKey = JSON.stringify([lines, form.deliveryMode, form.selectedLocation?.lat, form.selectedLocation?.lng, couponCode]);
  const reason = hasPromo ? "tiene una promo que ya no está disponible" : unsupported;
  React.useEffect(() => {
    if (reason) return undefined;
    let alive = true;
    setQuoteState((s) => ({ ...s, loading: true }));
    const t = setTimeout(() => {
      quoteOsOrder({ lines, form, couponCode: couponCode || null })
        .then((q) => {
          if (!alive) return;
          setQuote(q);
          setQuoteState({ loading: false, failed: false, message: null });
          setOutage(false);
        })
        .catch((err) => {
          if (!alive) return;
          setQuote(null);
          setQuoteState({ loading: false, failed: true, message: err.outage ? null : err.message });
          if (err.outage) setOutage(true);
        });
    }, 300);
    return () => {
      alive = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteKey, reason]);

  const view = confirmedTotalView(quote, totals.grandTotal, { ...quoteState, isDelivery: form.deliveryMode === "Delivery" });
  const isCash = form.pay === "Efectivo";
  const paysWithParsed = parsePaysWith(isCash ? paysWith : "", view.total ?? totals.grandTotal);
  const phoneNorm = normalizeArPhone(phone);
  const phoneOk = phoneNorm !== null;
  const phoneBad = String(phone).trim() !== "" && !phoneOk;
  const coupon = quote?.coupon ?? null;
  const couponPending = Boolean(couponCode) && (quoteState.loading || !coupon || coupon.code !== normalize(couponCode));
  const blocked = Boolean(reason) || outage;
  const canSubmit =
    !blocked &&
    !isClosed &&
    canSend &&
    phoneOk &&
    !busy &&
    view.kind === "ok" &&
    !couponPending &&
    !paysWithParsed.error;

  // Lo que el OS exige además de lo del formulario, para que "Falta completar" lo nombre y el
  // botón gris nunca quede sin explicación.
  const osMissing = [
    !phoneOk ? (phoneBad ? "un WhatsApp válido" : "tu WhatsApp") : null,
    paysWithParsed.error ? "con cuánto pagás" : null,
  ].filter(Boolean);
  const osMissingKey = osMissing.join("|");

  const submit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    try {
      const base = buildOsPayload({
        idempotencyKey: "",
        form,
        phone: phoneNorm ?? phone,
        consent,
        lines,
        grandTotal: view.total,
        paysWithPesos: paysWithParsed.pesos,
        couponCode: coupon?.ok ? coupon.code : null,
      });
      const { idempotencyKey: _ignored, ...withoutKey } = base;
      const payload = { ...base, idempotencyKey: idempotencyKeyFor(withoutKey) };
      const result = await createOsOrder(payload);
      // El pedido ya está registrado: se vacía el carrito guardado para no repetirlo al volver al menú.
      try {
        window.localStorage.setItem("burgerya:cart:v1", JSON.stringify({ items: {} }));
      } catch {
        /* sin storage: no hay carrito guardado que vaciar */
      }
      saveCurrentOrder(result);
      window.location.assign(trackingUrl(result.token));
    } catch (err) {
      if (err.outage) setOutage(true);
      setError(err.message);
      setBusy(false);
    }
  };

  React.useImperativeHandle(ref, () => ({ submit }));
  const total = view.kind === "ok" ? view.total : null;
  React.useEffect(() => {
    onState?.({ fallback: outage && !reason, canSubmit, busy, total, missing: osMissingKey ? osMissingKey.split("|") : [] });
  }, [outage, reason, canSubmit, busy, total, onState, osMissingKey]);

  if (reason) {
    return (
      <Card className={styles.card}>
        <div className={styles.note}>No podemos tomar el pedido así: {reason}. Volvé a “1. pedido” y sacalo para seguir.</div>
      </Card>
    );
  }

  const applyCoupon = () => setCouponCode(couponInput.trim());
  const removeCoupon = () => {
    setCouponCode("");
    setCouponInput("");
  };

  return (
    <Card className={styles.card}>
      <div className={styles.title}>Confirmá tu pedido</div>
      {/* El WhatsApp es obligatorio: va primero y con título, no escondido debajo del cupón. */}
      <label className={styles.fieldLabel} htmlFor="os-checkout-phone">
        Tu WhatsApp <span className={styles.required}>(obligatorio)</span>
      </label>
      <TextInput
        id="os-checkout-phone"
        type="tel"
        placeholder="11 2345 6789"
        inputMode="numeric"
        autoComplete="tel-national"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      {phoneBad ? <div className={styles.error}>{PHONE_HELP}</div> : <div className={styles.hint}>Sin 0 ni 15. Te avisamos ahí cómo va tu pedido.</div>}

      {view.kind === "ok" && quote?.discountPesos > 0 ? (
        <div className={styles.row}>
          <span>Descuento {coupon?.code}</span>
          <span>-{formatMoney(quote.discountPesos)}</span>
        </div>
      ) : null}
      <div className={styles.total} aria-live="polite">
        {view.kind === "ok" ? (
          <>
            <span>Total a pagar</span>
            <b>{formatMoney(view.total)}</b>
          </>
        ) : view.kind === "loading" ? (
          <span className={styles.note}>Confirmando el total…</span>
        ) : view.kind === "no-zone" ? (
          <span className={styles.note}>Marcá tu ubicación en el mapa para confirmar el envío.</span>
        ) : quoteState.message ? (
          <span className={styles.error}>{quoteState.message}</span>
        ) : outage ? (
          // Solo acá se ofrece WhatsApp: el OS no responde y la barra de abajo pasa a "Enviar por WhatsApp".
          <span className={styles.note}>
            Nuestro sistema de pedidos no responde en este momento. Podés mandar este mismo pedido por WhatsApp con el
            botón de abajo y lo tomamos igual.
          </span>
        ) : (
          <span className={styles.note}>No pudimos calcular el total todavía. Probá de nuevo en un momento.</span>
        )}
      </div>
      {view.changed ? (
        <div className={styles.note}>El total se actualizó con los precios de hoy: es el que vas a pagar.</div>
      ) : null}

      {coupon?.ok && couponCode ? (
        <div className={styles.row}>
          <span className={styles.ok}>
            Cupón {coupon.code} aplicado ({coupon.label})
          </span>
          <Button size="xs" onClick={removeCoupon}>
            Quitar
          </Button>
        </div>
      ) : (
        <div className={styles.couponRow}>
          <TextInput
            placeholder="¿Tenés un cupón?"
            autoCapitalize="characters"
            value={couponInput}
            onChange={(e) => setCouponInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") applyCoupon();
            }}
            aria-label="Cupón"
          />
          <Button size="sm" disabled={!couponInput.trim() || couponPending} onClick={applyCoupon}>
            Aplicar
          </Button>
        </div>
      )}
      {coupon && !coupon.ok && couponCode ? <div className={styles.error}>{coupon.message}</div> : null}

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
      {error ? <div className={styles.error}>{error}</div> : null}
      <div className={styles.note}>
        {isCash
          ? "Al confirmar te mostramos el seguimiento de tu pedido. Pagás en efectivo al recibirlo."
          : "Al confirmar te mostramos el seguimiento y los datos para transferir."}
      </div>
    </Card>
  );
});

const normalize = (code) => String(code || "").toUpperCase().replace(/[\s_-]+/g, "");

export default OsCheckoutSection;
