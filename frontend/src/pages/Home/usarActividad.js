import { useCallback, useEffect, useState } from "react";
import { getGlobalFeedRequest } from "../../services/feedService";

const CADA_MS = 30000;
const CUANTAS = 3;

// Las últimas reseñas, que se actualizan solas mientras la pestaña se ve.
export default function useActividad() {
  const [estado, setEstado] = useState({ items: [], cargando: true, error: false });

  const cargar = useCallback(async () => {
    try {
      const datos = (await getGlobalFeedRequest({ page: 1, pageSize: CUANTAS }))?.data;
      const items = Array.isArray(datos) ? datos : (datos?.items ?? []);
      setEstado({ items: items.slice(0, CUANTAS), cargando: false, error: false });
    } catch (error) {
      console.error(error);
      // Si ya había reseñas, se quedan: el error solo se muestra sin nada.
      setEstado((actual) => ({ ...actual, cargando: false, error: !actual.items.length }));
    }
  }, []);

  useEffect(() => {
    cargar();
    const reloj = setInterval(() => {
      if (!document.hidden) cargar();
    }, CADA_MS);
    return () => clearInterval(reloj);
  }, [cargar]);

  const recargar = () => {
    setEstado({ items: [], cargando: true, error: false });
    cargar();
  };

  return { ...estado, recargar };
}
