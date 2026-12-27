import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Cara from "../../diseno/Cara";
import Fondo from "../../diseno/Fondo";
import MeGusta from "../../diseno/MeGusta";
import { toggleLikeRequest } from "../../services/feedService";
import esPropio from "../../utils/esPropio";
import { formatRelativeTime } from "../../utils/formatRelativeTime";
import MenuOpciones from "../ReportMenu/MenuOpciones";

// Reseña sobre el fondo del título. Tocarla abre el detalle con sus comentarios.
const Resena = ({ item }) => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [marcada, setMarcada] = useState(Boolean(item.isLikedByCurrentUser));
  const [cantidad, setCantidad] = useState(item.likesCount ?? 0);
  const [oculta, setOculta] = useState(false);

  if (oculta) return null;

  const nombre = item.userName || "Usuario";
  const detalle = `/reviews/${item.userTitleId}`;
  const propia = esPropio(user, { userId: item.userId, userName: nombre });
  const comentarios = item.commentsCount ?? 0;

  const darMeGusta = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    const antes = { marcada, cantidad };
    setMarcada(!marcada);
    setCantidad(marcada ? cantidad - 1 : cantidad + 1);
    try {
      await toggleLikeRequest(item.userTitleId);
    } catch {
      setMarcada(antes.marcada);
      setCantidad(antes.cantidad);
    }
  };

  // Los paneles se dibujan en `body`: sus toques llegan acá pero no son de la tarjeta.
  const abrirDetalle = (event) => {
    const { currentTarget, target } = event;
    if (!currentTarget.contains(target) || target.closest("a, button")) return;
    navigate(detalle);
  };

  return (
    <article className="rev" onClick={abrirDetalle}>
      <Fondo titulo={item} />
      <div className="rt">
        <p className="who">
          <Cara nombre={nombre} src={item.avatarUrl} />
          <span className="datos">
            <b>
              <Link to={`/profile/${nombre}`}>{nombre}</Link>
            </b>
            <small>
              {formatRelativeTime(item.reviewUpdatedAt)}
              {comentarios > 0 &&
                `, ${comentarios} ${comentarios === 1 ? "comentario" : "comentarios"}`}
            </small>
          </span>
        </p>
        <div className="acc">
          {!propia && (
            <MenuOpciones
              targetType="review"
              targetId={item.userTitleId}
              userId={item.userId}
              userName={nombre}
              conSeguir
              siguiendoInicial={item.isFollowingAuthor}
              onBloqueado={() => setOculta(true)}
            />
          )}
          <MeGusta activo={marcada} cantidad={cantidad} onCambiar={darMeGusta} />
        </div>
      </div>
      <div className="rm">
        <p className="q">
          <span className="corta">{item.review || "Sin review."}</span>
        </p>
        <p className="rk">
          <Link to={detalle}>{item.canonicalTitle || "Sin título"}</Link>
          {item.score !== null && item.score !== undefined && (
            <strong aria-label={`${item.score} de 10`}>
              {item.score}
              <small>/10</small>
            </strong>
          )}
        </p>
      </div>
    </article>
  );
};

export default Resena;
