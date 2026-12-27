import { useCallback, useEffect, useRef, useState } from "react";
import { getReviewDetailRequest } from "../../services/feedService";

// Una reseña. `error` trae si vale reintentar (una que no existe, no).
export default function useResena(id) {
  const [resena, setResena] = useState(null);
  const [error, setError] = useState(null);
  const pedido = useRef(0);

  const cargar = useCallback(async () => {
    const actual = ++pedido.current;
    setError(null);
    try {
      const respuesta = await getReviewDetailRequest(id);
      if (actual === pedido.current) setResena(respuesta.data);
    } catch (fallo) {
      if (actual !== pedido.current) return;
      console.error("Error cargando review detail:", fallo);
      setError({ reintentable: fallo.response?.status !== 404 });
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { resena, error, cargar };
}
