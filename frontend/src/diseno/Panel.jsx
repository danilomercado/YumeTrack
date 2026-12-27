import { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Cruz, Izquierda } from "./iconos";
import useSalida from "./usarSalida";

const Ventana = ({
  abierto,
  variante,
  titulo,
  etiqueta = titulo,
  onCerrar,
  onVolver,
  etiquetaVolver = "Volver",
  acciones,
  children,
}) => {
  const tapa = useRef(null);
  const panel = useRef(null);

  // La clase `on` se pone después de medir el estado cerrado, para que haya transición.
  useLayoutEffect(() => {
    void panel.current.offsetWidth;
    panel.current.classList.toggle("on", abierto);
    tapa.current.classList.toggle("on", abierto);
  }, [abierto, variante]);

  // Al abrir, el foco entra al panel; al cerrar, vuelve a quien lo abrió.
  // En useEffect: React repone el foco anterior si se mueve durante el dibujado.
  useEffect(() => {
    if (!abierto) return undefined;

    const nodo = panel.current;
    const origen = document.activeElement;
    if (!nodo.contains(origen)) nodo.focus({ preventScroll: true });

    return () => {
      const actual = document.activeElement;
      if (nodo.contains(actual) || actual === document.body) {
        origen?.focus?.({ preventScroll: true });
      }
    };
  }, [abierto]);

  // Si lo que tenía el foco desaparece (cambio de vista), el foco queda en el panel.
  useEffect(() => {
    if (abierto && document.activeElement === document.body) {
      panel.current.focus({ preventScroll: true });
    }
  });

  useEffect(() => {
    if (!abierto) return undefined;

    const alTeclear = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      onCerrar();
    };
    document.addEventListener("keydown", alTeclear);
    return () => document.removeEventListener("keydown", alTeclear);
  }, [abierto, onCerrar]);

  return (
    <div className="yt">
      <div ref={tapa} className="tapa2" aria-hidden="true" onClick={onCerrar} />
      <div
        ref={panel}
        className={`panel glass p-${variante}`}
        role="dialog"
        aria-label={etiqueta}
        tabIndex={-1}
      >
        <header>
          {onVolver && (
            <button type="button" className="ib2" aria-label={etiquetaVolver} onClick={onVolver}>
              <Izquierda tamano={18} trazo={2.4} />
            </button>
          )}
          <h2>{titulo}</h2>
          {acciones}
          <button type="button" className="ib2" aria-label="Cerrar" onClick={onCerrar}>
            <Cruz tamano={18} trazo={2.4} />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
};

// Panel flotante (avisos, chat, foto, seguidores). `variante` es la clase `p-*`.
const Panel = ({ abierto, ...props }) => {
  const montado = useSalida(abierto);
  if (!montado) return null;
  return createPortal(<Ventana abierto={abierto} {...props} />, document.body);
};

export default Panel;
