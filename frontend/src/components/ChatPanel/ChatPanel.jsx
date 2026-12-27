import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import NewChatPanel from "../NewChatPanel/NewChatPanel";
import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../context/ChatContext";
import { useToast } from "../../context/ToastContext";
import Cara from "../../diseno/Cara";
import Panel from "../../diseno/Panel";
import {
  getConversationsRequest,
  getMessagesRequest,
  markConversationReadRequest,
  sendMessageRequest,
} from "../../services/chatService";
import { formatRelativeTime } from "../../utils/formatRelativeTime";

const formatTime = (value) =>
  new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const ConversationList = ({ conversations, loading, onSelect }) => {
  if (loading) {
    return (
      <div className="cargas" role="status" aria-label="Cargando">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="carga" />
        ))}
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <p className="vac">
        Todavía no tenés conversaciones. Tocá <b>Nuevo</b> para escribirle a
        alguien.
      </p>
    );
  }

  return (
    <ul className="nl">
      {conversations.map((conversation) => (
        <li key={conversation.id}>
          <button type="button" onClick={() => onSelect(conversation)}>
            <Cara
              nombre={conversation.otherUserName}
              src={conversation.otherAvatarUrl}
            />
            <span>
              <b>{conversation.otherUserName}</b>
              <span>
                {conversation.lastMessageIsMine && "Vos: "}
                {conversation.lastMessage}
              </span>
              {conversation.lastMessageAt && (
                <small>{formatRelativeTime(conversation.lastMessageAt)}</small>
              )}
            </span>
            {conversation.unreadCount > 0 && (
              <em role="img" aria-label={`${conversation.unreadCount} sin leer`} />
            )}
          </button>
        </li>
      ))}
    </ul>
  );
};

