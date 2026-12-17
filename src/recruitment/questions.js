// Formulario para planchero (/trabajo). Una pregunta por pantalla.
// Los ids de las opciones los valida el OS (burger-ya-os, domain/jobs.ts): no cambiarlos de un solo lado.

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
  { key: "horario", title: "¿Podés trabajar de 19 a 1:30?", options: YES_NO, discard: "horario", discardOn: "no" },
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
    fields: [{ key: "previousWork", label: "Dónde trabajaste", multiline: true, maxLength: 300, required: true }],
  },
  {
    key: "reference",
    title: "¿Alguien que nos pueda dar una referencia tuya?",
    help: "Opcional. Podés seguir sin completar.",
    fields: [
      { key: "referenceName", label: "Nombre", maxLength: 80 },
      { key: "referencePhone", label: "Teléfono", maxLength: 30, type: "tel" },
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
    fields: [{ key: "name", label: "Nombre y apellido", maxLength: 80, required: true, autoComplete: "name" }],
  },
  {
    key: "whatsapp",
    title: "¿Cuál es tu WhatsApp?",
    help: "Con código de área. Ej.: 11 2345 6789",
    fields: [{ key: "whatsapp", label: "WhatsApp", maxLength: 30, required: true, type: "tel", autoComplete: "tel", phone: true }],
  },
  {
    key: "instagram",
    title: "¿Cuál es tu Instagram?",
    help: "Si no tenés, escribí: no tengo.",
    fields: [{ key: "instagram", label: "Instagram", maxLength: 40, required: true, autoCapitalize: "none" }],
  },
];

/** Motivo de descarte de una respuesta, o null si puede seguir. */
export function discardReason(step, answers) {
  return step.discard && answers[step.key] === step.discardOn ? step.discard : null;
}

/** ¿Se puede pasar de pantalla? El WhatsApp se valida de verdad en el OS. */
export function stepComplete(step, answers) {
  if (step.options) return step.options.some((o) => o.id === answers[step.key]);
  return step.fields.every((f) => {
    const value = (answers[f.key] || "").trim();
    if (f.phone) return /^[+()\d\s.-]+$/.test(value) && value.replace(/\D/g, "").length >= 10;
    return !f.required || value.length >= 2;
  });
}

/** Lo que se manda al OS: sin las preguntas que descartan (si llegó al final, las pasó). */
export function toPayload(answers) {
  const keys = STEPS.filter((s) => !s.discard).flatMap((s) => (s.fields ? s.fields.map((f) => f.key) : [s.key]));
  return Object.fromEntries(keys.map((k) => [k, (answers[k] || "").trim()]));
}
