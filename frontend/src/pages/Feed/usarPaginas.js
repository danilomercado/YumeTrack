import { useCallback, useEffect, useRef, useState } from "react";

const INICIAL = { items: [], pagina: 0, hayMas: false, cargando: true, error: false };

// Trae de a una página y las va sumando. `pedir` tiene que ser estable.
export default function usePaginas(pedir) {
  const [estado, setEstado] = useState(INICIAL);
  const pedido = useRef(0);

  const traer = useCallback(
    async (numero) => {
      const actual = ++pedido.current;
      setEstado((antes) => ({ ...antes, cargando: true, error: false }));
      try {
        const { items, hayMas } = await pedir(numero);
        if (actual !== pedido.current) return;
        setEstado((antes) => ({
          items: numero === 1 ? items : [...antes.items, ...items],
          pagina: numero,
          hayMas,
          cargando: false,
          error: false,
        }));
      } catch (error) {
        if (actual !== pedido.current) return;
        console.error("Error cargando feed:", error);
        setEstado((antes) => ({ ...antes, cargando: false, error: true }));
      }
    },
    [pedir],
  );

  useEffect(() => {
    traer(1);
  }, [traer]);

  return { ...estado, seguir: () => traer(estado.pagina + 1) };
}
