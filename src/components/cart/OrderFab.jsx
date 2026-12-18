import { useLocation } from "react-router-dom";
import useModalOpen from "../../hooks/useModalOpen";
import { readCurrentOrder } from "../../utils/currentOrder";
import { trackingUrl } from "../../utils/osCheckout";
import styles from "./OrderFab.module.css";

// Botón "Mi pedido": aparece solo si hay un pedido en curso (guardado en el
// celular) y lleva a su seguimiento. Se apoya sobre la barra "ver pedido".
export default function OrderFab() {
  const { pathname } = useLocation(); // vuelve a leer el pedido al cambiar de página
  const modalOpen = useModalOpen();
  const order = readCurrentOrder();
  if (!order || modalOpen || pathname.startsWith("/carrito") || pathname.startsWith("/dbadmin")) {
    return null;
  }
  return (
    <a className={styles.fab} href={trackingUrl(order.token)} aria-label={`Seguir mi pedido #${order.number}`}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="6" cy="17" r="2.8" />
        <circle cx="18" cy="17" r="2.8" />
        <path d="M8.8 17h5.4l2.3-6.5h-6.2L8.8 14M16.5 10.5 15.3 6h2.7M18 17l-2-6.3" />
      </svg>
      <span>Mi pedido</span>
    </a>
  );
}
