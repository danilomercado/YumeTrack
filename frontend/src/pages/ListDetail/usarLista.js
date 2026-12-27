import { useCallback, useEffect, useRef, useState } from "react";
import { getListRequest } from "../../services/communityService";

// Una lista por su enlace. `error` trae el texto y si vale reintentar.
export default function useLista(token) {
  const [lista, setLista] = useState(null);
  const [error, setError] = useState(null);
  const pedido = useRef(0);

  const cargar = useCallback(async () => {
    const actual = ++pedido.current;
    setError(null);
    try {
      const datos = await getListRequest(token);
      if (actual === pedido.current) setLista(datos);
    } catch (fallo) {
      if (actual !== pedido.current) return;
      setError({
        texto: fallo.message || "No se pudo cargar la lista.",
        reintentable: fallo.response?.status !== 404,
      });
    }
  }, [token]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { lista, setLista, error, cargar };
}
