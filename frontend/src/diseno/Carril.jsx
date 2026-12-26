import { useRef } from "react";
import calma from "./calma";
import { Derecha, Izquierda } from "./iconos";

// Fila que se desliza con el dedo; en la compu suma flechas. Va adentro de `.w`.
const Carril = ({ etiqueta, children }) => {
  const fila = useRef(null);

  const avanzar = (sentido) => {
    fila.current.scrollBy?.({
      left: sentido * fila.current.clientWidth * 0.75,
      behavior: calma() ? "auto" : "smooth",
    });
  };

  return (
    <div className="rw">
      <div ref={fila} className="rail" tabIndex={0} role="group" aria-label={etiqueta}>
        {children}
      </div>
      <div className="rb">
        <button type="button" className="ib2" aria-label="Anteriores" onClick={() => avanzar(-1)}>
          <Izquierda tamano={22} trazo={2.4} />
        </button>
        <button type="button" className="ib2" aria-label="Siguientes" onClick={() => avanzar(1)}>
          <Derecha tamano={22} trazo={2.4} />
        </button>
      </div>
    </div>
  );
};

export default Carril;
