import Portada from "./Portada";
import textoMeta from "./textoMeta";

// Portada con nombre debajo. `onAbrir` recibe el título y el botón tocado.
const Tarjeta = ({ titulo, onAbrir, meta = textoMeta(titulo) }) => (
  <button
    type="button"
    className="card"
    aria-label={titulo.title}
    onClick={(event) => onAbrir(titulo, event.currentTarget)}
  >
    <Portada fuentes={[titulo.posterImage, titulo.posterImageLarge]} />
    <b>{titulo.title}</b>
    <small>{meta}</small>
  </button>
);

export default Tarjeta;
