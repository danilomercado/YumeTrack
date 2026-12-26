import { useState } from "react";
import Cara from "../../diseno/Cara";
import Panel from "../../diseno/Panel";
import Portada from "../../diseno/Portada";
import useFotos from "./usarFotos";

const nada = () => {};
const posterDe = (titulo) => titulo.posterImage || titulo.posterImageUrl || null;

const Cargando = () => (
  <div className="fts" role="status" aria-label="Cargando">
    {Array.from({ length: 8 }, (_, i) => (
      <div key={i} className="carga" />
    ))}
  </div>
);

const Titulos = ({ fotos, onElegir }) => (
  <>
    <div className="busca">
      <input
        type="search"
        value={fotos.query}
        onChange={(event) => fotos.setQuery(event.target.value)}
        placeholder="Buscá un anime o manga..."
        aria-label="Buscar anime o manga"
      />
    </div>
    <p className="nota">
      {fotos.query.trim().length >= 2
        ? "Resultados"
        : "Populares de la temporada. Tocá uno para ver su portada y sus personajes."}
    </p>
    {!fotos.titulos ? (
      <Cargando />
    ) : !fotos.titulos.length ? (
      <p className="vac">No encontramos títulos con esa búsqueda.</p>
    ) : (
      <div className="fts">
        {fotos.titulos.map((titulo) => (
          <button
            key={`${titulo.mediaType}-${titulo.id}`}
            type="button"
            onClick={() => onElegir(titulo)}
          >
            <Portada fuentes={[posterDe(titulo)]} />
            <small>{titulo.title}</small>
          </button>
        ))}
      </div>
    )}
  </>
);

const Caras = ({ fotos, elegida, onElegir }) => {
  const poster = posterDe(fotos.titulo);
  const opciones = [
    ...(poster ? [{ url: poster, nombre: "Portada" }] : []),
    ...(fotos.personajes ?? [])
      .filter((p) => p.imageUrl)
      .map((p) => ({ url: p.imageUrl, nombre: p.name })),
  ];

  return (
    <>
      <p className="nota">Elegí la portada o la cara de un personaje.</p>
      <div className="fts">
        {opciones.map(({ url, nombre }) => (
          <button
            key={`${nombre}-${url}`}
            type="button"
            aria-label={nombre}
            aria-pressed={elegida === url}
            onClick={() => onElegir(url)}
          >
            <Cara nombre={nombre} src={url} />
            <small>{nombre}</small>
          </button>
        ))}
      </div>
      {!fotos.personajes && <p className="nota">Cargando personajes...</p>}
      {fotos.personajes?.length === 0 && (
        <p className="nota">Este título no tiene personajes cargados.</p>
      )}
    </>
  );
};

// Elegir foto de perfil: primero un anime o manga, después su portada o la
// cara de uno de sus personajes. No se suben archivos.
const AvatarPicker = ({ isOpen, currentAvatar, isSaving, onSelect, onClose }) => {
  const fotos = useFotos(isOpen);
  const [elegida, setElegida] = useState(null);

  const paso = (titulo) => {
    fotos.setTitulo(titulo);
    setElegida(null);
  };

  return (
    <Panel
      abierto={isOpen}
      variante="foto"
      titulo={fotos.titulo ? fotos.titulo.title : "Elegir foto de perfil"}
      etiqueta="Elegir foto de perfil"
      onCerrar={isSaving ? nada : onClose}
      onVolver={fotos.titulo ? () => paso(null) : undefined}
      etiquetaVolver="Volver a los títulos"
    >
      {fotos.titulo ? (
        <Caras fotos={fotos} elegida={elegida} onElegir={setElegida} />
      ) : (
        <Titulos fotos={fotos} onElegir={paso} />
      )}
      <div className="btns fpie">
        <button
          type="button"
          className="btn gl"
          disabled={isSaving || !currentAvatar}
          onClick={() => onSelect(null)}
        >
          Quitar foto
        </button>
        <button
          type="button"
          className="btn red"
          disabled={isSaving || !elegida}
          onClick={() => onSelect(elegida)}
        >
          {isSaving ? "Guardando..." : "Usar esta foto"}
        </button>
      </div>
    </Panel>
  );
};

export default AvatarPicker;
