import { useEffect, useState } from "react";
import Cara from "../../diseno/Cara";
import { useToast } from "../../context/ToastContext";
import {
  getChatPeopleRequest,
  startConversationRequest,
} from "../../services/chatService";
import { followUserRequest } from "../../services/followService";

const SEARCH_DELAY_MS = 300;

// Elegir con quién hablar: al abrirse muestra a quienes seguís y te siguen, y
// escribiendo se busca por nombre. Si no seguís a la persona, se pregunta antes.
const NewChatPanel = ({ onClose, onStart }) => {
  const { toast } = useToast();

  const [query, setQuery] = useState("");
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(
      async () => {
        try {
          const data = await getChatPeopleRequest(query.trim());
          if (!cancelled) setPeople(data);
        } catch (error) {
          if (!cancelled) toast(error.message || "No se pudo buscar.", "error");
        } finally {
          if (!cancelled) setLoading(false);
        }
      },
      query ? SEARCH_DELAY_MS : 0,
    );

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, toast]);

  const start = async (person, { follow }) => {
    if (starting) return;

    try {
      setStarting(true);

      if (follow) await followUserRequest(person.id);

      const conversation = await startConversationRequest(person.id);
      onStart(conversation);
    } catch (error) {
      toast(error.message || "No se pudo abrir el chat.", "error");
      setStarting(false);
    }
  };

  const choose = (person) => {
    if (person.isFollowing) {
      start(person, { follow: false });
    } else {
      setPending(person);
    }
  };

  return (
    <>
      <div className="busca">
        <input
          autoFocus
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPending(null);
          }}
          placeholder="Buscar por nombre de usuario"
          aria-label="Buscar usuario"
          maxLength={50}
        />
        <button type="button" className="btn gl" onClick={onClose}>
          Cancelar
        </button>
      </div>

      {pending && (
        <div className="preg">
          <p>
            No seguís a <b>{pending.userName}</b>. ¿Querés seguirlo antes de
            escribirle?
          </p>
          <div className="btns">
            <button
              type="button"
              className="btn red"
              disabled={starting}
              onClick={() => start(pending, { follow: true })}
            >
              Seguir y escribir
            </button>
            <button
              type="button"
              className="btn gl"
              disabled={starting}
              onClick={() => start(pending, { follow: false })}
            >
              Solo escribir
            </button>
            <button
              type="button"
              className="btn gl"
              disabled={starting}
              onClick={() => setPending(null)}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="vac">Buscando...</p>
      ) : people.length === 0 ? (
        <p className="vac">
          {query.trim()
            ? "No encontramos a nadie con ese nombre."
            : "Todavía no seguís a nadie ni te siguen. Buscá a alguien por su nombre de usuario."}
        </p>
      ) : (
        <>
          {!query.trim() && (
            <p className="nota">Tus seguidores y a quienes seguís</p>
          )}
          <ul className="usl">
            {people.map((person) => (
              <li key={person.id} className="us">
                <button
                  type="button"
                  className="quien"
                  disabled={starting}
                  onClick={() => choose(person)}
                >
                  <Cara nombre={person.userName} src={person.avatarUrl} />
                  <span>
                    <b>{person.userName}</b>
                    <small>
                      {person.isFollowing
                        ? "Siguiendo"
                        : person.followsMe
                          ? "Te sigue"
                          : ""}
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
};

export default NewChatPanel;
