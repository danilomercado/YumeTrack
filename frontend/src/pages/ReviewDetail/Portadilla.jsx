import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Cara from "../../diseno/Cara";
import Fondo from "../../diseno/Fondo";
import MeGusta from "../../diseno/MeGusta";
import Portada from "../../diseno/Portada";
import { toggleLikeRequest } from "../../services/feedService";
import { formatRelativeTime } from "../../utils/formatRelativeTime";

// Con más letras que estas, el nombre y la reseña van más chicos.
const TITULO_LARGO = 24;
const RESENA_LARGA = 320;

// La reseña a toda la pantalla, sobre el fondo del título.
const Portadilla = ({ id, resena }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [marcada, setMarcada] = useState(Boolean(resena.isLikedByCurrentUser));
  const [cantidad, setCantidad] = useState(resena.likesCount ?? 0);

  const nombre = resena.userName || "Usuario";
  const titulo = resena.canonicalTitle || "Sin título";
  const tipo = resena.mediaType?.toLowerCase() === "manga" ? "Manga" : "Anime";

  const darMeGusta = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    const antes = { marcada, cantidad };
    setMarcada(!marcada);
    setCantidad(marcada ? cantidad - 1 : cantidad + 1);
    try {
      await toggleLikeRequest(id);
    } catch {
      setMarcada(antes.marcada);
      setCantidad(antes.cantidad);
    }
  };

  return (
    <section className="rsn">
      <Fondo titulo={resena} perezosa={false} />
      <div className="w">
        <Portada className="rcv cv" alt={titulo} fuentes={[resena.posterImageUrl]} />
        <div>
          <p className="who">
            <Cara nombre={nombre} src={resena.avatarUrl} />
            <b>
              <Link to={`/profile/${nombre}`}>{nombre}</Link>
            </b>
            <small>
              {[formatRelativeTime(resena.reviewUpdatedAt), tipo]
                .filter(Boolean)
                .join(", ")}
            </small>
          </p>
          <h1 className={titulo.length > TITULO_LARGO ? "lg" : undefined}>{titulo}</h1>
          <p className={resena.review?.length > RESENA_LARGA ? "q larga" : "q"}>{resena.review}</p>
          <div className="btns">
            {resena.score !== null && resena.score !== undefined && (
              <strong aria-label={`${resena.score} de 10`}>
                {resena.score}
                <small>/10</small>
              </strong>
            )}
            <MeGusta activo={marcada} cantidad={cantidad} onCambiar={darMeGusta} />
            <Link className="btn gl" to={`/profile/${nombre}`}>
              Ver perfil
            </Link>
            <button type="button" className="btn gl" onClick={() => navigate(-1)}>
              Volver
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Portadilla;
