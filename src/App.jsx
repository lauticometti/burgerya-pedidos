import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { lazyPage, preloadWhenIdle } from "./utils/lazyPage";
import { useStoreStateVersion } from "./utils/osStoreState";
import ToastHost from "./components/ToastHost/ToastHost";
import TopNotices from "./components/alerts/TopNotices";
import BottomCartBar from "./components/cart/BottomCartBar";
import NavidadEffects from "./components/navidad/NavidadEffects";
import OrderFab from "./components/cart/OrderFab";
import Menu from "./pages/Menu/Menu";
// PROMOS DADAS DE BAJA (2026-08-14). La pagina seguia viva: no habia link en la
// home, pero se llegaba por /envios -> TopNav -> "Promos", o entrando a /promos
// a mano. Cualquiera con la URL podia pedir una promo a precio de promoPrices.
// Para reactivar: descomentar este import, la ruta en <Routes> y el link en
// src/components/TopNav.jsx. El armador (pages/Promos/) queda intacto.
// import Promos from "./pages/Promos/Promos";
import Papas from "./pages/Papas/Papas";
import CheeseburgerDay from "./pages/CheeseburgerDay/CheeseburgerDay";
import SoldOut from "./pages/SoldOut/SoldOut";
import { getArgentinaTimeParts } from "./utils/storeClosedMode";
import {
  CHEESEBURGER_DAY_ENABLED,
  CHEESEBURGER_DAY_DATE,
} from "./pages/CheeseburgerDay/cheeseburgerDayConfig";
import { SOLD_OUT_ENABLED } from "./pages/SoldOut/soldOutConfig";
import DbardoNight from "./components/navidad/DbardoNight";
import useDbardoNight from "./components/navidad/useDbardoNight";

// Carrito, envíos y /trabajo se bajan aparte para que el menú cargue antes.
// El carrito y envíos se bajan solos apenas el menú termina de cargar.
const Carrito = lazyPage(() => import("./pages/Carrito/Carrito"));
const Envios = lazyPage(() => import("./pages/Envios/Envios"));
const Trabajo = lazyPage(() => import("./pages/Trabajo/Trabajo"));
preloadWhenIdle([Carrito, Envios]);

// Para reactivar el sitio: cambiar MAINTENANCE_MODE a false
const MAINTENANCE_MODE = false;

// Dia de la Hamburguesa — para desactivar: cambiar EVENT_MODE_ACTIVE a false
const EVENT_MODE_ACTIVE = false;

// Pantalla de agradecimiento post Final (no es "mantenimiento"): tapa toda
// la web con un mensaje simple. Para reactivarla: ARGENTINA_TAKEOVER_MODE = true.
const ARGENTINA_TAKEOVER_MODE = false;

