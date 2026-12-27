import { useCallback, useEffect, useRef, useState } from "react";
import { getPublicProfileRequest } from "../../services/publicService";

// Perfil ajeno. `error` es vacío cuando la persona no existe.
export default function usePerfilPublico(username, saltear) {
  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const pedido = useRef(0);

  const cargar = useCallback(async () => {
    const actual = ++pedido.current;
    try {
      setCargando(true);
      setError("");
      const datos = await getPublicProfileRequest(username);
      if (actual === pedido.current) setPerfil(datos);
    } catch (fallo) {
      if (actual !== pedido.current) return;
      setPerfil(null);
      if (fallo.response?.status !== 404) {
        setError(fallo.message || "No se pudo cargar el perfil.");
      }
    } finally {
      if (actual === pedido.current) setCargando(false);
    }
  }, [username]);

  useEffect(() => {
    if (!saltear) cargar();
  }, [cargar, saltear]);

  return { perfil, setPerfil, cargando, error, cargar };
}
