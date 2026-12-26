import { useCallback } from "react";
import crearResorte from "./resorte";

// Inclina un elemento hacia el puntero (hasta `max` grados por eje). Devuelve el
// `ref` para ponerle; con `enPadre`, el que escucha al puntero es su contenedor.
export default function useInclinacion(max, { enPadre = false } = {}) {
  return useCallback(
    (nodo) => {
      if (!nodo) return undefined;

      const area = enPadre ? nodo.parentElement : nodo;
      let giroX = 0;
      let giroY = 0;

      const aplicar = () => {
        nodo.style.transform = `rotateX(${giroY.toFixed(2)}deg) rotateY(${giroX.toFixed(2)}deg)`;
        nodo.style.setProperty("--fx", `${50 + giroX * 3}%`);
        nodo.style.setProperty("--fy", `${50 - giroY * 3}%`);
      };
      const ejeX = crearResorte(140, 14, (valor) => {
        giroX = valor;
        aplicar();
      });
      const ejeY = crearResorte(140, 14, (valor) => {
        giroY = valor;
        aplicar();
      });

      const mover = (event) => {
        const r = area.getBoundingClientRect();
        ejeX.a(((event.clientX - r.left) / r.width - 0.5) * max * 2);
        ejeY.a((0.5 - (event.clientY - r.top) / r.height) * max * 2);
      };
      const soltar = () => {
        ejeX.a(0);
        ejeY.a(0);
      };

      area.addEventListener("pointermove", mover);
      area.addEventListener("pointerleave", soltar);

      return () => {
        area.removeEventListener("pointermove", mover);
        area.removeEventListener("pointerleave", soltar);
        ejeX.parar();
        ejeY.parar();
        nodo.style.transform = "";
      };
    },
    [max, enPadre],
  );
}
