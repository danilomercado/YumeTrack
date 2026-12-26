import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import {
  deleteUserTitleRequest,
  getUserTitlesRequest,
  updateUserTitleRequest,
} from "../../services/userTitleService";
import { aGuardar } from "./cambios";

// La lista propia: lo que se ve (con lo editado) y lo último guardado.
export default function useMiLista() {
  const { toast } = useToast();
  const [filas, setFilas] = useState([]);
  const [guardadas, setGuardadas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState({});
  const [eliminando, setEliminando] = useState({});

  const cargar = useCallback(async () => {
    try {
      setCargando(true);
      setError("");
      const datos = await getUserTitlesRequest();
      const lista = Array.isArray(datos) ? datos : [];
      setFilas(lista);
      setGuardadas(lista);
    } catch (fallo) {
      setError(fallo.message || "No se pudo cargar tu lista.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const cambiar = (id, campo, valor) =>
    setFilas((antes) =>
      antes.map((fila) => (fila.id === id ? { ...fila, [campo]: valor } : fila)),
    );

  const guardar = async (fila) => {
    const datos = aGuardar(fila);
    try {
      setGuardando((antes) => ({ ...antes, [fila.id]: true }));
      await updateUserTitleRequest(fila.id, datos);
      setGuardadas((antes) =>
        antes.map((otra) => (otra.id === fila.id ? { ...otra, ...datos } : otra)),
      );
      toast("Título actualizado correctamente.");
      return true;
    } catch (fallo) {
      toast(fallo.message || "No se pudo actualizar el título.", "error");
      return false;
    } finally {
      setGuardando((antes) => ({ ...antes, [fila.id]: false }));
    }
  };

  const eliminar = async (id) => {
    try {
      setEliminando((antes) => ({ ...antes, [id]: true }));
      await deleteUserTitleRequest(id);
      setFilas((antes) => antes.filter((fila) => fila.id !== id));
      setGuardadas((antes) => antes.filter((fila) => fila.id !== id));
      toast("Título eliminado correctamente.");
      return true;
    } catch (fallo) {
      toast(fallo.message || "No se pudo eliminar el título.", "error");
      return false;
    } finally {
      setEliminando((antes) => ({ ...antes, [id]: false }));
    }
  };

  return {
    filas,
    guardadas,
    cargando,
    error,
    guardando,
    eliminando,
    cargar,
    cambiar,
    guardar,
    eliminar,
  };
}
