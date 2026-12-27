import Portada from "./Portada";
import textoLomo from "./textoLomo";

// Tomo de manga: lomo con el título en japonés, una hoja adentro y la tapa.
const Libro = ({ titulo, onAbrir }) => (
  <button
    type="button"
    className="book"
    aria-label={titulo.title}
    onClick={(event) => onAbrir(titulo, event.currentTarget)}
  >
    <span className="bk3">
      <span className="lomo" lang={titulo.titleJa ? "ja" : undefined}>
        {textoLomo(titulo.titleJa || titulo.title)}
      </span>
      <Portada
        className="hoja"
        fuentes={[titulo.coverImage, titulo.posterImageLarge, titulo.posterImage]}
      />
      <Portada
        className="tapa cv"
        fuentes={[titulo.posterImage, titulo.posterImageLarge]}
      />
    </span>
    <b>{titulo.title}</b>
  </button>
);

export default Libro;
