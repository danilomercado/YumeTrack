import { useId } from "react";
import { ESTADOS } from "../../utils/estados";
import { acotar } from "./cambios";

const FormEdicion = ({
  fila,
  tope,
  hayCambios,
  guardando,
  eliminando,
  onCambiar,
  onGuardar,
  onEliminar,
}) => {
  const idProgreso = useId();
  const progreso = Number(fila.progress) || 0;

  const enviar = (event) => {
    event.preventDefault();
    if (hayCambios && !guardando && !eliminando) onGuardar();
  };

  return (
    <form className="fm" onSubmit={enviar}>
      <label>
        Estado
        <select
          value={fila.status}
          onChange={(event) => onCambiar("status", Number(event.target.value))}
        >
          {ESTADOS.map((nombre, valor) => (
            <option key={nombre} value={valor}>
              {nombre}
            </option>
          ))}
        </select>
      </label>
      {/* Con `htmlFor`, tocar el rótulo va al campo y no al primer botón. */}
      <label htmlFor={idProgreso}>
        Progreso
        <span className="stp">
          <button
            type="button"
            aria-label="Uno menos"
            disabled={progreso <= 0}
            onClick={() => onCambiar("progress", acotar(progreso - 1, tope))}
          >
            −
          </button>
          <input
            id={idProgreso}
            type="number"
            min="0"
            max={tope || undefined}
            value={fila.progress ?? 0}
            onChange={(event) => onCambiar("progress", acotar(event.target.value, tope))}
          />
          <button
            type="button"
            aria-label="Uno más"
            disabled={Boolean(tope) && progreso >= tope}
            onClick={() => onCambiar("progress", acotar(progreso + 1, tope))}
          >
            +
          </button>
        </span>
      </label>
      <label>
        Puntaje (0 a 10)
        <input
          type="number"
          min="0"
          max="10"
          step="1"
          value={fila.score ?? ""}
          onChange={(event) => onCambiar("score", acotar(event.target.value, 10))}
        />
      </label>
      <label className="wd">
        Review
        <textarea
          rows={2}
          maxLength={2000}
          placeholder="Escribí tu opinión sobre este título..."
          value={fila.notes ?? ""}
          onChange={(event) => onCambiar("notes", event.target.value)}
        />
        <small className="cuenta">{(fila.notes ?? "").length}/2000</small>
      </label>
      <div className="btns wd">
        <button
          type="submit"
          className="btn red"
          disabled={guardando || eliminando || !hayCambios}
        >
          {guardando ? "Guardando..." : hayCambios ? "Guardar cambios" : "Sin cambios"}
        </button>
        <button
          type="button"
          className="btn gl"
          disabled={guardando || eliminando}
          onClick={onEliminar}
        >
          {eliminando ? "Eliminando..." : "Eliminar"}
        </button>
      </div>
    </form>
  );
};

export default FormEdicion;
