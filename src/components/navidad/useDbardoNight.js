import { useEffect, useState } from "react";
import { isDbardoNight, isDbardoNightDay } from "./navidadConfig";

// Se prende sola a las 20 del 24 y del 31 aunque la web ya esté abierta.
export default function useDbardoNight() {
  const [on, setOn] = useState(() => isDbardoNight());
  useEffect(() => {
    if (!isDbardoNightDay()) return undefined;
    const id = setInterval(() => setOn(isDbardoNight()), 30000);
    return () => clearInterval(id);
  }, []);
  return on;
}

