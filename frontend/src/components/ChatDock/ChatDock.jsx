import ChatPanel from "../ChatPanel/ChatPanel";
import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../context/ChatContext";
import { Globo } from "../../diseno/iconos";
import useSalida from "../../diseno/usarSalida";

// Botón flotante abajo a la derecha que abre la ventana de chat.
const ChatDock = () => {
  const { isAuthenticated } = useAuth();
  const { unreadCount, panelOpen, openChat, closeChat } = useChat();
  const montado = useSalida(panelOpen);

  if (!isAuthenticated) return null;

  return (
    <>
      {montado && <ChatPanel abierto={panelOpen} />}

      <div className="yt">
        <button
          type="button"
          className="dock"
          onClick={() => (panelOpen ? closeChat() : openChat())}
          aria-label={
            unreadCount > 0 ? `Abrir chat, ${unreadCount} sin leer` : "Abrir chat"
          }
          aria-expanded={panelOpen}
        >
          <Globo tamano={26} />
          {!panelOpen && unreadCount > 0 && (
            <em>{unreadCount > 99 ? "99+" : unreadCount}</em>
          )}
        </button>
      </div>
    </>
  );
};

export default ChatDock;
