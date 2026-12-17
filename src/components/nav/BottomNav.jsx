import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../../store/useCart";
import useModalOpen from "../../hooks/useModalOpen";
import { readCurrentOrder } from "../../utils/currentOrder";
import { trackingUrl } from "../../utils/osCheckout";
import { toast } from "../../utils/toast";
import usePulse from "../../hooks/usePulse";
import styles from "./BottomNav.module.css";

// Barra de navegación inferior, solo en celular (el CSS la oculta en pantallas
// anchas). No aparece en el carrito/checkout ni con un popup abierto. Publica su
// alto en --bottom-nav-h: la página deja ese espacio y "ver pedido" se apoya encima.
export const MENU_ANCHOR = "menu-burgers";

function scrollToMenu() {
  let tries = 0;
  const go = () => {
    const el = document.getElementById(MENU_ANCHOR);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else if (tries++ < 30) window.requestAnimationFrame(go);
  };
  go();
}

// En "/" el ícono activo sigue al scroll: arriba la portada, desde las burgers el menú.
function usePastMenu(enabled) {
  const [past, setPast] = React.useState(false);
  React.useEffect(() => {
    if (!enabled) return undefined;
    let frame = 0;
    const check = () => {
      frame = 0;
      const el = document.getElementById(MENU_ANCHOR);
      setPast(!!el && el.getBoundingClientRect().top < window.innerHeight * 0.5);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [enabled]);
  return enabled && past;
}

const icons = {
  inicio: (filled) => (
    <path
      d="M3.5 10.2 12 3.5l8.5 6.7V19.5a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"
      fill={filled ? "currentColor" : "none"}
    />
  ),
  menu: (filled) => (
    <>
      <path d="M4 10.5a8 6.5 0 0 1 16 0z" fill={filled ? "currentColor" : "none"} />
      <path d="M3 14h18" strokeWidth={filled ? 3 : 1.8} />
      <path d="M4.5 17.5h15v.5a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 18z" fill={filled ? "currentColor" : "none"} />
    </>
  ),
  carrito: (filled) => (
    <>
      <path d="M5.5 8h13l-1 12.5h-11z" fill={filled ? "currentColor" : "none"} />
      <path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
    </>
  ),
  pedido: (filled) => (
    <>
      <circle cx="6" cy="17" r="2.8" fill={filled ? "currentColor" : "none"} />
      <circle cx="18" cy="17" r="2.8" fill={filled ? "currentColor" : "none"} />
      <path d="M8.8 17h5.4l2.3-6.5h-6.2L8.8 14" />
      <path d="M16.5 10.5 15.3 6h2.7M18 17l-2-6.3" />
    </>
  ),
};

function Icon({ name, filled }) {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      {icons[name](filled)}
    </svg>
  );
}

export default function BottomNav() {
  const cart = useCart();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const modalOpen = useModalOpen();
  const ref = React.useRef(null);
  const onHome = pathname === "/";
  const pastMenu = usePastMenu(onHome);
  const count = cart.items.reduce((sum, item) => sum + (item.qty ?? 1), 0);
  const pulse = usePulse(count);
  const hiddenRoute = pathname.startsWith("/carrito") || pathname.startsWith("/dbadmin");
  const visible = !hiddenRoute && !modalOpen;

  React.useLayoutEffect(() => {
    const root = document.documentElement;
    const el = ref.current;
    if (!visible || !el) {
      root.style.removeProperty("--bottom-nav-h");
      return undefined;
    }
    // En pantallas anchas está oculta: offsetHeight da 0 y no reserva espacio.
    const write = () => root.style.setProperty("--bottom-nav-h", `${el.offsetHeight}px`);
    write();
    window.addEventListener("resize", write);
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(write);
    ro?.observe(el);
    return () => {
      window.removeEventListener("resize", write);
      ro?.disconnect();
      root.style.removeProperty("--bottom-nav-h");
    };
  }, [visible]);

  if (!visible) return null;

  const active = onHome ? (pastMenu ? "menu" : "inicio") : pathname.startsWith("/papas") ? "menu" : null;

  const goHome = (e) => {
    if (onHome) e.preventDefault();
    window.scrollTo({ top: 0, behavior: onHome ? "smooth" : "auto" });
  };
  const goMenu = (e) => {
    e.preventDefault();
    if (!onHome) navigate("/");
    scrollToMenu();
  };
  const goOrder = (e) => {
    const order = readCurrentOrder();
    if (order) return; // el href ya apunta al seguimiento
    e.preventDefault();
    toast.show("No tenés un pedido en curso", {
      subtitle: "Cuando pidas, lo seguís desde acá.",
    });
  };
  const order = readCurrentOrder();

  return (
    <nav ref={ref} className={styles.nav} aria-label="Navegación principal">
      <Link to="/" onClick={goHome} className={styles.item} aria-current={active === "inicio" ? "page" : undefined}>
        <Icon name="inicio" filled={active === "inicio"} />
        <span>Inicio</span>
      </Link>
      <a href="/" onClick={goMenu} className={styles.item} aria-current={active === "menu" ? "page" : undefined}>
        <Icon name="menu" filled={active === "menu"} />
        <span>Menú</span>
      </a>
      <Link to="/carrito" className={styles.item} aria-label={`Carrito, ${count} ${count === 1 ? "producto" : "productos"}`}>
        <span className={styles.iconWrap}>
          <Icon name="carrito" filled={false} />
          {count > 0 ? <span className={`${styles.badge}${pulse ? ` ${styles.pulse}` : ""}`}>{count > 99 ? "99+" : count}</span> : null}
        </span>
        <span>Carrito</span>
      </Link>
      <a href={order ? trackingUrl(order.token) : "#"} onClick={goOrder} className={styles.item}>
        <Icon name="pedido" filled={false} />
        <span>Mi pedido</span>
      </a>
    </nav>
  );
}
