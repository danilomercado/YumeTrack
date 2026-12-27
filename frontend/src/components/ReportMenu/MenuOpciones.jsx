import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Puntos } from "../../diseno/iconos";
import Panel from "../../diseno/Panel";
import { followUserRequest, unfollowUserRequest } from "../../services/followService";
import { blockUserRequest } from "../../services/socialService";
import ModalDenuncia from "./ModalDenuncia";

// Tres puntos sobre algo ajeno: denunciarlo o bloquear a la persona. Con
// `conSeguir`, además permite seguirla.
// targetType: "review" | "comment" | "user"
const MenuOpciones = ({
  targetType,
  targetId,
  userId,
  userName,
  conSeguir = false,
  siguiendoInicial = false,
  onBloqueado,
}) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [abierto, setAbierto] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [denunciando, setDenunciando] = useState(false);
  const [siguiendo, setSiguiendo] = useState(Boolean(siguiendoInicial));
  const [ocupado, setOcupado] = useState(false);
  const nombre = userName || "Usuario";

  const abrir = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    setConfirmando(false);
    setAbierto(true);
  };

  const cerrar = () => setAbierto(false);

  const seguir = async () => {
    const antes = siguiendo;
    setSiguiendo(!antes);
    setOcupado(true);
    try {
      if (antes) {
        await unfollowUserRequest(userId);
      } else {
        await followUserRequest(userId);
        toast(`Ahora seguís a ${nombre}`);
      }
    } catch (error) {
      setSiguiendo(antes);
      toast(error.message || "No se pudo actualizar el seguimiento", "error");
    } finally {
      setOcupado(false);
    }
  };

  const bloquear = async () => {
    setOcupado(true);
    try {
      await blockUserRequest(userId);
      toast(`Bloqueaste a ${nombre}`);
      cerrar();
      onBloqueado();
    } catch (error) {
      toast(error.message || "No se pudo bloquear", "error");
    } finally {
      setOcupado(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="ib"
        aria-label="Más opciones"
        aria-expanded={abierto}
        onClick={abrir}
      >
        <Puntos trazo={3} />
      </button>

      <Panel abierto={abierto} variante="segs" titulo="Más opciones" onCerrar={cerrar}>
        {confirmando ? (
          <div className="usl">
            <p>
              ¿Bloquear a {nombre}? No van a ver el contenido del otro y se corta el
              seguimiento.
            </p>
            <button type="button" className="btn red" disabled={ocupado} onClick={bloquear}>
              Bloquear
            </button>
            <button type="button" className="btn gl" onClick={() => setConfirmando(false)}>
              Cancelar
            </button>
          </div>
        ) : (
          <div className="usl">
            {conSeguir && userId && (
              <button type="button" className="btn gl" disabled={ocupado} onClick={seguir}>
                {siguiendo ? `Dejar de seguir a ${nombre}` : `Seguir a ${nombre}`}
              </button>
            )}
            <button
              type="button"
              className="btn gl"
              onClick={() => {
                cerrar();
                setDenunciando(true);
              }}
            >
              Denunciar
            </button>
            {userId && (
              <button type="button" className="btn gl" onClick={() => setConfirmando(true)}>
                Bloquear a {nombre}
              </button>
            )}
          </div>
        )}
      </Panel>

      {denunciando && (
        <ModalDenuncia
          targetType={targetType}
          targetId={targetId}
          onCerrar={() => setDenunciando(false)}
        />
      )}
    </>
  );
};

export default MenuOpciones;
