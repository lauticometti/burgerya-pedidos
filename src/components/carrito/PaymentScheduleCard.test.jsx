import { getAvailableSlotsMin30, minutesToHHMM } from "../../utils/timeSlots";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PaymentScheduleCard from "./PaymentScheduleCard";
import {
  LATER_ORDERS_ENABLED,
  LATER_ORDERS_OFF_MESSAGE,
  normalizeWhenMode,
} from "../../utils/laterOrders";

const noop = () => {};
const render = (props) =>
  renderToStaticMarkup(
    <PaymentScheduleCard
      pay="Efectivo"
      notes=""
      onPayChange={noop}
      onPayCashAmountChange={noop}
      onNotesChange={noop}
      onWhenModeChange={noop}
      onWhenSlotChange={noop}
      availableSlots={[{ value: "21:00", label: "21:00" }]}
      {...props}
    />,
  );

describe("pedir para más tarde", () => {
  it("está prendido", () => {
    expect(LATER_ORDERS_ENABLED).toBe(true);
  });

  it("los horarios arrancan a las 20:00 y terminan 23:30", () => {
    const at = (hm) => getAvailableSlotsMin30(new Date(`2026-12-16T${hm}:00-03:00`)).map(minutesToHHMM);
    expect(at("19:05")[0]).toBe("20:00");
    expect(at("21:10")[0]).toBe("22:00");
    expect(at("19:05").at(-1)).toBe("23:30");
  });

  it("apagado: botón deshabilitado, aviso de stock y sin selector de horario", () => {
    const html = render({ whenMode: "Mas tarde", whenSlot: "21:00", laterEnabled: false });
    expect(html).toContain(LATER_ORDERS_OFF_MESSAGE);
    expect(html).toContain("no prometemos stock para más tarde.");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Más tarde<\/button>/);
    expect(html).not.toContain("<select");
  });

  it("apagado: un 'Mas tarde' guardado o tocado queda en 'Ahora'", () => {
    expect(normalizeWhenMode("Mas tarde", false)).toBe("Ahora");
    expect(normalizeWhenMode("Ahora", false)).toBe("Ahora");
    expect(normalizeWhenMode("cualquiera", false)).toBe("Ahora");
  });

  it("prendido: vuelve como antes (botón, selector y sin aviso)", () => {
    const html = render({ whenMode: "Mas tarde", whenSlot: "", laterEnabled: true });
    expect(html).not.toContain(LATER_ORDERS_OFF_MESSAGE);
    expect(html).toContain("<select");
    expect(normalizeWhenMode("Mas tarde", true)).toBe("Mas tarde");
  });
});
