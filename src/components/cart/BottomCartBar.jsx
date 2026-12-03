import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "../../store/useCart";
import { formatMoney } from "../../utils/formatMoney";
import usePulse from "../../hooks/usePulse";
import styles from "./BottomCartBar.module.css";

// Barra fija inferior "ver pedido · N · $total". Solo con ítems en el carrito;
// oculta en carrito/checkout (ahí ya está "continuar"), en el admin y mientras
// hay un popup abierto. Publica su alto en --bottom-bar-h para que la página
// deje espacio y el botón de WhatsApp se suba por encima.
function useModalOpen() {
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    const check = () => setOpen(!!document.querySelector('[aria-modal="true"]'));
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);
  return open;
}

export default function BottomCartBar() {
  const cart = useCart();
  const { pathname } = useLocation();
  const modalOpen = useModalOpen();
  const count = cart.items.reduce((sum, item) => sum + (item.qty ?? 1), 0);
  const pulse = usePulse(count);
  const hiddenRoute = pathname.startsWith("/carrito") || pathname.startsWith("/dbadmin");
  const visible = count > 0 && !hiddenRoute && !modalOpen;
  const ref = React.useRef(null);

  React.useLayoutEffect(() => {
    const root = document.documentElement;
    const el = ref.current;
    if (!visible || !el) {
      root.style.removeProperty("--bottom-bar-h");
      return undefined;
    }
    const write = () => root.style.setProperty("--bottom-bar-h", `${el.offsetHeight}px`);
    write();
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(write);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--bottom-bar-h");
    };
  }, [visible]);

  if (!visible) return null;
  return (
    <Link
      ref={ref}
      to="/carrito"
      className={`${styles.bar}${pulse ? ` ${styles.pulse}` : ""}`}>
      ver pedido · {count} · {formatMoney(cart.total)}
    </Link>
  );
}
