import { Link } from "react-router-dom";
import Portada from "../../diseno/Portada";
import { formatRelativeTime } from "../../utils/formatRelativeTime";

const VERBOS = {
  started: ["empezó a", "ver", "leer"],
  completed: ["terminó de", "ver", "leer"],
  planned: ["quiere", "ver", "leer"],
};

const describir = (tipo, esManga) => {
  const [inicio, ver, leer] = VERBOS[tipo] ?? ["agregó", "", ""];
  return `${inicio} ${esManga ? leer : ver}`.trim();
};

// Etiqueta y su color (`e2` rojo, `e3` blanco; sin clase, gris).
const etiqueta = (tipo, esManga) => {
  if (tipo === "completed") return ["Terminado", "e3"];
  if (tipo === "started") return [esManga ? "Leyendo" : "Viendo", "e2"];
  return ["En lista", ""];
};

// Una fila de la actividad de quienes seguís.
const ActivityCard = ({ item }) => {
  const esManga = item.mediaType?.toLowerCase() === "manga";
  const [texto, color] = etiqueta(item.type, esManga);

  return (
    <li className="us actividad">
      <Portada className="mini cv" fuentes={[item.posterImageUrl]} />
      <p>
        <Link to={`/profile/${item.userName}`}>
          <b>{item.userName}</b>
        </Link>{" "}
        {describir(item.type, esManga)} <b>{item.titleName}</b>
        <small>{formatRelativeTime(item.createdAt)}</small>
      </p>
      <p className="est2">
        <b className={color}>{texto}</b>
      </p>
    </li>
  );
};

export default ActivityCard;
