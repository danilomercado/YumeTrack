import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getTitleDetailRequest } from "../../services/titleService";
import { createUserTitleRequest, USER_TITLE_STATUS } from "../../services/userTitleService";

// Conexión con la ficha: `abrirFicha` es estable y `ficha` son las props de
// TitleDetailModal.
export default function useFicha() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [elegido, setElegido] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [cargando, setCargando] = useState(false);

  const abrirFicha = useCallback(async (titulo) => {
    try {
      setElegido(titulo);
      setDetalle(null);
      setCargando(true);
      setDetalle(await getTitleDetailRequest(titulo.id, titulo.mediaType));
    } catch (error) {
      console.error("Error cargando detalle:", error);
    } finally {
      setCargando(false);
    }
  }, []);

  const cerrar = useCallback(() => {
    setElegido(null);
    setDetalle(null);
  }, []);

  const agregar = async (titulo, opciones = {}) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    await createUserTitleRequest({
      kitsuId: titulo.id,
      mediaType: titulo.mediaType?.toLowerCase() || "anime",
      status: opciones.status ?? USER_TITLE_STATUS.PLANNED,
      isFavorite: opciones.isFavorite ?? false,
    });
  };

  return {
    abrirFicha,
    ficha: {
      isOpen: Boolean(elegido),
      onClose: cerrar,
      title: detalle || elegido,
      isLoading: cargando,
      onAdd: agregar,
    },
  };
}
