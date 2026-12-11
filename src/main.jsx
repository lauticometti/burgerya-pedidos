import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { CartProvider } from "./store/CartProvider.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-900.css";
import "./styles/global.css";
import { startOsStoreStatePolling } from "./utils/osStoreState";

// Checkout contra el OS (si está prendido): el stock viene del OS. No frena el render.
startOsStoreStatePolling();

const baseUrl = import.meta.env.BASE_URL;
const basename = baseUrl === "/" ? "/" : baseUrl.replace(/\/$/, "");

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter basename={basename}>
        <CartProvider>
          <App />
        </CartProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>,
);

