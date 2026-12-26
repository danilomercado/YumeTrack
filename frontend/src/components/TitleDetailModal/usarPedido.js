import { useEffect, useRef, useState } from "react";

// Pide una lista y vuelve a pedirla al cambiar `clave`. `datos` es null mientras
// carga; las respuestas viejas se ignoran.
export default function usePedido(pedir, clave) {
  const [estado, setEstado] = useState({ clave, datos: null, error: false });
  const [intento, setIntento] = useState(0);
  const ultimo = useRef(pedir);

  useEffect(() => {
    ultimo.current = pedir;
  });

  useEffect(() => {
    let cancelado = false;

    ultimo
      .current()
      .then((datos) => {
        if (!cancelado) {
          setEstado({ clave, datos: Array.isArray(datos) ? datos : [], error: false });
        }
      })
      .catch(() => {
        if (!cancelado) setEstado({ clave, datos: null, error: true });
      });

    return () => {
      cancelado = true;
    };
  }, [clave, intento]);

  const vigente = estado.clave === clave ? estado : { datos: null, error: false };

  return {
    datos: vigente.datos,
    error: vigente.error,
    recargar: () => {
      setEstado((actual) => ({ ...actual, error: false }));
      setIntento((n) => n + 1);
    },
    cambiar: (con) => setEstado((actual) => ({ ...actual, datos: con(actual.datos ?? []) })),
  };
}
