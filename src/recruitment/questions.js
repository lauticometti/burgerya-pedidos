// Formulario para planchero (/trabajo). Una pregunta por pantalla.
// Los ids de las opciones los valida el OS (burger-ya-os, domain/jobs.ts): no cambiarlos de un solo lado.

import { normalizeArPhone } from "../utils/phone";

const options = (pairs) => pairs.map(([id, label]) => ({ id, label }));
const YES_NO = options([
  ["si", "Sí"],
  ["no", "No"],
]);

// Autoevaluación: no descarta a nadie; se ve en la tarjeta. Mismo orden que SELF_STATEMENTS del OS.
export const SELF_STATEMENTS = [
  "Me resulta fácil ponerme a hablar con gente que no conozco.",
  "Sigo los pasos de cada tarea al pie de la letra para que salga bien.",
  "Para mí, cumplir las normas del local está antes que lo que pida el cliente.",
  "Prefiero defender lo que está bien, aunque eso traiga una discusión.",
  "Prefiero resolver sobre la marcha antes que seguir un plan estricto.",
  "Me entusiasma rotar de puesto y aprender cosas que no sé.",
  "Trato de que el cliente se vaya conforme, aunque sea difícil.",
  "Prefiero dominar una sola tarea hasta hacerla perfecta.",
  "Mantengo la calma cuando el ritmo se pone muy intenso.",
  "Tengo orden y siempre cumplo el horario.",
  "Prefiero que las tareas sean previsibles y no cambien de golpe.",
  "A veces descuido los detalles y me cuesta sostener una tarea repetitiva.",
];
const SCALE = options([
  ["1", "Muy en desacuerdo"],
  ["2", "En desacuerdo"],
  ["3", "De acuerdo"],
  ["4", "Muy de acuerdo"],
]);
const SELF_STEPS = SELF_STATEMENTS.map((title, i) => ({ key: `auto${i + 1}`, title, help: "¿Cuánto te identifica?", options: SCALE }));

/** `discard` = motivo que se guarda si elige `discardOn`. Ahí termina el formulario. */
export const STEPS = [
  { key: "mayor", title: "¿Sos mayor de 18 años?", options: YES_NO, discard: "menor", discardOn: "no" },
  { key: "dias", title: "¿Podés trabajar todos los miércoles, jueves, viernes, sábados y domingos?", options: YES_NO, discard: "dias", discardOn: "no" },
  { key: "feriados", title: "¿Podés trabajar los feriados?", options: YES_NO, discard: "feriados", discardOn: "no" },
  { key: "horario", title: "¿Podés trabajar de 19:20 a 1:30?", options: YES_NO, discard: "horario", discardOn: "no" },
  { key: "cruce", title: "¿Tenés otro trabajo o estudio que se cruce con esos días u horarios?", options: YES_NO, discard: "cruce", discardOn: "si" },
  {
    key: "neighborhood",
    title: "¿En qué barrio vivís?",
    options: options([
      ["hurlingham", "Hurlingham"],
      ["villa_tesei", "Villa Tesei"],
      ["morris", "W. C. Morris"],
      ["ituzaingo", "Ituzaingó"],
      ["palomar", "El Palomar"],
      ["haedo", "Haedo"],
      ["castelar", "Castelar"],
      ["moron", "Morón"],
      ["caseros", "Caseros"],
      ["bella_vista", "Bella Vista / San Miguel"],
      ["otro", "Otro"],
    ]),
  },
  {
    key: "ride",
    title: "¿Cómo volvés a tu casa a la 1:30?",
    options: options([
      ["caminando", "Caminando"],
      ["bici", "En bici"],
      ["vehiculo", "Moto o auto propio"],
      ["me_buscan", "Me vienen a buscar"],
      ["colectivo", "Colectivo o tren"],
      ["remis", "Remis o app"],
      ["no_se", "Todavía no sé"],
    ]),
  },
  {
    key: "experience",
    title: "¿Qué experiencia tenés en plancha?",
    options: options([
      ["mas6", "Más de 6 meses"],
      ["menos6", "Menos de 6 meses"],
      ["cocina", "Trabajé en cocina, pero sin plancha"],
      ["nunca", "Nunca trabajé en cocina"],
    ]),
  },
  {
    key: "previousWork",
    title: "¿Dónde trabajaste?",
    help: "El lugar y qué hacías. Si nunca trabajaste, escribilo así.",
    fields: [{ key: "previousWork", label: "Dónde trabajaste", multiline: true, maxLength: 300, required: true, error: "Contanos dónde trabajaste. Si nunca trabajaste, escribilo así." }],
  },
  {
    key: "reference",
    title: "¿Alguien que nos pueda dar una referencia tuya?",
    help: "Opcional. Podés seguir sin completar.",
    fields: [
      { key: "referenceName", label: "Nombre", maxLength: 80 },
      { key: "referencePhone", label: "Teléfono", maxLength: 30, type: "tel", phone: true, error: "Revisá el teléfono: con código de área, o dejalo vacío." },
    ],
  },
  {
    key: "foodCard",
    title: "¿Tenés carnet de manipulación de alimentos?",
    options: options([
      ["tengo", "Sí, lo tengo"],
      ["en30", "No, pero lo saco en 30 días"],
      ["no", "No"],
    ]),
  },
  {
    key: "record",
    title: "¿Tenés el certificado de antecedentes penales vigente?",
    options: options([
      ["tengo", "Sí, está vigente"],
      ["tramite", "Está en trámite"],
      ["no", "No lo tengo"],
    ]),
  },
  {
    key: "start",
    title: "¿Desde cuándo podés empezar?",
    options: options([
      ["ya", "Ya mismo"],
      ["semana", "En una semana"],
      ["quincena", "En quince días"],
      ["despues", "Más adelante"],
    ]),
  },
  ...SELF_STEPS,
  {
    key: "name",
    title: "¿Cómo te llamás?",
    fields: [{ key: "name", label: "Nombre y apellido", maxLength: 80, required: true, autoComplete: "name", error: "Escribí tu nombre y apellido." }],
  },
  {
    key: "whatsapp",
    title: "¿Cuál es tu WhatsApp?",
    help: "Con código de área. Ej.: 11 2345 6789",
    fields: [{ key: "whatsapp", label: "WhatsApp", maxLength: 30, required: true, type: "tel", autoComplete: "tel", phone: true, error: "Revisá el WhatsApp: poné código de área y número (ej. 11 2345 6789)." }],
  },
  {
    key: "instagram",
    title: "¿Cuál es tu Instagram?",
    help: "Si no tenés, escribí: no tengo.",
    fields: [{ key: "instagram", label: "Instagram", maxLength: 40, required: true, autoCapitalize: "none", error: "Escribí tu Instagram. Si no tenés, poné: no tengo." }],
  },
];

