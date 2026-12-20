import { useEffect } from "react";
import { navidadFeatures, syncNavidadFlag } from "./navidadConfig";
import NavidadSideLights from "./NavidadSideLights";
import NavidadLights from "./NavidadLights";
import NavidadSnow from "./NavidadSnow";

// Marca <html data-navidad="..."> antes del primer pintado (los CSS de cada
// sección se decoran solos según el día) y pone las luces de los costados (sin nieve: Lauti la sacó el 19/12; en
// Año Nuevo cae papel picado). En el menú las
// luces van colgadas de la barra fija (ver Menu.jsx); en el resto, arriba.
syncNavidadFlag();

export default function NavidadEffects({ onMenu = false }) {
  useEffect(() => {
    syncNavidadFlag();
  }, []);
  const f = navidadFeatures();
  if (!f.has("lights")) return null;
  return (
    <>
      {f.has("ny") ? <NavidadSnow confetti /> : null}
      {f.has("snow") ? <NavidadSideLights /> : null}
      {onMenu ? null : <NavidadLights />}
    </>
  );
}
