const VUELTA_MS = 36000;

// La cinta avanza sola y se acelera con el scroll. Devuelve la limpieza.
export default function andarCinta(fila) {
  const animacion = fila.animate?.(
    [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
    { duration: VUELTA_MS, iterations: Infinity },
  );
  if (!animacion) return undefined;

  let y = window.scrollY;
  let reloj;
  const acelerar = () => {
    const d = Math.min(9, Math.abs(window.scrollY - y) / 9);
    y = window.scrollY;
    animacion.playbackRate = 1 + d;
    clearTimeout(reloj);
    reloj = setTimeout(() => {
      animacion.playbackRate = 1;
    }, 120);
  };
  window.addEventListener("scroll", acelerar, { passive: true });

  return () => {
    window.removeEventListener("scroll", acelerar);
    clearTimeout(reloj);
    animacion.cancel();
  };
}