/** Motivo de descarte de una respuesta, o null si puede seguir. */
export function discardReason(step, answers) {
  return step.discard && answers[step.key] === step.discardOn ? step.discard : null;
}

// Las mismas reglas que aplica el OS al recibir (burger-ya-os, domain/jobs.ts): lo que pasa acá, pasa allá.
function fieldOk(field, answers) {
  const value = (answers[field.key] || "").replace(/\s+/g, " ").trim();
  if (!value) return !field.required;
  if (field.phone) return /^[+()\d\s.-]+$/.test(value) && normalizeArPhone(value) !== null;
  return !field.required || value.length >= 2;
}

/** Errores de una pantalla de texto, por campo. Vacío si está bien. */
export function stepErrors(step, answers) {
  return Object.fromEntries((step.fields || []).filter((f) => !fieldOk(f, answers)).map((f) => [f.key, f.error]));
}

/** ¿Se puede pasar de pantalla? */
export function stepComplete(step, answers) {
  if (step.options) return step.options.some((o) => o.id === answers[step.key]);
  return Object.keys(stepErrors(step, answers)).length === 0;
}

/** Primera pantalla sin responder o con un error, o -1. */
export function firstInvalidStep(answers) {
  return STEPS.findIndex((s) => !stepComplete(s, answers));
}

/** A qué pantalla corresponde un rechazo del OS, o -1 si no se puede saber (ej. sin conexión). */
export function stepForServerError(message, answers) {
  const key = [
    [/whatsapp/i, "whatsapp"],
    [/tu nombre/i, "name"],
    [/dónde trabajaste/i, "previousWork"],
    [/instagram/i, "instagram"],
  ].find(([pattern]) => pattern.test(message))?.[1];
  if (key) return STEPS.findIndex((s) => s.fields?.some((f) => f.key === key));
  return /falta responder/i.test(message) ? firstInvalidStep(answers) : -1;
}

/** Lo que se manda al OS: sin las preguntas que descartan (si llegó al final, las pasó). */
export function toPayload(answers) {
  const keys = STEPS.filter((s) => !s.discard).flatMap((s) => (s.fields ? s.fields.map((f) => f.key) : [s.key]));
  return Object.fromEntries(keys.map((k) => [k, (answers[k] || "").trim()]));
}
