import { Cruz } from "../../diseno/iconos";
import Fondo from "../../diseno/Fondo";
import Portada from "../../diseno/Portada";

// Un puesto de la lista. Tocarlo abre la ficha; quien es dueño puede quitarlo.
const Posicion = ({ item, puesto, propia, quitando, onAbrir, onQuitar }) => {
  const abrir = (event) => {
    event.preventDefault();
    onAbrir(event.currentTarget);
  };

  return (
    <li className={propia ? "propia" : undefined}>
      <a href="#ficha" onClick={abrir}>
        <Fondo titulo={item} />
        <strong>{puesto}</strong>
        <Portada fuentes={[item.posterImageUrl]} />
        <span>
          <b>{item.canonicalTitle}</b>
          <small>{item.mediaType?.toLowerCase() === "manga" ? "Manga" : "Anime"}</small>
          {item.note && <small className="apunte">{item.note}</small>}
        </span>
      </a>
      {propia && (
        <button
          type="button"
          className="ib2"
          aria-label={`Quitar ${item.canonicalTitle}`}
          disabled={quitando}
          onClick={onQuitar}
        >
          <Cruz tamano={18} trazo={2.4} />
        </button>
      )}
    </li>
  );
};

export default Posicion;
