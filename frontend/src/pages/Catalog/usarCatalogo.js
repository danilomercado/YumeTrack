import { useCallback, useEffect, useRef, useState } from "react";

export const POR_TANDA = 20;

const INICIAL = { titulos: [], hayMas: false, cargando: true, error: false };

// Títulos populares de a tandas. `pedir` tiene que ser estable.
export default function useCatalogo(pedir) {
  const [estado, setEstado] = useState(INICIAL);
  const pedido = useRef(0);
  const desde = useRef(0);

  const traer = useCallback(async () => {
    const actual = ++pedido.current;
    setEstado((antes) => ({ ...antes, cargando: true, error: false }));
    try {
      const datos = await pedir(POR_TANDA, desde.current);
      if (actual !== pedido.current) return;
      desde.current += datos.length;
      setEstado((antes) => ({
        titulos: [...antes.titulos, ...datos],
        hayMas: datos.length >= POR_TANDA,
        cargando: false,
        error: false,
      }));
    } catch (error) {
      if (actual !== pedido.current) return;
      console.error("Error cargando el catálogo:", error);
      setEstado((antes) => ({ ...antes, cargando: false, error: true }));
    }
  }, [pedir]);

  useEffect(() => {
    traer();
  }, [traer]);

  return { ...estado, traer };
}
