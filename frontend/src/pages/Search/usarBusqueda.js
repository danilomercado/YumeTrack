import { useEffect, useRef, useState } from "react";
import { searchUsersRequest } from "../../services/publicService";
import { searchTitlesRequest } from "../../services/searchService";

const ESPERA_MS = 500;
const VACIO = { clave: "", titulos: [], usuarios: [], error: "" };

const lista = (dato) => (Array.isArray(dato) ? dato : []);

// Busca títulos y personas mientras se escribe. Cada cambio cancela el pedido
// anterior, así una respuesta vieja no pisa a la nueva.
export default function useBusqueda(consulta) {
  const texto = consulta.trim();
  const [estado, setEstado] = useState(VACIO);
  const [intento, setIntento] = useState(0);
  const sinEsperar = useRef(false);
  const clave = `${intento} ${texto}`;

  useEffect(() => {
    if (!texto) {
      setEstado(VACIO);
      return undefined;
    }

    const control = new AbortController();
    const espera = sinEsperar.current ? 0 : ESPERA_MS;
    sinEsperar.current = false;

    const reloj = setTimeout(async () => {
      const signal = control.signal;
      try {
        const [titulos, usuarios] = await Promise.all([
          searchTitlesRequest(texto, { signal }),
          searchUsersRequest(texto, { signal }),
        ]);
        if (signal.aborted) return;
        setEstado({ clave, titulos: lista(titulos), usuarios: lista(usuarios), error: "" });
      } catch (fallo) {
        if (signal.aborted) return;
        const error = fallo.message || "No se pudo realizar la búsqueda.";
        setEstado({ ...VACIO, clave, error });
      }
    }, espera);

    return () => {
      clearTimeout(reloj);
      control.abort();
    };
  }, [texto, clave]);

  const vigente = texto ? estado : VACIO;

  return {
    titulos: vigente.titulos,
    usuarios: vigente.usuarios,
    cargando: Boolean(texto) && estado.clave !== clave,
    error: estado.clave === clave ? vigente.error : "",
    buscarYa: () => {
      sinEsperar.current = true;
      setIntento((n) => n + 1);
    },
  };
}
