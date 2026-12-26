import { StrictMode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Escena from "./Escena";

// jsdom no calcula medidas, no anima y no carga imágenes: se simulan. La puerta
// mide 2,5 pantallas de 1000 px y `scroll` es cuánto se bajó.
let scroll;
let quieto;
let cargan;
let avisarCalma;
let animaciones;

const simular = (prototipo, propiedad, get) =>
  Object.defineProperty(prototipo, propiedad, { configurable: true, get });
const borrar = (prototipo, propiedades) => propiedades.forEach((p) => delete prototipo[p]);

const titulos = [1, 2, 3].map((id) => ({ id, title: `Anime ${id}`, mediaType: "Anime" }));

const Pantalla = ({ destacados = titulos }) => (
  <StrictMode>
    <MemoryRouter>
      <main className="yt">
        <Escena destacados={destacados} onAbrir={() => {}} />
      </main>
    </MemoryRouter>
  </StrictMode>
);

const pasar = (ms) => act(() => vi.advanceTimersByTimeAsync(ms));
const bajar = async (px) => {
  scroll = px;
  fireEvent.scroll(window);
  await pasar(2000);
};
const uno = (selector) => document.querySelector(selector);
const equipo = () => [...document.querySelectorAll(".ch.on")].map((c) => c.dataset.e)[0];
const actual = () =>
  [...document.querySelectorAll(".sl")].findIndex((s) => s.classList.contains("on"));

describe("escena del inicio", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    scroll = 0;
    quieto = false;
    cargan = true;
    animaciones = [];
    avisarCalma = new Set();
    window.matchMedia = () => ({
      get matches() {
        return quieto;
      },
      addEventListener: (_, f) => avisarCalma.add(f),
      removeEventListener: (_, f) => avisarCalma.delete(f),
    });
    Element.prototype.animate = vi.fn(() => {
      const animacion = {
        finished: Promise.resolve(),
        cancel: vi.fn(),
        pause: vi.fn(),
        play: vi.fn(),
      };
      animaciones.push(animacion);
      return animacion;
    });
    Element.prototype.getAnimations = () => [];
    Element.prototype.getBoundingClientRect = () => ({ top: -scroll, left: 0, width: 0, height: 0 });
    simular(HTMLElement.prototype, "offsetHeight", function () {
      return this.classList.contains("gate") ? 2500 : 0;
    });
    simular(HTMLElement.prototype, "clientHeight", () => 1000);
    simular(HTMLElement.prototype, "clientWidth", () => 1000);
    simular(HTMLImageElement.prototype, "complete", () => cargan);
    simular(HTMLImageElement.prototype, "naturalWidth", () => (cargan ? 100 : 0));
  });

  afterEach(() => {
    vi.useRealTimers();
    delete window.matchMedia;
    borrar(Element.prototype, ["animate", "getAnimations", "getBoundingClientRect"]);
    borrar(HTMLElement.prototype, ["offsetHeight", "clientHeight", "clientWidth"]);
    borrar(HTMLImageElement.prototype, ["complete", "naturalWidth"]);
  });

  it("arriba se ve el torii y el destacado tapado no recibe foco", async () => {
    render(<Pantalla />);
    await pasar(100);

    expect(uno(".spot")).toHaveAttribute("inert");
    expect(uno(".copy")).not.toHaveAttribute("inert");
    expect(uno(".spot").classList).not.toContain("vis");
  });

  it("al cruzar muestra el destacado y saca los textos del foco", async () => {
    render(<Pantalla />);
    await bajar(1500);

    expect(uno(".spot").classList).toContain("vis");
    expect(uno(".spot")).not.toHaveAttribute("inert");
    expect(uno(".spot").style.clipPath).toBe("none");
    expect(uno(".copy")).toHaveAttribute("inert");
    expect(uno(".front").style.visibility).toBe("hidden");

    await bajar(0);
    expect(uno(".spot")).toHaveAttribute("inert");
    expect(uno(".copy")).not.toHaveAttribute("inert");
  });

  it("carga el resto de los personajes después y cambia de equipo una sola vez", async () => {
    render(<Pantalla />);
    expect(document.querySelectorAll(".ch img[data-src]")).toHaveLength(15);

    await pasar(1200);
    expect(document.querySelectorAll(".ch img[data-src]")).toHaveLength(0);
    expect(equipo()).toBe("0");

    // StrictMode montó dos veces: con dos relojes saltaría dos equipos.
    await pasar(4100);
    expect(equipo()).toBe("1");
    expect(document.querySelectorAll(".ch.on")).toHaveLength(3);
  });

  it.each([
    ["ya empezaste a cruzar", () => bajar(600)],
    [
      "hay una ficha abierta",
      () => {
        const ficha = document.createElement("div");
        ficha.setAttribute("aria-modal", "true");
        document.body.append(ficha);
      },
    ],
    ["las imágenes no cargaron", () => (cargan = false)],
    ["la pestaña no se ve", () => vi.spyOn(document, "hidden", "get").mockReturnValue(true)],
  ])("no cambia de equipo si %s", async (_, preparar) => {
    render(<Pantalla />);
    await preparar();

    await pasar(11000);

    expect(equipo()).toBe("0");
    vi.restoreAllMocks();
    document.querySelector("[aria-modal]")?.remove();
  });

  it("cuando llegan los títulos no vuelve a empezar", async () => {
    const { rerender } = render(<Pantalla destacados={[]} />);
    await pasar(5300);
    expect(equipo()).toBe("1");

    rerender(<Pantalla />);

    expect(equipo()).toBe("1");
    expect(actual()).toBe(0);
    expect(uno(".spot")).toHaveAttribute("inert");
  });

  it("cambia el destacado al tocar una barra o deslizar", async () => {
    render(<Pantalla />);
    await bajar(1500);
    const spot = uno(".spot");

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Ver Anime 3" })));
    expect(actual()).toBe(2);

    await act(async () => {
      fireEvent.touchStart(spot, { touches: [{ clientX: 200 }] });
      fireEvent.touchEnd(spot, { changedTouches: [{ clientX: 100 }] });
    });
    expect(actual()).toBe(0);

    await act(async () => {
      fireEvent.touchStart(spot, { touches: [{ clientX: 100 }] });
      fireEvent.touchEnd(spot, { changedTouches: [{ clientX: 130 }] });
    });
    expect(actual()).toBe(0);
  });

  it("con reducir movimiento queda quieto", async () => {
    quieto = true;
    render(<Pantalla />);
    await pasar(11000);

    expect(uno("main").classList).toContain("still");
    expect(equipo()).toBe("0");
    expect(document.querySelectorAll(".ch img[data-src]")).toHaveLength(15);
    expect(Element.prototype.animate).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("si la preferencia cambia en vivo, frena y limpia los estilos", async () => {
    render(<Pantalla />);
    await bajar(1500);

    await act(async () => {
      quieto = true;
      avisarCalma.forEach((f) => f());
    });

    expect(uno("main").classList).toContain("still");
    expect(uno(".copy").getAttribute("style") || "").toBe("");
    expect(uno(".spot").getAttribute("style") || "").toBe("");
    expect(uno(".copy")).not.toHaveAttribute("inert");
    expect(uno(".spot").classList).not.toContain("vis");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("al desmontar no deja relojes, cuadros ni listeners", async () => {
    const agregar = vi.spyOn(window, "addEventListener");
    const sacar = vi.spyOn(window, "removeEventListener");
    const { unmount } = render(<Pantalla />);
    await bajar(1500);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
    const cuenta = (espia, tipo) => espia.mock.calls.filter(([t]) => t === tipo).length;
    for (const tipo of ["scroll", "resize"]) {
      expect(cuenta(sacar, tipo)).toBe(cuenta(agregar, tipo));
    }
    expect(animaciones.length).toBeGreaterThan(0);
    animaciones.forEach((a) => expect(a.cancel).toHaveBeenCalled());
    vi.restoreAllMocks();
  });
});
