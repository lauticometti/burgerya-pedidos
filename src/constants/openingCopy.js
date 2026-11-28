// Texto de la línea de horario que se ve arriba de la recomendada del día.
// Es solo copy: los horarios reales (cocina, apertura, cierre) salen de
// utils/schedule.js y no dependen de este texto.
// Para cambiar de texto, apuntá OPENING_COPY a la otra opción.
export const OPENING_COPY_OPTIONS = {
  simple: "abierto desde las 20hs",
  anticipado: "pedí desde las 19:30 · salen desde las 20:15",
};

export const OPENING_COPY = OPENING_COPY_OPTIONS.simple;
