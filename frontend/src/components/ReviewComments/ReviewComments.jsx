import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Aviso from "../../diseno/Aviso";
import Comentario from "./Comentario";
import FormComentario from "./FormComentario";
import useComentarios from "./usarComentarios";

const porFecha = (a, b) => new Date(a.createdAt) - new Date(b.createdAt);

const ReviewComments = ({ userTitleId }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const hilo = useComentarios(userTitleId);
  const [respondiendo, setRespondiendo] = useState(null);

  if (hilo.error && !hilo.comentarios) {
    return <Aviso texto="No se pudieron cargar los comentarios." onReintentar={hilo.cargar} />;
  }
  if (!hilo.comentarios) {
    return (
      <div className="cargas" role="status" aria-label="Cargando comentarios">
        {[0, 1, 2].map((i) => (
          <div key={i} className="carga" />
        ))}
      </div>
    );
  }

  const raices = hilo.comentarios
    .filter((c) => !c.parentCommentId)
    .sort((a, b) => porFecha(b, a));
  const respuestasDe = (id) =>
    hilo.comentarios.filter((c) => c.parentCommentId === id).sort(porFecha);

  const conSesion = (accion) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    accion();
  };

  const enviar = async (texto) => {
    // Responder a una respuesta cuelga del comentario original.
    const padre = respondiendo
      ? (respondiendo.parentCommentId ?? respondiendo.id)
      : null;
    const bien = await hilo.enviar(texto, padre);
    if (bien) setRespondiendo(null);
    return bien;
  };

  const dibujar = (comentario, respuestas) => (
    <Comentario
      key={comentario.id}
      comentario={comentario}
      onReaccionar={(key) => conSesion(() => hilo.reaccion(comentario.id, key))}
      onResponder={() => conSesion(() => setRespondiendo(comentario))}
      onBorrar={() => hilo.borrar(comentario.id)}
      onBloqueado={() => hilo.ocultarDe(comentario.userId)}
    >
      {respondiendo?.id === comentario.id && (
        <FormComentario
          respondiendoA={comentario.userName}
          enviando={hilo.enviando}
          onEnviar={enviar}
          onCancelar={() => setRespondiendo(null)}
        />
      )}
      {respuestas?.length > 0 && (
        <ul className="respuestas">{respuestas.map((r) => dibujar(r))}</ul>
      )}
    </Comentario>
  );

  return (
    <>
      {raices.length ? (
        <ul>{raices.map((c) => dibujar(c, respuestasDe(c.id)))}</ul>
      ) : (
        <Aviso texto="Todavía no hay comentarios." />
      )}
      {isAuthenticated && !respondiendo && (
        <FormComentario enviando={hilo.enviando} onEnviar={enviar} />
      )}
    </>
  );
};

export default ReviewComments;
