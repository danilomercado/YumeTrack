import { useCallback, useRef, useState } from "react";
import { getTitleDetailRequest } from "../../services/titleService";
import { createUserTitleRequest, USER_TITLE_STATUS } from "../../services/userTitleService";

const agregar = (titulo, opciones = {}) =>
  createUserTitleRequest({
    kitsuId: titulo.id,
    mediaType: titulo.mediaType?.toLowerCase() || "anime",
    status: opciones.status ?? USER_TITLE_STATUS.PLANNED,
    isFavorite: opciones.isFavorite ?? false,
  });

// Conexión con la ficha: `abrirFicha(titulo, elementoTocado)` es estable y
// `ficha` son las props de TitleDetailModal. Sin elemento abre sin vuelo.
export default function useFicha() {
  const [elegido, setElegido] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(false);
  const pedido = useRef(0);

  const pedir = useCallback(async (titulo) => {
    const actual = ++pedido.current;
    setDetalle(null);
    setError(false);
    setCargando(true);
    try {
      const dato = await getTitleDetailRequest(titulo.id, titulo.mediaType);
      if (actual === pedido.current) setDetalle(dato);
    } catch (fallo) {
      console.error("Error cargando detalle:", fallo);
      if (actual === pedido.current) setError(true);
    } finally {
      if (actual === pedido.current) setCargando(false);
    }
  }, []);

  const abrirFicha = useCallback(
    (titulo, origen = null) => {
      setElegido({ titulo, origen });
      pedir(titulo);
    },
    [pedir],
  );

  const cerrar = useCallback(() => {
    pedido.current += 1;
    setElegido(null);
    setDetalle(null);
  }, []);

  return {
    abrirFicha,
    ficha: {
      isOpen: Boolean(elegido),
      onClose: cerrar,
      // El detalle llega con "anime" y las listas con "Anime": si cambiara, la
      // ficha se montaría de nuevo y se perdería lo elegido.
      title: detalle ? { ...detalle, mediaType: elegido.titulo.mediaType } : elegido?.titulo,
      origin: elegido?.origen,
      isLoading: cargando,
      error,
      onRetry: () => pedir(elegido.titulo),
      onAdd: agregar,
    },
  };
}
