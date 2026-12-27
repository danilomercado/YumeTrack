import calma from "./calma";

// Resorte: sigue al objetivo conservando la velocidad, por eso se puede
// interrumpir a mitad de camino sin saltos.
export default function crearResorte(rigidez, freno, aplicar) {
  let x = 0;
  let v = 0;
  let destino = 0;
  let cuadro = 0;
  let antes = 0;

  const paso = (ahora) => {
    const d = Math.min((ahora - antes) / 1000, 0.032);
    antes = ahora;
    for (let i = 0; i < 2; i++) {
      v += ((rigidez * (destino - x) - freno * v) * d) / 2;
      x += (v * d) / 2;
    }
    const quieto = Math.abs(v) < 0.01 && Math.abs(destino - x) < 0.01;
    if (quieto) {
      x = destino;
      v = 0;
    }
    aplicar(x);
    cuadro = quieto ? 0 : requestAnimationFrame(paso);
  };

  const parar = () => {
    cancelAnimationFrame(cuadro);
    cuadro = 0;
  };

  return {
    parar,
    a(objetivo) {
      destino = objetivo;
      if (calma()) {
        parar();
        x = objetivo;
        v = 0;
        aplicar(x);
        return;
      }
      if (!cuadro) {
        antes = performance.now();
        cuadro = requestAnimationFrame(paso);
      }
    },
  };
}
