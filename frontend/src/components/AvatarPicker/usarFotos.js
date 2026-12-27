import { useEffect, useState } from "react";
import { searchTitlesRequest } from "../../services/searchService";
import {
  getTitleCharactersRequest,
  getTrendingTitlesRequest,
} from "../../services/titleService";

// Los dos pasos del selector: títulos (populares o buscados) y sus personajes.
export default function useFotos(isOpen) {
  const [query, setQuery] = useState("");
  const [titulos, setTitulos] = useState(null);
  const [titulo, setTitulo] = useState(null);
  const [personajes, setPersonajes] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const control = new AbortController();
    const texto = query.trim();
    const busca = texto.length >= 2;
    setTitulos(null);

    const reloj = setTimeout(
      async () => {
        try {
          const datos = busca
            ? await searchTitlesRequest(texto, { signal: control.signal })
            : await getTrendingTitlesRequest(18);
          if (!control.signal.aborted) setTitulos(Array.isArray(datos) ? datos : []);
        } catch {
          if (!control.signal.aborted) setTitulos([]);
        }
      },
      busca ? 300 : 0,
    );

    return () => {
      clearTimeout(reloj);
      control.abort();
    };
  }, [isOpen, query]);

  useEffect(() => {
    if (!titulo) return undefined;

    let cancelado = false;
    setPersonajes(null);

    getTitleCharactersRequest(titulo.id, titulo.mediaType)
      .then((datos) => {
        if (!cancelado) setPersonajes(Array.isArray(datos) ? datos : []);
      })
      .catch(() => {
        if (!cancelado) setPersonajes([]);
      });

    return () => {
      cancelado = true;
    };
  }, [titulo]);

  return { query, setQuery, titulos, titulo, setTitulo, personajes };
}
