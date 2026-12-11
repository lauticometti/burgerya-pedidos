import { safeStorage } from "./safeStorage";

const storage = safeStorage();

function getTodayKey() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `burgerya_order_${yyyy}-${mm}-${dd}`;
}

export function getNextOrderId() {
  if (typeof window === "undefined") return "1";
  const key = getTodayKey();
  const raw = storage.getItem(key);
  const current = Number.parseInt(raw || "0", 10);
  const next = Number.isNaN(current) ? 1 : current + 1;
  storage.setItem(key, String(next));
  return String(next);
}
