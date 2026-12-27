import calma from "../../diseno/calma";
import crearResorte from "../../diseno/resorte";

const OUT = "cubic-bezier(.23,1,.32,1)";
const CAMBIO_MS = 5200;
const CARGA_RESTO_MS = 1200;

const cl = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
const ez = (x) => x * x * (3 - 2 * x);

// La cámara cruza el torii: la puerta crece, los personajes quedan atrás y el sol
// se abre hasta ser el destacado. Escribe directo en el DOM, sin pasar por React.
// `alVer` avisa cuando el destacado quedó (o dejó de estar) a la vista.
// Devuelve la función que limpia todo.
export default function cruzarTorii(gate, { alVer }) {
  const raiz = gate.closest(".yt");
  if (calma()) {
    raiz.classList.add("still");
    return () => raiz.classList.remove("still");
  }

  const $ = (selector) => gate.querySelector(selector);
  const st = $(".stage");
  const sp = $(".spot");
  const tor = $(".tori");
  const copy = $(".copy");
  const sun = $(".hero .sun");
  const yu = $(".hero .yume");
  const fr = $(".front");
  const ch = [...gate.querySelectorAll(".ch")];

  const quitar = [];
  const escuchar = (nodo, evento, funcion, opciones) => {
    nodo.addEventListener(evento, funcion, opciones);
    quitar.push(() => nodo.removeEventListener(evento, funcion, opciones));
  };

  let W;
  let H;
  let sR;
  let sX;
  let sY;
  let tX;
  let pr = 0;
  let sm = 0;
  let raf = 0;
  let seen = false;

  const size = () => {
    W = st.clientWidth;
    H = st.clientHeight;
    const r = sun.offsetWidth;
    sR = r / 2;
    sX = sun.offsetLeft + sR;
    sY = sun.offsetTop + sR;
    tX = tor.offsetLeft + tor.offsetWidth / 2;
  };

  const draw = (p) => {
    const q = ez(p);
    const mx = (W / 2 - tX) * ez(cl(p, 0, 0.7));
    copy.style.opacity = 1 - cl(p, 0.02, 0.24);
    copy.style.transform = `translate3d(0,${-p * H * 0.5}px,0)`;
    copy.style.pointerEvents = p > 0.15 ? "none" : "";
    tor.style.transform = `translate3d(${mx}px,0,0) scale(${1 + Math.pow(cl(p, 0, 0.86), 2.2) * 7})`;
    tor.style.opacity = 1 - cl(p, 0.74, 0.86);
    yu.style.transform = `translate3d(0,${-p * H * 0.16}px,0) scale(${1 + q * 0.25})`;
    ch.forEach((c) => {
      if (!c.classList.contains("on")) return;
      const d = +c.dataset.d;
      const z = +c.dataset.f;
      const f = Math.pow(p, 1.5);
      c.style.transform = `translate3d(${mx + d * f * W * (z ? 1.5 : 1.15)}px,${f * H * (z ? 0.75 : 0.4)}px,0) scale(${1 + f * (z ? 2.4 : 1.4)})`;
    });
    const far = Math.hypot(Math.max(sX, W - sX), Math.max(sY, H - sY));
    const e = cl(p, 0.16, 0.84);
    const r = sR * (1 + q * 0.12) + (far - sR) * Math.pow(ez(e), 1.7);
    sp.style.opacity = cl(p, 0.04, 0.2);
    sp.style.clipPath =
      p > 0.9
        ? "none"
        : `circle(${r.toFixed(1)}px at ${(sX + (W / 2 - sX) * ez(cl(p, 0, 0.8))).toFixed(1)}px ${sY}px)`;
    sun.style.transform = `translate3d(${(W / 2 - sX) * ez(cl(p, 0, 0.8))}px,0,0) scale(${1 + q * 0.12})`;
    sp.style.pointerEvents = p > 0.88 ? "" : "none";
    sp.classList.toggle("vis", p > 0.72);
    fr.style.visibility = p > 0.92 ? "hidden" : "";
    // Lo que no se ve o no se puede tocar tampoco recibe foco.
    copy.toggleAttribute("inert", p > 0.15);
    sp.toggleAttribute("inert", !(p > 0.88));
    const v = p > 0.8;
    if (v !== seen) {
      seen = v;
      alVer(v);
    }
  };

  const tick = () => {
    raf = 0;
    const recorrido = gate.offsetHeight - H;
    const t = recorrido > 0 ? cl(-gate.getBoundingClientRect().top, 0, recorrido) : 0;
    pr = t;
    sm += (t - sm) * 0.2;
    if (Math.abs(t - sm) < 0.0006) sm = t;
    draw(sm);
    if (sm !== pr) raf = requestAnimationFrame(tick);
  };
  const kick = () => {
    raf = raf || requestAnimationFrame(tick);
  };

  size();
  escuchar(window, "resize", size);
  escuchar(window, "scroll", kick, { passive: true });
  escuchar(window, "resize", kick);
  tick();

  // Profundidad con el mouse, por capas.
  const resortes = ch.map((c) => {
    const n = c.firstElementChild;
    const k = +c.dataset.f ? 44 : 17;
    return crearResorte(70, 12, (x) => {
      n.style.translate = `${x * k}px 0`;
    });
  });
  escuchar(st, "pointermove", (e) => {
    if (e.pointerType === "mouse" && sm < 0.3) resortes.forEach((s) => s.a(e.clientX / W - 0.5));
  });

  // Los demás equipos se piden después, así no frenan la entrada.
  const carga = setTimeout(() => {
    gate.querySelectorAll(".ch img[data-src]").forEach((img) => {
      img.src = img.dataset.src;
      img.removeAttribute("data-src");
    });
  }, CARGA_RESTO_MS);

  // Cada tanto entra otro equipo. Se frena si ya empezaste a cruzar, si hay una
  // ficha abierta o si la pestaña no se ve.
  const equipos = 1 + Math.max(0, ...ch.map((c) => +c.dataset.e));
  let eq = +($(".ch.on")?.dataset.e ?? 0);
  let vivo = true;
  const lista = (c) => {
    const img = c.querySelector("img");
    return img.complete && img.naturalWidth > 0;
  };
  const turno = async () => {
    if (document.hidden || sm > 0.02 || document.querySelector('[aria-modal="true"]')) return;
    const n = (eq + 1) % equipos;
    const A = ch.filter((c) => +c.dataset.e === eq);
    const B = ch.filter((c) => +c.dataset.e === n);
    if (!B.length || !B.every(lista)) return;
    eq = n;
    await Promise.all(
      A.map(
        (c, i) =>
          c.firstElementChild.animate(
            [
              { transform: "none", opacity: 1 },
              { transform: "translateY(18%)", opacity: 0 },
            ],
            { duration: 240, delay: i * 40, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" },
          ).finished,
      ),
    ).catch(() => {});
    if (!vivo) return;
    A.forEach((c) => {
      c.classList.remove("on");
      c.firstElementChild.getAnimations().forEach((x) => x.cancel());
    });
    B.forEach((c, i) => {
      c.classList.add("on");
      c.firstElementChild.animate(
        [
          { transform: "translateY(22%)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 560, delay: i * 70, easing: OUT, fill: "backwards" },
      );
    });
    draw(sm);
  };
  const reloj = setInterval(turno, CAMBIO_MS);

  return () => {
    vivo = false;
    clearTimeout(carga);
    clearInterval(reloj);
    quitar.forEach((f) => f());
    cancelAnimationFrame(raf);
    resortes.forEach((s) => s.parar());
    ch.forEach((c) => {
      c.style.transform = "";
      c.firstElementChild.style.translate = "";
      c.firstElementChild.getAnimations?.().forEach((x) => x.cancel());
    });
    [copy, tor, yu, sp, sun].forEach((nodo) => {
      nodo.style.opacity = "";
      nodo.style.transform = "";
      nodo.style.pointerEvents = "";
      nodo.style.clipPath = "";
    });
    fr.style.visibility = "";
    sp.classList.remove("vis");
    copy.removeAttribute("inert");
    sp.removeAttribute("inert");
  };
}
