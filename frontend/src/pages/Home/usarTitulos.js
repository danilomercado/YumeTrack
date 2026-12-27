import { useCallback, useEffect, useState } from "react";

const CARGANDO = { titulos: [], cargando: true, error: "" };

// Una lista de títulos con su carga, su error y el reintento. `pedir` tiene que
// ser estable entre dibujados.
export default function useTitulos(pedir, mensaje) {
  const [estado, setEstado] = useState(CARGANDO);

  const cargar = useCallback(async () => {
    setEstado(CARGANDO);
    try {
      setEstado({ titulos: await pedir(), cargando: false, error: "" });
    } catch (error) {
      console.error(mensaje, error);
      setEstado({ titulos: [], cargando: false, error: mensaje });
    }
  }, [pedir, mensaje]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { ...estado, recargar: cargar };
}
