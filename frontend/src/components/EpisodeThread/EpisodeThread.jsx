import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Cara from "../../diseno/Cara";
import {
  createEpisodeCommentRequest,
  deleteEpisodeCommentRequest,
  getEpisodeCommentsRequest,
} from "../../services/communityService";
import { formatRelativeTime } from "../../utils/formatRelativeTime";
import Aviso from "../TitleDetailModal/Aviso";
import usePedido from "../TitleDetailModal/usarPedido";

const Comentario = ({ comentario, propio, onBorrar, onNavigate }) => (
  <p className="cm">
    <Cara nombre={comentario.userName} src={comentario.avatarUrl} />
    <span>
      <b>
        <Link to={`/profile/${comentario.userName}`} onClick={onNavigate}>
          {comentario.userName}
        </Link>
      </b>
      <small>{formatRelativeTime(comentario.createdAt)}</small>
      {propio && (
        <button type="button" onClick={() => onBorrar(comentario.id)}>
          Eliminar
        </button>
      )}
      <span className="texto">{comentario.content}</span>
    </span>
  </p>
);

// Hilo por episodio (o capítulo): se comenta cada uno por separado para no spoilear.
const EpisodeThread = ({ kitsuId, mediaType, total, onNavigate }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const unidad = mediaType?.toLowerCase() === "manga" ? "capítulo" : "episodio";
  const max = total || 999;

  const [episodio, setEpisodio] = useState(1);
  const [texto, setTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState("");
  const hilo = usePedido(
    () => getEpisodeCommentsRequest(kitsuId, episodio, mediaType),
    `${mediaType}-${kitsuId}-${episodio}`,
  );

  const ir = (valor) => {
    setAviso("");
    setEpisodio(Math.min(Math.max(Number(valor) || 1, 1), max));
  };

  const enviar = async (event) => {
    event.preventDefault();

    if (!isAuthenticated) {
      onNavigate?.();
      navigate("/login");
      return;
    }

    if (!texto.trim() || ocupado) return;

    try {
      setOcupado(true);
      setAviso("");
      await createEpisodeCommentRequest(kitsuId, episodio, texto, mediaType);
      setTexto("");
      hilo.recargar();
    } catch (error) {
      setAviso(error.message || "No se pudo publicar.");
    } finally {
      setOcupado(false);
    }
  };

  const borrar = async (id) => {
    try {
      await deleteEpisodeCommentRequest(id);
      hilo.cambiar((lista) => lista.filter((item) => item.id !== id));
    } catch (error) {
      setAviso(error.message || "No se pudo eliminar.");
    }
  };

  return (
    <>
      <div className="eph">
        <h2>Comentarios por {unidad}</h2>
        <span className="stp">
          <button
            type="button"
            aria-label={`${unidad} anterior`}
            disabled={episodio <= 1}
            onClick={() => ir(episodio - 1)}
          >
            −
          </button>
          <input
            type="number"
            min={1}
            max={max}
            value={episodio}
            onChange={(event) => ir(event.target.value)}
            aria-label={`Número de ${unidad}`}
          />
          <button
            type="button"
            aria-label={`${unidad} siguiente`}
            disabled={episodio >= max}
            onClick={() => ir(episodio + 1)}
          >
            +
          </button>
        </span>
      </div>

      <form className="snd" onSubmit={enviar}>
        <input
          value={texto}
          onChange={(event) => setTexto(event.target.value)}
          maxLength={1000}
          placeholder={`¿Qué te pareció el ${unidad} ${episodio}?`}
          aria-label="Tu comentario"
        />
        <button
          type="submit"
          className="btn red"
          disabled={ocupado || (isAuthenticated && !texto.trim())}
        >
          {isAuthenticated ? "Enviar" : "Ingresar"}
        </button>
      </form>

      {aviso && (
        <p className="nota" role="alert">
          {aviso}
        </p>
      )}

      {hilo.error ? (
        <Aviso texto="No se pudieron cargar los comentarios." onReintentar={hilo.recargar} />
      ) : hilo.datos === null ? (
        <div className="carga" role="status" aria-label="Cargando comentarios" />
      ) : hilo.datos.length === 0 ? (
        <Aviso texto={`Nadie comentó este ${unidad} todavía.`} />
      ) : (
        hilo.datos.map((comentario) => (
          <Comentario
            key={comentario.id}
            comentario={comentario}
            propio={user?.userName === comentario.userName}
            onBorrar={borrar}
            onNavigate={onNavigate}
          />
        ))
      )}
    </>
  );
};

export default EpisodeThread;
