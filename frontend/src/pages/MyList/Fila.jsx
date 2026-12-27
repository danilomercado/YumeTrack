import { useRef } from "react";
import Fondo from "../../diseno/Fondo";
import MeGusta from "../../diseno/MeGusta";
import Portada from "../../diseno/Portada";
import { ESTADOS } from "../../utils/estados";
import FormEdicion from "./FormEdicion";

// Hasta acá se dibuja un tramo por episodio; con más, una barra continua.
const TRAMOS = 60;

const Episodios = ({ visto, tope }) => {
  const etiqueta = `${visto} de ${tope}`;
  if (tope <= TRAMOS) {
    return (
      <div className="eps" role="img" aria-label={etiqueta}>
        {Array.from({ length: tope }, (_, i) => (
          <i key={i} className={i < visto ? "y" : ""} />
        ))}
      </div>
    );
  }

  const corte = `${Math.min(100, (visto / tope) * 100)}%`;
  return (
    <div className="eps" role="img" aria-label={etiqueta}>
      <i
        className="continua"
        style={{
          background: `linear-gradient(90deg,var(--red) ${corte},rgb(255 255 255/.24) ${corte})`,
        }}
      />
    </div>
  );
};

// Un título de la lista. `onGuardar` avisa con `true` si salió bien.
const Fila = ({
  fila,
  abierta,
  hayCambios,
  guardando,
  eliminando,
  onAbrirFicha,
  onAlternar,
  onCambiar,
  onGuardar,
  onEliminar,
}) => {
  const editar = useRef(null);
  const tope = fila.episodeCount || fila.chapterCount || null;
  const esManga = fila.mediaType?.toLowerCase() === "manga";
  const visto = Number(fila.progress) || 0;
  const puntaje = fila.score ?? "";

  // Al guardar, la edición se cierra y el foco queda en su botón.
  const guardar = async () => {
    if (await onGuardar()) editar.current?.focus({ preventScroll: true });
  };

  return (
    <article className={abierta ? "it open" : "it"}>
      <div className="ia">
        <Fondo titulo={fila} />
      </div>
      <div className="ib3">
        <Portada
          como="button"
          type="button"
          className="icv cv"
          aria-label={fila.canonicalTitle}
          fuentes={[fila.posterImageUrl]}
          onClick={(event) => onAbrirFicha(event.currentTarget)}
        />
        <div className="itx">
          <h2>{fila.canonicalTitle}</h2>
          <p className="est2">
            <b className={`e${Number(fila.status) + 1}`}>
              {ESTADOS[fila.status] ?? "Sin definir"}
            </b>
            {esManga ? "Manga" : "Anime"}
            {hayCambios && <em className="sg">Sin guardar</em>}
          </p>
          <p className="pr">
            <b>{visto}</b>
            {tope ? ` / ${tope}` : ""} {esManga ? "cap" : "ep"}
          </p>
          {tope && <Episodios visto={visto} tope={tope} />}
        </div>
        <div className="iac">
          <MeGusta
            activo={Boolean(fila.isFavorite)}
            etiqueta="Favorito"
            tamano={22}
            onCambiar={() => onCambiar("isFavorite", !fila.isFavorite)}
          />
          <span className="pt">
            {puntaje !== "" && (
              <>
                {puntaje}
                <small>/10</small>
              </>
            )}
          </span>
          {hayCambios && !abierta && (
            <button type="button" className="btn red" disabled={guardando} onClick={guardar}>
              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>
          )}
          <button
            ref={editar}
            type="button"
            className="btn gl ed"
            aria-expanded={abierta}
            onClick={onAlternar}
          >
            {abierta ? "Cerrar edición" : "Editar"}
          </button>
        </div>
      </div>
      <div className="ex">
        <div>
          <FormEdicion
            fila={fila}
            tope={tope}
            hayCambios={hayCambios}
            guardando={guardando}
            eliminando={eliminando}
            onCambiar={onCambiar}
            onGuardar={guardar}
            onEliminar={onEliminar}
          />
        </div>
      </div>
    </article>
  );
};

export default Fila;
