import Aviso from "../../diseno/Aviso";
import GrillaCargando from "../../diseno/GrillaCargando";
import Libro from "../../diseno/Libro";
import Tarjeta from "../../diseno/Tarjeta";
import { getCatalogMangaRequest, getCatalogTitlesRequest } from "../../services/titleService";
import useCatalogo from "./usarCatalogo";

const TIPOS = {
  anime: {
    pedir: getCatalogTitlesRequest,
    vacio: "No hay títulos de anime para mostrar.",
    fallo: "No se pudo cargar el catálogo de anime.",
  },
  manga: {
    pedir: getCatalogMangaRequest,
    vacio: "No hay mangas para mostrar.",
    fallo: "No se pudo cargar el catálogo de manga.",
  },
};

// Grilla de anime (tarjetas) o de manga (tomos) con "Cargar más".
const Titulos = ({ tipo, onAbrir }) => {
  const { pedir, vacio, fallo } = TIPOS[tipo];
  const { titulos, hayMas, cargando, error, traer } = useCatalogo(pedir);
  const tomos = tipo === "manga";
  const Pieza = tomos ? Libro : Tarjeta;

  if (!titulos.length) {
    if (cargando) return <GrillaCargando tomos={tomos} />;
    if (error) return <Aviso texto={fallo} onReintentar={traer} />;
    return <Aviso texto={vacio} />;
  }

  const pie = () => {
    if (error) return <Aviso texto="No se pudieron cargar más títulos." onReintentar={traer} />;
    if (!hayMas) return <p className="nota fin">No hay más títulos para cargar.</p>;
    return (
      <div className="btns mas">
        <button type="button" className="btn gl" disabled={cargando} onClick={traer}>
          {cargando ? "Cargando..." : "Cargar más"}
        </button>
      </div>
    );
  };

  return (
    <>
      <div className={tomos ? "gr g5 bks" : "gr g5"}>
        {titulos.map((titulo) => (
          <Pieza key={titulo.id} titulo={titulo} onAbrir={onAbrir} />
        ))}
      </div>
      {pie()}
    </>
  );
};

export default Titulos;
