import { useEffect, useLayoutEffect, useRef } from "react";

// Anima una sección una sola vez, cuando entra en pantalla (`pre` y después `in`).
// `hay` dice si ya llegó su contenido. Devuelve el `ref` de la sección.
export default function useEntrada(hay, quieto) {
  const seccion = useRef(null);
  const anima = !quieto && Boolean(window.IntersectionObserver);

  // Cerrados antes de pintarse, para que no se vea el giro al revés.
  useLayoutEffect(() => {
    if (!anima) return undefined;
    const nodo = seccion.current;
    nodo.classList.add("pre");
    return () => nodo.classList.remove("pre", "in");
  }, [anima]);

  useEffect(() => {
    if (!anima || !hay) return undefined;
    const nodo = seccion.current;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        nodo.classList.add("in");
        observador.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observador.observe(nodo);
    return () => observador.disconnect();
  }, [anima, hay]);

  return seccion;
}
