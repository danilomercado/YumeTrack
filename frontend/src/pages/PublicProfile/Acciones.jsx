import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MenuOpciones from "../../components/ReportMenu/MenuOpciones";
import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../context/ChatContext";
import { useToast } from "../../context/ToastContext";
import { startConversationRequest } from "../../services/chatService";
import { followUserRequest, unfollowUserRequest } from "../../services/followService";

// Seguir, mandar mensaje y el menú de denunciar o bloquear.
const Acciones = ({ perfil, onSeguir }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { openChat } = useChat();
  const { toast } = useToast();
  const [siguiendo, setSiguiendo] = useState(false);
  const [abriendo, setAbriendo] = useState(false);

  const seguir = async () => {
    try {
      setSiguiendo(true);
      await (perfil.isFollowing ? unfollowUserRequest : followUserRequest)(perfil.id);
      onSeguir(!perfil.isFollowing);
    } catch (error) {
      toast(error.message || "No se pudo actualizar el follow.", "error");
    } finally {
      setSiguiendo(false);
    }
  };

  const mensaje = async () => {
    try {
      setAbriendo(true);
      const conversacion = await startConversationRequest(perfil.id);
      openChat({ id: conversacion.id, other: conversacion });
    } catch (error) {
      toast(error.message || "No se pudo abrir el chat.", "error");
    } finally {
      setAbriendo(false);
    }
  };

  return (
    <>
      {isAuthenticated && (
        <>
          <button
            type="button"
            className={`btn fol ${perfil.isFollowing ? "bk" : "wh"}`}
            aria-pressed={perfil.isFollowing}
            disabled={siguiendo}
            onClick={seguir}
          >
            {siguiendo ? "Procesando..." : perfil.isFollowing ? "Siguiendo" : "+ Seguir"}
          </button>
          <button type="button" className="btn bk" disabled={abriendo} onClick={mensaje}>
            {abriendo ? "Abriendo..." : "Mensaje"}
          </button>
        </>
      )}
      <MenuOpciones
        targetType="user"
        targetId={perfil.id}
        userId={perfil.id}
        userName={perfil.userName}
        onBloqueado={() => navigate("/")}
      />
    </>
  );
};

export default Acciones;
