import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { arrastrarParaCerrar, bloquearFondo, entrar, salir } from "./moverHoja";

const ENFOCABLES = "a[href], button:not([disabled]), input:not([disabled]), select, textarea";

// Tab da la vuelta adentro de la hoja.
const atraparFoco = (event, hoja) => {
  const nodos = [...hoja.querySelectorAll(ENFOCABLES)];
  if (!nodos.length) return;
  const borde = event.shiftKey ? nodos[0] : nodos.at(-1);
  const actual = document.activeElement;
  if (actual === borde || actual === hoja || !hoja.contains(actual)) {
    event.preventDefault();
    (event.shiftKey ? nodos.at(-1) : nodos[0]).focus();
  }
};

// Velo y hoja. `origen` es la pieza tocada (de ahí vuela la portada) y
// `children` recibe `cerrar`, que sale con animación antes de avisar a `onClose`.
const Hoja = ({ etiqueta, origen, onClose, children }) => {
  const fw = useRef(null);
  const panel = useRef(null);
  const motor = useRef(null);
  const avisar = useRef(onClose);

  useLayoutEffect(() => {
    avisar.current = onClose;
  });

  useLayoutEffect(() => {
    const actual = {
      soltarFondo: bloquearFondo(),
      cortarEntrada: entrar(fw.current, origen),
      salida: null,
    };
    motor.current = actual;

    return () => {
      actual.salida?.forEach((animacion) => animacion.cancel());
      actual.cortarEntrada();
      actual.soltarFondo();
    };
  }, [origen]);

  const cerrar = useCallback(() => {
    const actual = motor.current;
    if (actual.salida) return;
    actual.soltarFondo();
    actual.salida = salir(fw.current, actual.cortarEntrada);
    if (actual.salida.length) actual.salida[0].onfinish = () => avisar.current();
    else avisar.current();
  }, []);

  // El foco entra a la hoja y vuelve a quien la abrió. En useEffect: React repone
  // el foco anterior si se mueve durante el dibujado.
  useEffect(() => {
    const hoja = panel.current;
    const antes = origen ?? document.activeElement;
    hoja.focus({ preventScroll: true });

    return () => {
      const actual = document.activeElement;
      if (hoja.contains(actual) || actual === document.body) {
        antes?.focus?.({ preventScroll: true });
      }
    };
  }, [origen]);

  useEffect(() => {
    const alTeclear = (event) => {
      if (event.key === "Tab") atraparFoco(event, panel.current);
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      cerrar();
    };
    document.addEventListener("keydown", alTeclear);
    const quitarArrastre = arrastrarParaCerrar(panel.current, cerrar);

    return () => {
      document.removeEventListener("keydown", alTeclear);
      quitarArrastre();
    };
  }, [cerrar]);

  return (
    <div ref={fw} className="fw">
      <div className="veil" aria-hidden="true" onClick={cerrar} />
      <div
        ref={panel}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={etiqueta}
        tabIndex={-1}
      >
        {children(cerrar)}
      </div>
    </div>
  );
};

export default Hoja;
