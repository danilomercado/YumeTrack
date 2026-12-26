import { Link } from "react-router-dom";
import Cara from "../../diseno/Cara";
import { getTitleReviewsRequest } from "../../services/feedService";
import Aviso from "../../diseno/Aviso";
import usePedido from "./usarPedido";

const Lista = ({ resenas, onNavigate }) =>
  resenas.map((resena) => (
    <Link
      key={resena.userTitleId}
      to={`/reviews/${resena.userTitleId}`}
      className="cm"
      onClick={onNavigate}
    >
      <Cara nombre={resena.userName} />
      <span>
        <b>{resena.userName}</b>
        {resena.score !== null && resena.score !== undefined && (
          <small>★ {resena.score}/10</small>
        )}
        <small>♥ {resena.likesCount}</small>
        <span className="texto">{resena.review}</span>
      </span>
    </Link>
  ));

const ResenasTitulo = ({ kitsuId, mediaType, onNavigate }) => {
  const { datos, error, recargar } = usePedido(
    () => getTitleReviewsRequest(kitsuId, mediaType),
    `${mediaType}-${kitsuId}`,
  );

  return (
    <>
      <h2>Qué dice la comunidad</h2>
      {error ? (
        <Aviso texto="No se pudieron cargar las reseñas." onReintentar={recargar} />
      ) : datos === null ? (
        <div className="carga" role="status" aria-label="Cargando reseñas" />
      ) : datos.length === 0 ? (
        <Aviso texto="Todavía nadie reseñó este título. Podés ser el primero." />
      ) : (
        <Lista resenas={datos} onNavigate={onNavigate} />
      )}
    </>
  );
};

export default ResenasTitulo;
