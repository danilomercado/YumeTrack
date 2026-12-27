import { useCallback, useEffect, useState } from "react";
import { getMyProfileRequest } from "../../services/userService";
import { getUserTitlesRequest } from "../../services/userTitleService";

// El perfil propio y su lista, pedidos juntos.
export default function usePerfil() {
  const [titulos, setTitulos] = useState([]);
  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      setCargando(true);
      setError("");
      const [lista, datos] = await Promise.all([getUserTitlesRequest(), getMyProfileRequest()]);
      setTitulos(Array.isArray(lista) ? lista : []);
      setPerfil(datos);
    } catch (fallo) {
      setError(fallo.message || "No se pudo cargar el perfil.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { titulos, perfil, setPerfil, cargando, error, cargar };
}
