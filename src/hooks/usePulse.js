import React from "react";

// true durante un instante cada vez que `value` aumenta (agregaste algo).
// Sirve para dar un pulso corto a la píldora y a la barra del carrito.
export default function usePulse(value, ms = 450) {
  const prev = React.useRef(value);
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    const grew = value > prev.current;
    prev.current = value;
    if (!grew) return undefined;
    setOn(true);
    const t = setTimeout(() => setOn(false), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return on;
}
