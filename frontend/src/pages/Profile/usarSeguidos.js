import { useRef, useState } from "react";
import { useToast } from "../../context/ToastContext";
import { followUserRequest, unfollowUserRequest } from "../../services/followService";
import { getFollowersRequest, getFollowingRequest } from "../../services/userService";

const LISTAS = {
  seguidores: {
    titulo: "Seguidores",
    pedir: getFollowersRequest,
    fallo: "No se pudieron cargar los seguidores.",
  },
  siguiendo: {
    titulo: "Siguiendo",
    pedir: getFollowingRequest,
    fallo: "No se pudieron cargar los usuarios seguidos.",
  },
};

// El panel de seguidores y seguidos. `onCambio(+1 | -1)` ajusta "Siguiendo".
export default function useSeguidos(onCambio) {
  const { toast } = useToast();
  const [abierto, setAbierto] = useState(false);
  const [cual, setCual] = useState("seguidores");
  const [usuarios, setUsuarios] = useState(null);
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(null);
  const pedido = useRef(0);

  const abrir = async (lista) => {
    const actual = ++pedido.current;
    setCual(lista);
    setAbierto(true);
    setUsuarios(null);
    setError("");
    try {
      const datos = await LISTAS[lista].pedir();
      if (actual === pedido.current) setUsuarios(Array.isArray(datos) ? datos : []);
    } catch (fallo) {
      if (actual === pedido.current) setError(fallo.message || LISTAS[lista].fallo);
    }
  };

  const marcar = (id, isFollowing) =>
    setUsuarios((antes) => antes?.map((u) => (u.id === id ? { ...u, isFollowing } : u)) ?? antes);

  const alternar = async (persona) => {
    if (ocupado) return;
    const antes = persona.isFollowing;
    try {
      setOcupado(persona.id);
      await (antes ? unfollowUserRequest : followUserRequest)(persona.id);
      marcar(persona.id, !antes);
      onCambio(antes ? -1 : 1);
    } catch (fallo) {
      const mensaje = fallo.message || "No se pudo actualizar el follow.";
      const minusculas = mensaje.toLowerCase();
      // El servidor ya estaba en el otro estado: se corrige la pantalla.
      if (minusculas.includes("ya estás siguiendo")) marcar(persona.id, true);
      else if (minusculas.includes("no encontrado") || minusculas.includes("no existe")) {
        marcar(persona.id, false);
      } else toast(mensaje, "error");
    } finally {
      setOcupado(null);
    }
  };

  return {
    abierto,
    titulo: LISTAS[cual].titulo,
    usuarios,
    error,
    ocupado,
    abrir,
    reintentar: () => abrir(cual),
    cerrar: () => setAbierto(false),
    alternar,
  };
}
