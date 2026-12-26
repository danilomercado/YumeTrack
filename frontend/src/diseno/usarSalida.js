import { useEffect, useState } from "react";

// Lo que dura la salida de un panel en yume.css.
const SALIDA_PANEL_MS = 170;

// Mantiene algo montado mientras dura su animación de salida.
export default function useSalida(abierto, ms = SALIDA_PANEL_MS) {
  const [montado, setMontado] = useState(abierto);
  if (abierto && !montado) setMontado(true);

  useEffect(() => {
    if (abierto || !montado) return undefined;
    const reloj = setTimeout(() => setMontado(false), ms);
    return () => clearTimeout(reloj);
  }, [abierto, montado, ms]);

  return abierto || montado;
}
