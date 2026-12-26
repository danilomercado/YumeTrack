import { createPortal } from "react-dom";
import { useAuth } from "../../context/AuthContext";
import { Cruz } from "../../diseno/iconos";
import Fondo from "../../diseno/Fondo";
import Portada from "../../diseno/Portada";
import EpisodeThread from "../EpisodeThread/EpisodeThread";
import AgregarALista from "./AgregarALista";
import Aviso from "../../diseno/Aviso";
import Barra from "./Barra";
import Hoja from "./Hoja";
import Personajes from "./Personajes";
import ResenasTitulo from "./ResenasTitulo";

const claseTitulo = (texto) => (texto.length > 40 ? "xl" : texto.length > 18 ? "lg" : "");

const datos = (titulo, esManga) =>
  [
    esManga ? "Manga" : "Anime",
    esManga && titulo.status === "En emisión" ? "En publicación" : titulo.status,
    titulo.episodeCount ? `${titulo.episodeCount} episodios` : null,
    titulo.chapterCount ? `${titulo.chapterCount} capítulos` : null,
    titulo.startDate ? String(titulo.startDate).slice(0, 4) : null,
  ].filter(Boolean);

const Sinopsis = ({ texto, cargando }) =>
  cargando && !texto ? (
    <div className="syn carga" role="status" aria-label="Cargando detalle" />
  ) : (
    <p className="syn">{texto || "Sin sinopsis disponible."}</p>
  );

// Se monta de nuevo por título: estado, favorito y episodio vuelven al inicio.
const Contenido = ({ title, isLoading, error, onRetry, onAdd, cerrar, onClose }) => {
  const { isAuthenticated } = useAuth();
  const esManga = title.mediaType?.toLowerCase() === "manga";

  return (
    <>
      <div className="scr">
        <div className="fa">
          <Fondo titulo={title} perezosa={false} />
        </div>
        <i className="grab" aria-hidden="true" />
        <button type="button" className="ib2 x" aria-label="Cerrar" onClick={cerrar}>
          <Cruz tamano={20} trazo={2.4} />
        </button>
        <div className="fh">
          <Portada
            className="fc cv"
            alt={title.title}
            fuentes={[title.posterImage, title.posterImageLarge]}
          />
          <div>
            <h1 className={claseTitulo(title.title)}>{title.title}</h1>
            <p className="fx">
              {datos(title, esManga).map((dato) => (
                <span key={dato}>{dato}</span>
              ))}
            </p>
          </div>
        </div>
        <Sinopsis texto={title.synopsis} cargando={isLoading} />
        {error && <Aviso texto="No se pudo cargar el detalle." onReintentar={onRetry} />}
        <Personajes kitsuId={title.id} mediaType={title.mediaType} />
        <EpisodeThread
          kitsuId={title.id}
          mediaType={title.mediaType}
          total={title.episodeCount || title.chapterCount}
          onNavigate={onClose}
        />
        <ResenasTitulo kitsuId={title.id} mediaType={title.mediaType} onNavigate={onClose} />
        {isAuthenticated && (
          <AgregarALista kitsuId={title.id} mediaType={title.mediaType} onNavigate={onClose} />
        )}
      </div>
      <Barra
        titulo={title}
        esManga={esManga}
        onAdd={onAdd}
        onListo={cerrar}
        onIngresar={onClose}
      />
    </>
  );
};

// La ficha de un título. Se dibuja en `body` adentro de su propio `.yt`, así la
// puede abrir cualquier página. Las props salen de `useFicha`.
const TitleDetailModal = ({ isOpen, title, origin, onClose, ...resto }) => {
  if (!isOpen || !title) return null;

  return createPortal(
    <div className="yt">
      <Hoja etiqueta={title.title} origen={origin} onClose={onClose}>
        {(cerrar) => (
          <Contenido
            key={`${title.mediaType}-${title.id}`}
            title={title}
            cerrar={cerrar}
            onClose={onClose}
            {...resto}
          />
        )}
      </Hoja>
    </div>,
    document.body,
  );
};

export default TitleDetailModal;
