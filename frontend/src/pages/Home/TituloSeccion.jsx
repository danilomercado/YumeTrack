import { Link } from "react-router-dom";

// Título grande de sección con su kanji detrás y el enlace para ver más.
const TituloSeccion = ({ kanji, titulo, enlace, a }) => (
  <div className="sh">
    <span className="ka big" lang="ja" aria-hidden="true">
      {kanji}
    </span>
    <h2>{titulo}</h2>
    <Link to={a} className="more">
      {enlace}
    </Link>
  </div>
);

export default TituloSeccion;
