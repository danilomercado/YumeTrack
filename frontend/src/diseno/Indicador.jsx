import { useEffect, useLayoutEffect, useRef } from "react";

const ACTIVO = '[aria-current="page"], [aria-pressed="true"]';

// Con `quieto` se acomoda sin deslizarse (primera vez, cambio de tamaño).
const mover = (marca, quieto = false) => {
  const activo = marca.parentElement.querySelector(ACTIVO);
  if (!activo) {
    marca.style.opacity = "0";
    return;
  }
  if (quieto || marca.style.opacity !== "1") marca.style.transition = "none";
  marca.style.opacity = "1";
  marca.style.width = `${activo.offsetWidth}px`;
  marca.style.transform = `translateX(${activo.offsetLeft}px)`;
  if (marca.style.transition) {
    void marca.offsetWidth;
    marca.style.transition = "";
  }
};

// Fondo rojo o blanco que se desliza hasta la opción activa de su contenedor.
// `clave` cambia cuando cambia la opción activa.
const Indicador = ({ clave }) => {
  const marca = useRef(null);

  useLayoutEffect(() => {
    mover(marca.current);
  }, [clave]);

  useEffect(() => {
    const nodo = marca.current;
    let vivo = true;
    const reubicar = () => {
      if (vivo) mover(nodo, true);
    };

    window.addEventListener("resize", reubicar);
    // Con las fuentes cargadas cambia el ancho de cada opción.
    document.fonts?.ready.then(reubicar);
    document.fonts?.addEventListener?.("loadingdone", reubicar);

    return () => {
      vivo = false;
      window.removeEventListener("resize", reubicar);
      document.fonts?.removeEventListener?.("loadingdone", reubicar);
    };
  }, []);

  return <u ref={marca} className="ind" />;
};

export default Indicador;
