/* global __VERCEL_ENV__ */
import { useEffect, useRef, useState } from "react";
import BrandLogo from "../../components/brand/BrandLogo";
import { STEPS, discardReason, stepComplete, toPayload } from "../../recruitment/questions";
import { sendToOs } from "../../recruitment/send";
import { OS_FUNCTIONS_URL } from "../../utils/osCheckout";
import styles from "./Trabajo.module.css";

// Sin OS configurado: en una vista previa se puede recorrer (no se guarda nada); en producción se avisa.
const PRODUCTION = typeof __VERCEL_ENV__ !== "undefined" && __VERCEL_ENV__ === "production";
const PREVIEW = !OS_FUNCTIONS_URL && !PRODUCTION;
const CLOSED = !OS_FUNCTIONS_URL && PRODUCTION;

export default function Trabajo() {
  const [index, setIndex] = useState(-1); // -1 = presentación del puesto
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null); // "enviado" | "descartado"
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [website, setWebsite] = useState(""); // campo trampa para bots
  const heading = useRef(null);
  const step = STEPS[index];
  const last = index === STEPS.length - 1;

  useEffect(() => {
    const previous = document.title;
    document.title = "Trabajá en Burger Ya";
    return () => {
      document.title = previous;
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [index, result]);

  function go(next) {
    setError("");
    setIndex(next);
  }

  async function submit(event) {
    event.preventDefault();
    if (sending || !stepComplete(step, answers)) return;
    const discard = discardReason(step, answers);
    if (discard) {
      setResult("descartado");
      // Solo el motivo. Si falla, el candidato no tiene nada que hacer.
      if (OS_FUNCTIONS_URL) sendToOs(OS_FUNCTIONS_URL, { discard, website }).catch(() => {});
      return;
    }
    if (!last) return go(index + 1);
    if (PREVIEW) return setResult("enviado");
    setSending(true);
    setError("");
    try {
      await sendToOs(OS_FUNCTIONS_URL, { answers: toPayload(answers), website });
      setResult("enviado");
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  }

  const set = (key, value) => setAnswers((a) => ({ ...a, [key]: value }));

  return (
    <main className={styles.page}>
      <BrandLogo />
      {PREVIEW && <p className={styles.preview}>Vista previa: nada se envía ni se guarda.</p>}

      {result ? (
        <section aria-live="polite">
          <h1 ref={heading} tabIndex={-1} className={styles.title}>
            {result === "descartado" ? "Gracias." : "Listo, ya lo tenemos."}
          </h1>
          <p className={styles.lead}>
            {result === "descartado"
              ? "Gracias, por ahora buscamos a alguien que pueda esos días y horarios."
              : "Si avanzamos, te escribimos por WhatsApp para coordinar una prueba."}
          </p>
        </section>
      ) : index < 0 ? (
        <section>
          <h1 ref={heading} tabIndex={-1} className={styles.title}>
            buscamos
            <br />
            planchero.
          </h1>
          <dl className={styles.facts}>
            <dt>Cuándo</dt>
            <dd>Miércoles a domingo, todos, y los feriados. De 19 a 1:30.</dd>
            <dt>Al llegar</dt>
            <dd>Uniforme y cofia, prender las planchas, puesto ordenado, preparar plancha y bacon.</dd>
            <dt>Durante y al cierre</dt>
            <dd>Orden y limpieza, limpiar la plancha al cierre y ayudar en lo que falte.</dd>
            <dt>Pago</dt>
            <dd>$50.000 por turno. Se paga todos los domingos.</dd>
          </dl>
          <p className={styles.truth}>Contestá con la verdad: se chequea en la prueba.</p>
          {CLOSED ? (
            <p className={styles.lead}>Por ahora no estamos recibiendo postulaciones. Probá más tarde.</p>
          ) : (
            <button type="button" className={styles.primary} onClick={() => go(0)}>
              Empezar
            </button>
          )}
        </section>
      ) : (
        <form onSubmit={submit} noValidate>
          <p className={styles.progress}>
            {index + 1} de {STEPS.length}
          </p>
          <div className={styles.bar} aria-hidden="true">
            <span style={{ width: `${((index + 1) / STEPS.length) * 100}%` }} />
          </div>
          <fieldset key={step.key} className={styles.question} disabled={sending}>
            <legend>
              <h1 ref={heading} tabIndex={-1} className={styles.ask}>
                {step.title}
              </h1>
            </legend>
            {step.help && <p className={styles.help}>{step.help}</p>}
            {step.options?.map((o) => (
              <label key={o.id} className={styles.option}>
                <input type="radio" name={step.key} checked={answers[step.key] === o.id} onChange={() => set(step.key, o.id)} />
                <span>{o.label}</span>
              </label>
            ))}
            {step.fields?.map((f) => {
              const Field = f.multiline ? "textarea" : "input";
              return (
                <label key={f.key} className={styles.field}>
                  <span>{f.label}</span>
                  <Field
                    type={f.multiline ? undefined : f.type || "text"}
                    rows={f.multiline ? 3 : undefined}
                    maxLength={f.maxLength}
                    autoComplete={f.autoComplete || "off"}
                    autoCapitalize={f.autoCapitalize}
                    value={answers[f.key] || ""}
                    onChange={(e) => set(f.key, e.target.value)}
                  />
                </label>
              );
            })}
          </fieldset>
          <label className={styles.trap} aria-hidden="true">
            Sitio web
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
          <div className={styles.actions}>
            <button type="button" className={styles.back} disabled={sending} onClick={() => go(index - 1)}>
              Atrás
            </button>
            <button type="submit" className={styles.primary} disabled={sending || !stepComplete(step, answers)}>
              {sending ? "Enviando…" : last ? "Enviar" : "Siguiente"}
            </button>
          </div>
          {last && <p className={styles.help}>Usamos tus datos solo para esta búsqueda.</p>}
        </form>
      )}
    </main>
  );
}
