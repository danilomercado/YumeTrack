import calma from "../../diseno/calma";

const OUT = "cubic-bezier(.23,1,.32,1)";
const IO = "cubic-bezier(.77,0,.175,1)";
const BARRA_MS = 7000;
const DESLIZAR_PX = 50;

// Cambios del destacado: barra de avance, corte en diagonal, toques y dedo.
// `ver(true)` arranca la barra; `limpiar()` deshace todo.
export default function moverDestacado(sp) {
  const sls = [...sp.querySelectorAll(".sl")];
  const ds = [...sp.querySelectorAll(".dots button")];
  const quieto = calma();
  const quitar = [];
  const animaciones = new Set();
  let cur = Math.max(0, sls.findIndex((s) => s.classList.contains("on")));
  let bar = null;
  let busy = false;
  let seen = false;
  let encima = false;
  let conFoco = false;
  let vivo = true;

  const escuchar = (nodo, evento, funcion, opciones) => {
    nodo.addEventListener(evento, funcion, opciones);
    quitar.push(() => nodo.removeEventListener(evento, funcion, opciones));
  };

  const animar = (nodo, cuadros, opciones) => {
    const animacion = nodo.animate(cuadros, opciones);
    animaciones.add(animacion);
    return animacion;
  };

  const pausar = () => {
    if (encima || conFoco) bar?.pause();
    else bar?.play();
  };

  const mark = () => {
    bar?.cancel();
    bar = null;
    ds.forEach((d, i) => {
      d.querySelector("u").style.transform = `scaleX(${i < cur || (i === cur && quieto) ? 1 : 0})`;
    });
    if (quieto || !seen || !ds.length) return;
    bar = ds[cur]
      .querySelector("u")
      .animate?.([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
        duration: BARRA_MS,
        fill: "forwards",
      });
    if (!bar) return;
    if (encima || conFoco) bar.pause();
    bar.onfinish = () => go(cur + 1);
  };

  const go = async (destino) => {
    if (!sls.length) return;
    const n = (destino + sls.length) % sls.length;
    if (busy || n === cur) return;
    const a = sls[cur];
    const b = sls[n];
    cur = n;
    if (quieto || !b.animate) {
      a.classList.remove("on");
      b.classList.add("on");
      mark();
      return;
    }
    busy = true;
    b.classList.add("on", "top");
    b.querySelector(".tx").classList.add("lt");
    // Corte de viñeta: la imagen nueva entra con el borde en diagonal.
    const corte = animar(
      b,
      [
        { clipPath: "polygon(118% 0,140% 0,140% 100%,100% 100%)" },
        { clipPath: "polygon(-18% 0,140% 0,140% 100%,-36% 100%)" },
      ],
      { duration: 620, easing: IO },
    );
    animar(
      b.querySelector(".bg"),
      [{ transform: "translateX(9%) scale(1.06)" }, { transform: "none" }],
      { duration: 900, easing: OUT },
    );
    await corte.finished.catch(() => {});
    if (!vivo) return;
    a.classList.remove("on");
    b.classList.remove("top");
    busy = false;
    mark();
  };

  sls.forEach((s, i) => s.classList.toggle("on", i === cur));
  ds.forEach((d, i) => escuchar(d, "click", () => go(i)));
  escuchar(sp, "pointerenter", (e) => {
    if (e.pointerType !== "mouse") return;
    encima = true;
    pausar();
  });
  escuchar(sp, "pointerleave", () => {
    encima = false;
    pausar();
  });
  // Con el teclado encima, el título no cambia solo y el foco no se pierde.
  escuchar(sp, "focusin", (e) => {
    conFoco = e.target.matches(":focus-visible");
    pausar();
  });
  escuchar(sp, "focusout", () => {
    conFoco = false;
    pausar();
  });
  let sx = 0;
  escuchar(sp, "touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  escuchar(sp, "touchend", (e) => {
    const d = e.changedTouches[0].clientX - sx;
    if (Math.abs(d) > DESLIZAR_PX) go(cur + (d < 0 ? 1 : -1));
  });
  mark();

  return {
    ver(v) {
      if (v === seen) return;
      seen = v;
      mark();
    },
    limpiar() {
      vivo = false;
      quitar.forEach((f) => f());
      bar?.cancel();
      animaciones.forEach((x) => x.cancel());
      sls.forEach((s, i) => {
        s.classList.remove("top");
        s.classList.toggle("on", i === cur);
        s.querySelector(".tx").classList.remove("lt");
      });
    },
  };
}
