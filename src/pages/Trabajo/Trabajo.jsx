/* global __VERCEL_ENV__ */
import { useEffect, useRef, useState } from "react";
import BrandLogo from "../../components/brand/BrandLogo";
import {
  STEPS,
  discardReason,
  firstInvalidStep,
  stepComplete,
  stepErrors,
  stepForServerError,
  toPayload,
} from "../../recruitment/questions";
import { clearProgress, loadProgress, saveProgress } from "../../recruitment/progress";
import { searchIsOpen, sendToOs } from "../../recruitment/send";
import { OS_FUNCTIONS_URL } from "../../utils/osCheckout";
import styles from "./Trabajo.module.css";

// Sin OS configurado: en una vista previa se puede recorrer (no se guarda nada); en producción se avisa.
const PRODUCTION = typeof __VERCEL_ENV__ !== "undefined" && __VERCEL_ENV__ === "production";
const PREVIEW = !OS_FUNCTIONS_URL && !PRODUCTION;
const UNAVAILABLE = !OS_FUNCTIONS_URL && PRODUCTION;

// Con el storage bloqueado, acceder a window.localStorage ya falla.
function storage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export default function Trabajo() {
  const [saved] = useState(() => loadProgress(storage()));
  const [index, setIndex] = useState(saved?.index ?? -1); // -1 = presentación del puesto
  const [answers, setAnswers] = useState(saved?.answers ?? {});
  const [filled, setFilled] = useState(false); // búsqueda cerrada desde el OS
  const [result, setResult] = useState(null); // "enviado" | "descartado"
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [tried, setTried] = useState(false); // ya tocó "Siguiente" en esta pantalla: se ven los errores
  const [fixing, setFixing] = useState(false); // volvió desde el final a corregir una respuesta
  const [website, setWebsite] = useState(""); // campo trampa para bots
  const heading = useRef(null);
  const step = STEPS[index];
  const last = index === STEPS.length - 1;
  const fieldErrors = tried && step ? stepErrors(step, answers) : {};

  useEffect(() => {
    const previous = document.title;
    document.title = "Trabajá en Burger Ya";
    return () => {
      document.title = previous;
    };
  }, []);

  useEffect(() => {
    if (!OS_FUNCTIONS_URL) return;
    searchIsOpen(OS_FUNCTIONS_URL).then((open) => setFilled(!open));
  }, []);

  useEffect(() => {
    if (result) clearProgress(storage());
    else if (index >= 0) saveProgress(storage(), index, answers);
  }, [index, answers, result]);

  function restart() {
    clearProgress(storage());
    setAnswers({});
    setFixing(false);
    go(-1);
  }

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [index, result]);

  function go(next) {
    setError("");
    setTried(false);
    setIndex(next);
  }

  /** Lleva a la pantalla con el problema, con el aviso puesto; al corregirlo vuelve al final. */
  function fix(at) {
    go(at);
    setTried(true);
    setFixing(true);
  }

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    if (!stepComplete(step, answers)) {
      setTried(true);
      // El aviso está debajo del campo: el foco va ahí para que se vea con el teclado abierto.
      const bad = Object.keys(stepErrors(step, answers))[0];
      event.currentTarget.querySelector(`[name="${bad}"]`)?.focus();
      return;
    }
    const discard = discardReason(step, answers);
    if (discard) {
      setResult("descartado");
      // Solo el motivo. Si falla, el candidato no tiene nada que hacer.
      if (OS_FUNCTIONS_URL) sendToOs(OS_FUNCTIONS_URL, { discard, website }).catch(() => {});
      return;
    }
    if (!last && !fixing) return go(index + 1);
    const invalid = firstInvalidStep(answers);
    if (invalid >= 0) {
      fix(invalid);
      // En las de texto el aviso ya sale debajo del campo.
      if (STEPS[invalid].options) setError("Falta responder esta pregunta.");
      return;
    }
    if (!last) {
      setFixing(false);
      return go(STEPS.length - 1);
    }
    if (PREVIEW) return setResult("enviado");
    setSending(true);
    setError("");
    try {
      await sendToOs(OS_FUNCTIONS_URL, { answers: toPayload(answers), website });
      setResult("enviado");
    } catch (e) {
      const at = stepForServerError(e.message, answers);
      if (at >= 0 && at !== index) fix(at);
      setError(e.message);
    } finally {
      setSending(false);
    }
  }

  function set(key, value) {
    setError("");
    setAnswers((a) => ({ ...a, [key]: value }));
  }

  return (
    <main className={styles.page}>
      <BrandLogo />
      {PREVIEW && <p className={styles.preview}>Vista previa: nada se envía ni se guarda.</p>}

      {filled && !result ? (
        <section>
          <h1 ref={heading} tabIndex={-1} className={styles.title}>
            ya cubrimos
            <br />
            el puesto.
          </h1>
          <p className={styles.lead}>Gracias por las ganas. Cuando volvamos a buscar, lo avisamos.</p>
        </section>
      ) : result ? (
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
            <dd>Miércoles a domingo, todos, y los feriados. Hay que estar 19:20 (5 minutos de tolerancia), hasta la 1:30.</dd>
            <dt>Al llegar</dt>
            <dd>Uniforme y cofia, prender las planchas, puesto ordenado, preparar plancha y bacon.</dd>
            <dt>Durante y al cierre</dt>
            <dd>Orden y limpieza, limpiar la plancha al cierre y ayudar en lo que falte.</dd>
            <dt>Pago</dt>
            <dd>$50.000 por turno. Se paga todos los domingos.</dd>
          </dl>
          <p className={styles.truth}>Contestá con la verdad: se chequea en la prueba.</p>
          {UNAVAILABLE ? (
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
                    name={f.key}
                    aria-invalid={fieldErrors[f.key] ? true : undefined}
                    aria-describedby={fieldErrors[f.key] ? `${f.key}-error` : undefined}
                    type={f.multiline ? undefined : f.type || "text"}
                    rows={f.multiline ? 3 : undefined}
                    maxLength={f.maxLength}
                    autoComplete={f.autoComplete || "off"}
                    autoCapitalize={f.autoCapitalize}
                    value={answers[f.key] || ""}
                    onChange={(e) => set(f.key, e.target.value)}
                  />
                  {fieldErrors[f.key] && (
                    <span role="alert" id={`${f.key}-error`} className={styles.fieldError}>
                      {fieldErrors[f.key]}
                    </span>
                  )}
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
            <button type="submit" className={styles.primary} disabled={sending || Boolean(step.options && !stepComplete(step, answers))}>
              {sending ? "Enviando…" : last ? "Enviar" : fixing ? "Guardar y volver" : "Siguiente"}
            </button>
          </div>
          {last && <p className={styles.help}>Usamos tus datos solo para esta búsqueda.</p>}
          <button type="button" className={styles.restart} disabled={sending} onClick={restart}>
            Empezar de nuevo
          </button>
        </form>
      )}
    </main>
  );
}