function EventPage() {
  const block = {
    background: "#1a1a1a",
    border: "1px solid #2a2a2a",
    borderRadius: "12px",
    padding: "1.25rem 1.5rem",
    textAlign: "left",
  };
  const label = {
    fontSize: "0.7rem",
    fontWeight: 700,
    letterSpacing: "0.12em",
    color: "#FFC62A",
    textTransform: "uppercase",
    marginBottom: "0.4rem",
  };
  const title = { fontSize: "1rem", fontWeight: 700, color: "#fff", margin: "0 0 0.2rem" };
  const sub = { fontSize: "0.85rem", color: "#aaa", margin: 0 };

  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        background: "#0f0f0f",
        color: "#fff",
        padding: "2.5rem 1.25rem 3rem",
        fontFamily: "inherit",
        boxSizing: "border-box",
        maxWidth: "480px",
        margin: "0 auto",
        gap: 0,
      }}>

      {/* Logo */}
      <img
        src="/logo.png"
        alt="Burger Ya"
        style={{ width: 64, marginBottom: "2rem" }}
        onError={(e) => { e.target.style.display = "none"; }}
      />

      {/* Titulo evento */}
      <div style={{ marginBottom: "0.75rem" }}>
        <span style={{
          display: "inline-block",
          fontSize: "0.7rem",
          fontWeight: 700,
          letterSpacing: "0.14em",
          color: "#FF3131",
          textTransform: "uppercase",
          marginBottom: "0.6rem",
        }}>
          28 de mayo
        </span>
      </div>
      <h1 style={{
        fontSize: "clamp(1.75rem, 8vw, 2.5rem)",
        fontWeight: 900,
        margin: "0 0 1rem",
        letterSpacing: "-0.02em",
        lineHeight: 1.1,
        textAlign: "center",
        color: "#FFC62A",
      }}>
        HOY ES EL DIA<br />DE LA HAMBURGUESA
      </h1>

      {/* Mensaje principal */}
      <p style={{
        fontSize: "clamp(0.95rem, 4vw, 1.1rem)",
        color: "#ccc",
        margin: "0 0 0.5rem",
        textAlign: "center",
        lineHeight: 1.6,
        maxWidth: 320,
      }}>
        Hoy no tomamos pedidos por la web.
      </p>
      <p style={{
        fontSize: "clamp(1rem, 4.5vw, 1.15rem)",
        fontWeight: 700,
        color: "#fff",
        margin: "0 0 0.35rem",
        textAlign: "center",
      }}>
        Te esperamos en Burger Ya.
      </p>

      {/* Direccion */}
      <p style={{
        fontSize: "0.9rem",
        color: "#FFC62A",
        fontWeight: 600,
        margin: "0 0 2rem",
        textAlign: "center",
        letterSpacing: "0.02em",
      }}>
        Malaspina 1602, Hurlingham
      </p>

      {/* Bloques de horario */}
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "2rem" }}>

        <div style={{ ...block, borderColor: "#FF3131", borderWidth: "1px" }}>
          <p style={{ ...label, color: "#FF3131" }}>Desde las 20 hs</p>
          <p style={title}>Burger Ya x DrinksT6</p>
          <p style={sub}>burgers · tragos · musica · en la esquina</p>
        </div>

      </div>

      {/* CTA principal */}
      <a
        href="https://maps.google.com/?q=Malaspina+1602+Hurlingham+Buenos+Aires"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: "block",
          width: "100%",
          padding: "1rem",
          background: "#FFC62A",
          color: "#0f0f0f",
          fontWeight: 900,
          fontSize: "1rem",
          borderRadius: "8px",
          textDecoration: "none",
          textAlign: "center",
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          marginBottom: "0.75rem",
          boxSizing: "border-box",
        }}>
        VENI AL LOCAL
      </a>


    </div>
  );
}

function ArgentinaTakeoverPage() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f0f0f",
        color: "#fff",
        textAlign: "center",
        padding: "2rem",
        gap: "1.1rem",
        fontFamily: "inherit",
      }}>
      <img
        src="/logo.png"
        alt="Burger Ya"
        style={{ width: 80, marginBottom: "0.25rem" }}
        onError={(e) => {
          e.target.style.display = "none";
        }}
      />
      <span
        style={{
          fontSize: "0.75rem",
          fontWeight: 800,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "#74C9F5",
        }}>
        Gracias, Selección
      </span>
      <h1
        style={{
          fontSize: "clamp(1.75rem, 7vw, 2.5rem)",
          fontWeight: 900,
          margin: 0,
          letterSpacing: "-0.02em",
          lineHeight: 1.1,
        }}>
        VAMOS ARGENTINA
      </h1>
      <div
        style={{
          marginTop: "0.5rem",
          padding: "0.9rem 1.75rem",
          border: "1px solid #74C9F5",
          borderRadius: "12px",
          background: "rgba(116, 201, 245, 0.08)",
        }}>
        <p
          style={{
            margin: 0,
            fontSize: "0.75rem",
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "#74C9F5",
          }}>
          La cocina prende
        </p>
        <p style={{ margin: "0.2rem 0 0", fontSize: "1.4rem", fontWeight: 900 }}>
          21:00 HS
        </p>
      </div>
      <p
        style={{
          margin: "0.25rem 0 0",
          fontSize: "0.9rem",
          color: "#ccc",
          fontWeight: 600,
          letterSpacing: "0.01em",
        }}>
        Delivery a todo Hurlingham
      </p>
    </div>
  );
}

