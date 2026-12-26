import calma from "../../diseno/calma";

// Lo que la ficha mueve sin pasar por React: el vuelo de la portada, el arrastre
// para cerrar, la salida y el fondo trabado. Tiempos y curvas del prototipo.
const CURVA = "cubic-bezier(.32,.72,0,1)";
const sinMovimiento = (nodo) => calma() || !nodo.animate;

// Traba el scroll de atrás. El hueco de la barra se conserva para que nada salte.
export function bloquearFondo() {
  const raiz = document.documentElement;
  const { overflow, scrollbarGutter } = raiz.style;
  if (window.innerWidth > raiz.clientWidth) raiz.style.scrollbarGutter = "stable";
  raiz.style.overflow = "hidden";

  return () => {
    raiz.style.overflow = overflow;
    raiz.style.scrollbarGutter = scrollbarGutter;
  };
}

// La portada vuela desde la pieza tocada hasta su lugar. Devuelve cómo cortarlo.
function volarPortada(fw, origen) {
  const marco = origen?.querySelector(".cv") ?? origen;
  const desde = marco?.querySelector("img");
  const destino = fw.querySelector(".fc");
  const imagen = destino?.querySelector("img");
  if (!desde || !imagen) return () => {};

  const a = desde.getBoundingClientRect();
  const b = destino.getBoundingClientRect();
  if (!a.width || a.top >= window.innerHeight) return () => {};

  const copia = imagen.cloneNode();
  Object.assign(copia.style, {
    position: "fixed",
    zIndex: 99,
    left: `${b.left}px`,
    top: `${b.top}px`,
    width: `${b.width}px`,
    height: `${b.height}px`,
    objectFit: "cover",
    borderRadius: "18px",
    transformOrigin: "0 0",
  });
  fw.parentElement.append(copia);
  destino.style.visibility = "hidden";
  desde.style.visibility = "hidden";

  const terminar = () => {
    copia.remove();
    destino.style.visibility = "";
    desde.style.visibility = "";
  };
  const animacion = copia.animate(
    [
      {
        transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`,
      },
      { transform: "none" },
    ],
    { duration: 480, easing: CURVA },
  );
  animacion.onfinish = terminar;

  // Sin cancelar, un vuelo ya cortado terminaría igual y destaparía las portadas.
  return () => {
    animacion.cancel();
    terminar();
  };
}

// Velo, hoja y vuelo. Devuelve cómo cortar todo.
export function entrar(fw, origen) {
  const hoja = fw.querySelector(".sheet");
  if (sinMovimiento(hoja)) return () => {};

  // El vuelo mide antes de que la hoja empiece a subir.
  const cortarVuelo = volarPortada(fw, origen);
  const velo = fw
    .querySelector(".veil")
    .animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease" });
  const subida = hoja.animate(
    [{ transform: "translateY(100%)" }, { transform: "none" }],
    { duration: 480, easing: CURVA },
  );

  return () => {
    cortarVuelo();
    velo.cancel();
    subida.cancel();
  };
}

// Baja la hoja desde donde esté (abierta, a medio subir o arrastrada).
// Devuelve las animaciones; ninguna si no hay que mover nada.
export function salir(fw, cortarEntrada) {
  const hoja = fw.querySelector(".sheet");
  const velo = fw.querySelector(".veil");
  if (sinMovimiento(hoja)) return [];

  const actual = getComputedStyle(hoja).transform;
  const opacidad = getComputedStyle(velo).opacity || 1;
  cortarEntrada();

  return [
    hoja.animate(
      [
        { transform: !actual || actual === "none" ? "translateY(0px)" : actual },
        { transform: "translateY(100%)" },
      ],
      { duration: 280, easing: CURVA, fill: "forwards" },
    ),
    velo.animate([{ opacity: opacidad }, { opacity: 0 }], {
      duration: 260,
      fill: "forwards",
    }),
  ];
}

// Arrastrar hacia abajo cierra: alcanza un tirón rápido, no hace falta llegar a
// la mitad. Solo con la hoja arriba de todo.
export function arrastrarParaCerrar(hoja, cerrar) {
  let x0 = 0;
  let y0 = null;
  let t0 = 0;
  let dy = 0;

  const empezar = (event) => {
    const arriba = hoja.querySelector(".scr").scrollTop <= 0;
    y0 = arriba && event.touches.length === 1 ? event.touches[0].clientY : null;
    x0 = event.touches[0].clientX;
    t0 = event.timeStamp;
    dy = 0;
  };
  const mover = (event) => {
    if (y0 === null) return;
    const delta = event.touches[0].clientY - y0;
    // De costado es deslizar los personajes, no arrastrar la hoja.
    if (!dy && Math.abs(event.touches[0].clientX - x0) > Math.abs(delta)) {
      y0 = null;
      return;
    }
    dy = delta;
    if (dy <= 0) {
      hoja.style.transform = "";
      return;
    }
    event.preventDefault();
    hoja.style.transition = "none";
    hoja.style.transform = `translateY(${dy}px)`;
  };
  const soltar = (event) => {
    if (y0 === null) return;
    hoja.style.transition = "";
    const tiron = dy > 160 || dy / (event.timeStamp - t0) > 0.45;
    if (event.type === "touchend" && dy > 0 && tiron) cerrar();
    else hoja.style.transform = "";
    y0 = null;
  };

  const oyentes = [
    ["touchstart", empezar, { passive: true }],
    ["touchmove", mover, { passive: false }],
    ["touchend", soltar],
    ["touchcancel", soltar],
  ];
  oyentes.forEach(([tipo, fn, opciones]) => hoja.addEventListener(tipo, fn, opciones));

  return () => oyentes.forEach(([tipo, fn]) => hoja.removeEventListener(tipo, fn));
}
