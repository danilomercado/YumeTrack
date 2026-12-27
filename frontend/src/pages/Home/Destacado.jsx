import Fondo from "../../diseno/Fondo";
import Portada from "../../diseno/Portada";
import textoMeta from "../../diseno/textoMeta";
import useCalma from "../../diseno/usarCalma";
import useInclinacion from "../../diseno/usarInclinacion";

const claseTitulo = (texto) => (texto.length > 60 ? "xl" : texto.length > 26 ? "lg" : "");

// Destacado a pantalla completa: un corte por título y una barra por cada uno.
const Destacado = ({ titulos, onAbrir }) => {
  const inclinar = useInclinacion(9);
  const quieto = useCalma();

  return (
    <section className="spot" aria-label="Destacados">
      {titulos.map((titulo, i) => {
        const abrir = (event) => onAbrir(titulo, event.currentTarget);
        const esManga = titulo.mediaType?.toLowerCase() === "manga";
        return (
          <div key={titulo.id} className={i ? "sl" : "sl on"}>
            <div className="bg">
              <Fondo titulo={titulo} perezosa={i > 0} />
            </div>
            <div className="w sc">
              <div className="tx">
                <span className="rank">#{i + 1} de la temporada</span>
                <h2 className={claseTitulo(titulo.title)}>{titulo.title}</h2>
                <p>{titulo.synopsis || "Sin sinopsis disponible."}</p>
                <div className="btns">
                  <button type="button" className="btn red" onClick={abrir}>
                    Ver ficha del {esManga ? "manga" : "anime"}
                  </button>
                  <small>{textoMeta(titulo)}</small>
                </div>
              </div>
              <Portada
                como="button"
                type="button"
                ref={quieto ? undefined : inclinar}
                className="pst cv"
                tabIndex={-1}
                aria-hidden="true"
                fuentes={[titulo.posterImageLarge, titulo.posterImage]}
                onClick={abrir}
              />
            </div>
          </div>
        );
      })}
      <div className="w dots">
        {titulos.map((titulo) => (
          <button key={titulo.id} type="button" aria-label={`Ver ${titulo.title}`}>
            <i>
              <u />
            </i>
          </button>
        ))}
      </div>
    </section>
  );
};

export default Destacado;
