// Teléfono del cliente: se acepta escrito de cualquier forma y se guarda SIEMPRE igual, como celular argentino de
// 10 dígitos (código de área + número, sin 0, sin 15, sin 54 ni 9). Ej.: "011 15-2345-6789" → "1123456789".
// La web tiene una copia idéntica (burger-ya-os domain/phone.ts, con los mismos tests): si cambia una, cambia la otra.

/** Celular argentino de 10 dígitos o null si no se puede entender. */
export function normalizeArPhone(input) {
  let d = String(input ?? "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2); // 0054 9 11…
  if (d.startsWith("54") && d.length >= 12) {
    d = d.slice(2); // +54
    if (d.startsWith("9") && d.length === 11) d = d.slice(1); // +54 9 (celular)
  }
  if (d.startsWith("0")) d = d.slice(1); // 0 del código de área: 011, 0351
  if (d.length === 12) {
    // código de área + 15 + número (el área puede tener 2, 3 o 4 dígitos)
    for (const at of [2, 3, 4]) {
      if (d.slice(at, at + 2) === "15") {
        d = d.slice(0, at) + d.slice(at + 2);
        break;
      }
    }
  } else if (d.length === 10 && d.startsWith("15")) {
    d = `11${d.slice(2)}`; // "15 2345 6789" sin código de área: la zona del local es el 11
  }
  return /^[1-9]\d{9}$/.test(d) ? d : null;
}

/** Cómo se ve en pantalla: "11 2345 6789" (el 11) o "351 123 4567" (otras zonas). Si no es de 10 dígitos, tal cual. */
export function formatArPhone(phone) {
  const raw = String(phone ?? "").trim();
  const n = normalizeArPhone(raw);
  if (!n) return raw;
  return n.startsWith("11") ? `${n.slice(0, 2)} ${n.slice(2, 6)} ${n.slice(6)}` : `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
}

export const PHONE_HELP = "Escribí tu WhatsApp con código de área, sin 0 ni 15. Ejemplo: 11 2345 6789.";