// Ventana de chat: lista de conversaciones y, al elegir una, el hilo de mensajes.
// Sale desde el botón flotante; `abierto` en false anima la salida.
const ChatPanel = ({ abierto }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const {
    subscribe,
    setActiveConversation,
    refreshUnread,
    panelTarget,
    closeChat,
  } = useChat();

  const [activeId, setActiveId] = useState(panelTarget?.id ?? null);
  const [hint, setHint] = useState(panelTarget?.other ?? null);
  const [conversations, setConversations] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [newChatOpen, setNewChatOpen] = useState(false);

  const scrollRef = useRef(null);
  const scrollMode = useRef("bottom");
  const previousHeight = useRef(0);

  // Abrir el chat desde una notificación o un perfil lleva directo a esa conversación.
  useEffect(() => {
    // Al cerrar se borra el destino: la vista no cambia mientras el panel sale.
    if (!abierto) return;
    setActiveId(panelTarget?.id ?? null);
    setHint(panelTarget?.other ?? null);
    setNewChatOpen(false);
  }, [abierto, panelTarget]);

  const isMine = useCallback(
    (message) =>
      message.senderId === user?.id || message.senderUserName === user?.userName,
    [user],
  );

  const loadConversations = useCallback(async () => {
    try {
      setConversations(await getConversationsRequest());
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const conversationsRef = useRef([]);

  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  // Sube la conversación al tope con su último mensaje; si es nueva, recarga la lista.
  const bumpConversation = useCallback(
    (message, mine) => {
      if (!conversationsRef.current.some((item) => item.id === message.conversationId)) {
        loadConversations();
        return;
      }

      setConversations((list) => {
        const existing = list.find((item) => item.id === message.conversationId);
        if (!existing) return list;

        return [
          {
            ...existing,
            lastMessage: message.content,
            lastMessageAt: message.createdAt,
            lastMessageIsMine: mine,
            unreadCount:
              mine || message.conversationId === activeId
                ? existing.unreadCount
                : existing.unreadCount + 1,
          },
          ...list.filter((item) => item !== existing),
        ];
      });
    },
    [activeId, loadConversations],
  );

  const markRead = useCallback(
    async (id) => {
      try {
        await markConversationReadRequest(id);
        setConversations((list) =>
          list.map((item) =>
            item.id === id ? { ...item, unreadCount: 0 } : item,
          ),
        );
        refreshUnread();
      } catch (error) {
        console.error(error);
      }
    },
    [refreshUnread],
  );

  // Abrir una conversación: carga los últimos mensajes y los marca como leídos.
  useEffect(() => {
    setMessages([]);
    setHasMore(false);
    setText("");

    if (!activeId) return undefined;

    let cancelled = false;
    setActiveConversation(activeId);
    setLoadingMessages(true);
    scrollMode.current = "bottom";

    getMessagesRequest(activeId)
      .then((data) => {
        if (cancelled) return;
        setMessages(data.items);
        setHasMore(data.hasMore);
        markRead(activeId);
      })
      .catch((error) => {
        if (cancelled) return;
        toast(error.message || "No se pudo abrir la conversación.", "error");
        setActiveId(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingMessages(false);
      });

    return () => {
      cancelled = true;
      setActiveConversation(null);
    };
  }, [activeId, markRead, setActiveConversation, toast]);

  // Mensajes en vivo: se agregan al hilo abierto y actualizan la lista.
  useEffect(() => {
    if (!abierto) {
      setActiveConversation(null);
      return undefined;
    }

    return subscribe((message) => {
      if (message.conversationId === activeId) {
        scrollMode.current = "bottom";
        setMessages((list) =>
          list.some((item) => item.id === message.id)
            ? list
            : [...list, message],
        );
        if (!isMine(message)) markRead(activeId);
      }

      bumpConversation(message, isMine(message));
    });
  }, [
    abierto,
    activeId,
    bumpConversation,
    isMine,
    markRead,
    setActiveConversation,
    subscribe,
  ]);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    if (scrollMode.current === "bottom") {
      element.scrollTop = element.scrollHeight;
    } else {
      // Al sumar mensajes viejos arriba se conserva lo que se estaba leyendo.
      element.scrollTop = element.scrollHeight - previousHeight.current;
    }
  }, [messages]);

  const loadOlder = async () => {
    if (!messages.length || loadingOlder) return;

    try {
      setLoadingOlder(true);
      previousHeight.current = scrollRef.current?.scrollHeight ?? 0;
      scrollMode.current = "keep";

      const data = await getMessagesRequest(activeId, messages[0].id);
      setMessages((list) => [...data.items, ...list]);
      setHasMore(data.hasMore);
    } catch (error) {
      toast(error.message || "No se pudieron cargar más mensajes.", "error");
    } finally {
      setLoadingOlder(false);
    }
  };

  const handleSend = async () => {
    const content = text.trim();
    if (!content || sending) return;

    try {
      setSending(true);
      const message = await sendMessageRequest(activeId, content);
      scrollMode.current = "bottom";
      setText("");
      // El aviso en vivo puede llegar antes o después: se evita duplicarlo.
      setMessages((list) =>
        list.some((item) => item.id === message.id) ? list : [...list, message],
      );
      bumpConversation(message, true);
    } catch (error) {
      toast(error.message || "No se pudo enviar el mensaje.", "error");
    } finally {
      setSending(false);
    }
  };

  const selectConversation = (conversation) => {
    setHint(conversation);
    setActiveId(conversation.id);
  };

  const startConversation = (conversation) => {
    setHint(conversation);
    setActiveId(conversation.id);
    setNewChatOpen(false);
    loadConversations();
  };

  const current =
    conversations.find((item) => item.id === activeId) ??
    (hint?.id === activeId ? hint : null);

  const titulo = !activeId ? (
    "Chat"
  ) : current ? (
    <Link to={`/profile/${current.otherUserName}`} onClick={closeChat}>
      {current.otherUserName}
    </Link>
  ) : (
    "Conversación"
  );

  return (
    <Panel
      abierto={abierto}
      variante="chat"
      titulo={titulo}
      etiqueta="Chat"
      onCerrar={closeChat}
      onVolver={activeId ? () => setActiveId(null) : undefined}
      etiquetaVolver="Volver a las conversaciones"
      acciones={
        !activeId &&
        !newChatOpen && (
          <button type="button" className="btn red" onClick={() => setNewChatOpen(true)}>
            + Nuevo
          </button>
        )
      }
    >
      {!activeId ? (
        newChatOpen ? (
          <NewChatPanel
            onClose={() => setNewChatOpen(false)}
            onStart={startConversation}
          />
        ) : (
          <ConversationList
            conversations={conversations}
            loading={loadingList}
            onSelect={selectConversation}
          />
        )
      ) : (
        <>
          <div ref={scrollRef} className="ms">
            {hasMore && (
              <button
                type="button"
                className="btn gl"
                onClick={loadOlder}
                disabled={loadingOlder}
              >
                {loadingOlder ? "Cargando..." : "Ver mensajes anteriores"}
              </button>
            )}

            {loadingMessages ? (
              <div className="vac">Cargando mensajes...</div>
            ) : messages.length === 0 ? (
              <div className="vac">Todavía no hay mensajes. Escribí el primero.</div>
            ) : (
              messages.map((message) => (
                <p key={message.id} className={isMine(message) ? "yo" : undefined}>
                  {message.content}
                  <small>{formatTime(message.createdAt)}</small>
                </p>
              ))
            )}
          </div>

          <form
            className="snd"
            onSubmit={(event) => {
              event.preventDefault();
              handleSend();
            }}
          >
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleSend();
                }
              }}
              rows={1}
              maxLength={2000}
              placeholder="Escribí un mensaje..."
              aria-label="Mensaje"
            />
            <button type="submit" className="btn red" disabled={sending}>
              Enviar
            </button>
          </form>
        </>
      )}
    </Panel>
  );
};

export default ChatPanel;