function MaintenancePage() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f0f0f",
        color: "#fff",
        textAlign: "center",
        padding: "2rem",
        gap: "1.25rem",
        fontFamily: "inherit",
      }}>
      <img
        src="/logo.png"
        alt="Burger Ya"
        style={{ width: 80, marginBottom: "0.25rem" }}
        onError={(e) => {
          e.target.style.display = "none";
        }}
      />
      <h1
        style={{
          fontSize: "clamp(1.5rem, 5vw, 2rem)",
          fontWeight: 800,
          margin: 0,
          letterSpacing: "-0.02em",
          lineHeight: 1.2,
        }}>
        Burger Ya vuelve en unas horas
      </h1>
      <p
        style={{
          fontSize: "clamp(0.9rem, 3vw, 1rem)",
          color: "#999",
          margin: 0,
          maxWidth: 340,
          lineHeight: 1.6,
        }}>
        Estamos actualizando el sistema de pedidos.
      </p>
    </div>
  );
}

// /dbadmin BLOQUEADO (03/12/2026): solo guardaba cupones en el navegador de
// quien lo usaba y ningún cliente los veía (los cupones reales están en
// utils/coupons.js). La ruta redirige al inicio. El código sigue en
// pages/Admin/Admin.jsx: para volver atrás, importar Admin y usar <Admin />
// acá (y cargar VITE_DBADMIN_PASSWORD en Vercel: sin ella no deja entrar).
const DBADMIN_ROUTE_ELEMENT = <Navigate to="/" replace />;

export default function App() {
  // Stock del OS: cuando llega, se vuelve a dibujar (ver utils/osStoreState.js).
  useStoreStateVersion();
  const { pathname } = useLocation();
  const dbardoNight = useDbardoNight();
  // Búsqueda de planchero: se ve aunque el local esté cerrado o sold out, y sin carrito ni botón de WhatsApp.
  if (/^\/trabajo\/?$/.test(pathname)) return <Trabajo />;
  // 24 y 31 de 20 a 00: la web manda a D BARDO (ver navidad/navidadConfig.js).
  if (dbardoNight) return <DbardoNight />;
  // Sold out: tapa toda la web con el aviso.
  // Para desactivar: SOLD_OUT_ENABLED = false en pages/SoldOut/soldOutConfig.js.
  if (SOLD_OUT_ENABLED) {
    return (
      <Routes>
        <Route path="/dbadmin" element={DBADMIN_ROUTE_ELEMENT} />
        <Route path="*" element={<SoldOut />} />
      </Routes>
    );
  }

  if (ARGENTINA_TAKEOVER_MODE) return <ArgentinaTakeoverPage />;
  if (MAINTENANCE_MODE) return <MaintenancePage />;
  if (EVENT_MODE_ACTIVE) return <EventPage />;

  // Cheeseburger Day: se activa SOLO si el flag está prendido Y la fecha de
  // hoy (America/Argentina/Buenos_Aires) coincide. Así, aunque nos olvidemos
  // de apagar el flag mañana, el menú normal vuelve solo.
  // Para desactivar ya mismo: CHEESEBURGER_DAY_ENABLED = false en
  // pages/CheeseburgerDay/cheeseburgerDayConfig.js.
  const isCheeseburgerDayActive =
    CHEESEBURGER_DAY_ENABLED &&
    getArgentinaTimeParts().dateKey === CHEESEBURGER_DAY_DATE;

  return (
    <>
      <ToastHost />
      <NavidadEffects onMenu={pathname === "/" && !isCheeseburgerDayActive} />
      <TopNotices />
      <Routes>
        <Route path="/dbadmin" element={DBADMIN_ROUTE_ELEMENT} />

        {isCheeseburgerDayActive ? (
          <Route path="*" element={<CheeseburgerDay />} />
        ) : (
          <>
            {/* Rutas normales (solo si no estamos en Cheeseburger Day) */}
            <Route path="/" element={<Menu />} />
            {/* PROMOS DADAS DE BAJA (2026-08-14) — ver comentario del import arriba.
                Sin esta ruta, /promos cae en el 404 y no se puede pedir ninguna promo. */}
            {/* <Route path="/promos" element={<Promos />} /> */}
            <Route path="/carrito" element={<Carrito />} />
            {/* La vieja página de combos ahora es una sección del inicio. */}
            <Route path="/combos" element={<Navigate to="/" replace />} />
            <Route path="/papas" element={<Papas />} />
            <Route path="/envios" element={<Envios />} />
          </>
        )}
      </Routes>
      {!isCheeseburgerDayActive && <BottomCartBar />}
      {!isCheeseburgerDayActive && <OrderFab />}
    </>
  );
}
