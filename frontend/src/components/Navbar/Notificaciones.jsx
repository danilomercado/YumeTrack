import { Link } from "react-router-dom";
import { useChat } from "../../context/ChatContext";
import Panel from "../../diseno/Panel";
import { formatRelativeTime } from "../../utils/formatRelativeTime";

const NOTIFICATION_TEXT = {
  follow: "te siguió",
  review_comment: "comentó tu reseña",
  comment_reply: "respondió tu comentario",
  review_like: "le dio like a tu reseña",
  chat_message: "te mandó un mensaje",
};

const notificationLink = (n) => {
  if (n.type === "follow") return `/profile/${n.actorUserName}`;
  if (n.userTitleId) return `/reviews/${n.userTitleId}`;
  return "#";
};

const Aviso = ({ n }) => (
  <>
    <i aria-hidden="true">{n.actorUserName?.charAt(0)?.toUpperCase() || "U"}</i>
    <span>
      <span>
        <b>{n.actorUserName}</b> {NOTIFICATION_TEXT[n.type] ?? "tuvo actividad"}
      </span>
      {n.createdAt && <small>{formatRelativeTime(n.createdAt)}</small>}
    </span>
    {n.isRead === false && <em role="img" aria-label="Sin leer" />}
  </>
);

const Notificaciones = ({ abierto, loading, notifications, onCerrar }) => {
  const { openChat } = useChat();

  return (
    <Panel abierto={abierto} variante="noti" titulo="Notificaciones" onCerrar={onCerrar}>
      {loading ? (
        <div className="cargas" role="status" aria-label="Cargando">
          <div className="carga" />
          <div className="carga" />
          <div className="carga" />
        </div>
      ) : notifications.length === 0 ? (
        <p className="vac">No tenés notificaciones por ahora.</p>
      ) : (
        <ul className="nl">
          {notifications.map((n) => (
            <li key={n.id}>
              {/* Los mensajes se leen en el chat, no en otra página. */}
              {n.type === "chat_message" && n.conversationId ? (
                <button
                  type="button"
                  onClick={() => {
                    onCerrar();
                    openChat({
                      id: n.conversationId,
                      other: { id: n.conversationId, otherUserName: n.actorUserName },
                    });
                  }}
                >
                  <Aviso n={n} />
                </button>
              ) : (
                <Link to={notificationLink(n)} onClick={onCerrar}>
                  <Aviso n={n} />
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
};

export default Notificaciones;
