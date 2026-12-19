import { useEffect } from "react";
import { isNavidadActive, syncNavidadFlag } from "./navidadConfig";
import NavidadLights from "./NavidadLights";
import NavidadSnow from "./NavidadSnow";

// Marca <html data-navidad> antes del primer pintado (los CSS de cada sección
// se decoran solos con eso) y pone la nieve en toda la web. En el menú las
// luces van colgadas de la barra fija (ver Menu.jsx); en el resto, arriba.
syncNavidadFlag();

export default function NavidadEffects({ onMenu = false }) {
  useEffect(() => {
    syncNavidadFlag();
  }, []);
  if (!isNavidadActive()) return null;
  return (
    <>
      <NavidadSnow />
      {onMenu ? null : <NavidadLights />}
    </>
  );
}
