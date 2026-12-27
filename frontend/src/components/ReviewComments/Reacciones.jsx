import { useRef, useState } from "react";
import MeGusta from "../../diseno/MeGusta";
import { REACCIONES } from "./reaccionar";

// El corazón es la reacción "like"; las demás aparecen cuando alguien las usó y
// se eligen desde el botón de la carita.
const Reacciones = ({ comentario, onReaccionar }) => {
  const [abierto, setAbierto] = useState(false);
  const boton = useRef(null);
  const cuenta = (key) => comentario.reactions.find((r) => r.key === key)?.count ?? 0;

  const cerrar = () => {
    setAbierto(false);
    boton.current?.focus({ preventScroll: true });
  };

  const alTeclear = (event) => {
    if (event.key !== "Escape" || !abierto) return;
    event.preventDefault();
    cerrar();
  };

  const alSalir = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setAbierto(false);
  };

  return (
    <>
      <MeGusta
        activo={comentario.myReaction === "like"}
        cantidad={cuenta("like")}
        onCambiar={() => onReaccionar("like")}
      />
      {REACCIONES.filter((r) => r.key !== "like" && cuenta(r.key) > 0).map((r) => (
        <button
          key={r.key}
          type="button"
          className="reac"
          aria-pressed={comentario.myReaction === r.key}
          aria-label={`${r.nombre}: ${cuenta(r.key)}`}
          onClick={() => onReaccionar(r.key)}
        >
          {r.glifo} {cuenta(r.key)}
        </button>
      ))}
      <span className="elegir" onKeyDown={alTeclear} onBlur={alSalir}>
        <button
          ref={boton}
          type="button"
          className="reac"
          aria-label="Reaccionar"
          aria-expanded={abierto}
          onClick={(event) => {
            event.currentTarget.focus();
            setAbierto((antes) => !antes);
          }}
        >
          ☺ +
        </button>
        {abierto && (
          <span className="opciones glass">
            {REACCIONES.map((r) => (
              <button
                key={r.key}
                type="button"
                aria-label={r.nombre}
                onClick={() => {
                  cerrar();
                  onReaccionar(r.key);
                }}
              >
                {r.glifo}
              </button>
            ))}
          </span>
        )}
      </span>
    </>
  );
};

export default Reacciones;
