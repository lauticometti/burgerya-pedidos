// Envío al OS (función pública submitJobApplication, mismo formato que las demás llamadas de la web).

const FALLBACK = "No pudimos enviar tus respuestas. Revisá la conexión y probá de nuevo.";

export async function sendToOs(baseUrl, data) {
  const result = await callOs(baseUrl, "submitJobApplication", data);
  if (result?.ok !== true) throw new Error(FALLBACK);
}

/** ¿Se siguen recibiendo postulaciones? Si no se puede saber, se muestra el formulario: el OS igual lo controla. */
export async function searchIsOpen(baseUrl) {
  try {
    return (await callOs(baseUrl, "getJobSearchState", {}))?.open !== false;
  } catch {
    return true;
  }
}

async function callOs(baseUrl, name, data) {
  let body;
  try {
    const response = await fetch(`${baseUrl}/${name}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data }),
      signal: AbortSignal.timeout(20000),
    });
    body = await response.json();
  } catch {
    throw new Error(FALLBACK);
  }
  if (!body?.result) {
    // Los mensajes del OS están en castellano para el candidato; "INTERNAL" y compañía no.
    const message = body?.error?.message;
    throw new Error(message && !/^[A-Z_ ]+$/.test(message) && body.error.status !== "NOT_FOUND" ? message : FALLBACK);
  }
  return body.result;
}
