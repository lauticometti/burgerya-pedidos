// Avance del formulario en el celu del candidato: si recarga o sale a contestar un mensaje, sigue donde estaba.
// Se borra al enviar (o al descartarse) y vence a la semana.
import { STEPS, discardReason, stepComplete } from "./questions";

export const PROGRESS_KEY = "burgerya:trabajo";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function saveProgress(storage, index, answers, now = Date.now()) {
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify({ index, answers, savedAt: now }));
  } catch {
    // sin storage (modo privado) el formulario anda igual, solo que no recuerda
  }
}

export function clearProgress(storage) {
  try {
    storage.removeItem(PROGRESS_KEY);
  } catch {
    // nada que borrar
  }
}

/** { index, answers } guardado, o null. Nunca deja adelante de la primera pregunta sin responder o que descarta. */
export function loadProgress(storage, now = Date.now()) {
  try {
    const saved = JSON.parse(storage.getItem(PROGRESS_KEY));
    if (!saved || !Number.isInteger(saved.index) || saved.index < 0 || now - saved.savedAt > MAX_AGE_MS) return null;
    const answers = Object.fromEntries(Object.entries(saved.answers || {}).filter(([, v]) => typeof v === "string"));
    const stop = STEPS.findIndex((s) => !stepComplete(s, answers) || discardReason(s, answers));
    return { index: Math.min(saved.index, stop < 0 ? STEPS.length - 1 : stop), answers };
  } catch {
    return null;
  }
}
