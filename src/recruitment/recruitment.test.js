import { afterEach, describe, expect, it, vi } from "vitest";
import { STEPS, discardReason, stepComplete, toPayload } from "./questions";
import { clearProgress, loadProgress, saveProgress } from "./progress";
import { searchIsOpen, sendToOs } from "./send";

const step = (key) => STEPS.find((s) => s.key === key);

describe("preguntas", () => {
  it("descartan solo las cinco condiciones, con su motivo", () => {
    expect(STEPS.filter((s) => s.discard).map((s) => s.discard)).toEqual(["menor", "dias", "feriados", "horario", "cruce"]);
    expect(discardReason(step("mayor"), { mayor: "no" })).toBe("menor");
    expect(discardReason(step("mayor"), { mayor: "si" })).toBeNull();
    expect(discardReason(step("cruce"), { cruce: "si" })).toBe("cruce");
    expect(discardReason(step("cruce"), { cruce: "no" })).toBeNull();
    expect(discardReason(step("neighborhood"), { neighborhood: "otro" })).toBeNull();
  });
  it("no deja avanzar sin responder; la referencia es opcional", () => {
    expect(stepComplete(step("start"), {})).toBe(false);
    expect(stepComplete(step("start"), { start: "ya" })).toBe(true);
    expect(stepComplete(step("reference"), {})).toBe(true);
    expect(stepComplete(step("whatsapp"), { whatsapp: "2345 6789" })).toBe(false);
    expect(stepComplete(step("whatsapp"), { whatsapp: "11 2345-6789" })).toBe(true);
  });
  it("suma las 12 de autoevaluación sin descartar", () => {
    expect(STEPS).toHaveLength(28);
    expect(STEPS.filter((s) => s.key.startsWith("auto") && !s.discard)).toHaveLength(12);
  });
  it("no manda las respuestas de descarte ni campos de más", () => {
    const payload = toPayload({ mayor: "si", name: " Ana ", extra: "x" });
    expect(payload.name).toBe("Ana");
    expect(Object.keys(payload).filter((k) => !k.startsWith("auto")).sort()).toEqual(
      ["experience", "foodCard", "instagram", "name", "neighborhood", "previousWork", "record", "referenceName", "referencePhone", "ride", "start", "whatsapp"],
    );
  });
});

describe("envío", () => {
  afterEach(() => vi.unstubAllGlobals());
  const reply = (body) => vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: async () => body }));

  it("usa el formato de las funciones del OS", async () => {
    reply({ result: { ok: true } });
    await sendToOs("https://os.test", { discard: "menor" });
    expect(fetch).toHaveBeenCalledWith("https://os.test/submitJobApplication", expect.objectContaining({ body: '{"data":{"discard":"menor"}}' }));
  });
  it("muestra el mensaje del OS y tapa los errores técnicos", async () => {
    reply({ error: { message: "Revisá el WhatsApp.", status: "FAILED_PRECONDITION" } });
    await expect(sendToOs("x", {})).rejects.toThrow("Revisá el WhatsApp.");
    reply({ error: { message: "INTERNAL", status: "INTERNAL" } });
    await expect(sendToOs("x", {})).rejects.toThrow("No pudimos enviar");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await expect(sendToOs("x", {})).rejects.toThrow("No pudimos enviar");
  });
});

describe("avance guardado", () => {
  const memory = () => {
    const map = new Map();
    return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), removeItem: (k) => map.delete(k) };
  };
  const passed = { mayor: "si", dias: "si", feriados: "si", horario: "si", cruce: "no" };

  it("vuelve a la misma pregunta con las respuestas", () => {
    const s = memory();
    saveProgress(s, 5, passed);
    expect(loadProgress(s)).toEqual({ index: 5, answers: passed });
    clearProgress(s);
    expect(loadProgress(s)).toBeNull();
  });
  it("no saltea preguntas sin responder, vence y aguanta basura", () => {
    const s = memory();
    saveProgress(s, 20, passed);
    expect(loadProgress(s).index).toBe(5);
    saveProgress(s, 5, passed, 0);
    expect(loadProgress(s)).toBeNull();
    s.setItem("burgerya:trabajo", "{roto");
    expect(loadProgress(s)).toBeNull();
    expect(loadProgress(null)).toBeNull();
  });
});

describe("búsqueda abierta o cerrada", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("solo la da por cerrada si el OS lo dice", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: async () => ({ result: { open: false } }) }));
    expect(await searchIsOpen("x")).toBe(false);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    expect(await searchIsOpen("x")).toBe(true);
  });
});
