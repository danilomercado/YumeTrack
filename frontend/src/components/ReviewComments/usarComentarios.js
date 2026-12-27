import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import {
  createCommentRequest,
  deleteCommentRequest,
  getCommentsRequest,
  reactToCommentRequest,
} from "../../services/commentsService";
import reaccionar from "./reaccionar";

// Comentarios de una reseña. `enviar` y `borrar` avisan con `true` si salió bien.
export default function useComentarios(userTitleId) {
  const { toast } = useToast();
  const [comentarios, setComentarios] = useState(null);
  const [error, setError] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const respuesta = await getCommentsRequest(userTitleId);
      setComentarios(respuesta.data);
    } catch (fallo) {
      console.error("Error cargando comentarios:", fallo);
      setError(true);
    }
  }, [userTitleId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const enviar = async (texto, padre) => {
    try {
      setEnviando(true);
      await createCommentRequest(userTitleId, texto, padre);
      await cargar();
      return true;
    } catch (fallo) {
      toast(fallo.message || "No se pudo comentar", "error");
      return false;
    } finally {
      setEnviando(false);
    }
  };

  const borrar = async (id) => {
    try {
      await deleteCommentRequest(userTitleId, id);
      await cargar();
      return true;
    } catch (fallo) {
      toast(fallo.message || "No se pudo eliminar", "error");
      return false;
    }
  };

  // Se ve al toque; si el servidor lo rechaza, se vuelve a lo que tiene.
  const reaccion = async (id, key) => {
    setComentarios((lista) => lista.map((c) => (c.id === id ? reaccionar(c, key) : c)));
    try {
      await reactToCommentRequest(userTitleId, id, key);
    } catch (fallo) {
      toast(fallo.message || "No se pudo reaccionar", "error");
      cargar();
    }
  };

  const ocultarDe = (userId) =>
    setComentarios((lista) => lista.filter((c) => c.userId !== userId));

  return { comentarios, error, enviando, cargar, enviar, borrar, reaccion, ocultarDe };
}
