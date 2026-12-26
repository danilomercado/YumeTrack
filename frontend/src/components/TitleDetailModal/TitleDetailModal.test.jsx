import { StrictMode } from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  addListItemRequest,
  createEpisodeCommentRequest,
  deleteEpisodeCommentRequest,
  getEpisodeCommentsRequest,
  getMyListsRequest,
} from "../../services/communityService";
import { getTitleReviewsRequest } from "../../services/feedService";
import { getTitleCharactersRequest, getTitleDetailRequest } from "../../services/titleService";
import { createUserTitleRequest } from "../../services/userTitleService";
import TitleDetailModal from "./TitleDetailModal";
import useFicha from "./usarFicha";

vi.mock("../../services/communityService", () => ({
  addListItemRequest: vi.fn(),
  createEpisodeCommentRequest: vi.fn(),
  deleteEpisodeCommentRequest: vi.fn(),
  getEpisodeCommentsRequest: vi.fn(),
  getMyListsRequest: vi.fn(),
}));
vi.mock("../../services/feedService", () => ({ getTitleReviewsRequest: vi.fn() }));
vi.mock("../../services/titleService", () => ({
  getTitleDetailRequest: vi.fn(),
  getTitleCharactersRequest: vi.fn(),
}));
vi.mock("../../services/userTitleService", () => ({
  createUserTitleRequest: vi.fn(),
  USER_TITLE_STATUS: { PLANNED: 1, WATCHING: 2, COMPLETED: 3 },
}));

const sesion = vi.hoisted(() => ({ actual: {}, toast: null }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => sesion.actual }));
vi.mock("../../context/ToastContext", () => ({ useToast: () => ({ toast: sesion.toast }) }));

const titulo = {
  id: 7,
  title: "Fullmetal Alchemist: Brotherhood",
  mediaType: "Anime",
  posterImage: "poster.jpg",
  status: "Finalizado",
  episodeCount: 3,
  startDate: "2009-04-05",
};

function Pagina({ elegido = titulo }) {
  const { abrirFicha, ficha } = useFicha();
  return (
    <>
      <button type="button" onClick={(e) => abrirFicha(elegido, e.currentTarget)}>
        <span className="cv">
          <img src="poster.jpg" alt="Pieza" />
        </span>
      </button>
      <TitleDetailModal {...ficha} />
    </>
  );
}

const montar = (props) =>
  render(
    <StrictMode>
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<Pagina {...props} />} />
          <Route path="/login" element={<p>Ingreso</p>} />
        </Routes>
      </MemoryRouter>
    </StrictMode>,
  );

const abrir = async (props) => {
  montar(props);
  await userEvent.click(screen.getByRole("button", { name: "Pieza" }));
  return screen.getByRole("dialog");
};

const cerrada = () => expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

// jsdom no anima: se anota cada animación para poder terminarla a mano.
const conAnimaciones = () => {
  const hechas = [];
  Element.prototype.animate = vi.fn(function animate(cuadros, opciones) {
    const animacion = { nodo: this, cuadros, opciones, cancel: vi.fn(), onfinish: null };
    hechas.push(animacion);
    return animacion;
  });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({
    left: 10,
    top: 20,
    width: 100,
    height: 140,
  });
  return hechas;
};

beforeEach(() => {
  vi.clearAllMocks();
  sesion.actual = { isAuthenticated: true, user: { userName: "yo" } };
  sesion.toast = vi.fn();
  getTitleDetailRequest.mockResolvedValue({ ...titulo, synopsis: "Dos hermanos." });
  getTitleCharactersRequest.mockResolvedValue([]);
  getTitleReviewsRequest.mockResolvedValue([]);
  getEpisodeCommentsRequest.mockResolvedValue([]);
  getMyListsRequest.mockResolvedValue([]);
  createUserTitleRequest.mockResolvedValue({});
});

afterEach(() => {
  delete Element.prototype.animate;
  vi.restoreAllMocks();
  delete window.matchMedia;
});

describe("Ficha: datos", () => {
  it("muestra el detalle, el largo del título y oculta personajes sin datos", async () => {
    const ficha = await abrir();

    expect(await within(ficha).findByText("Dos hermanos.")).toBeInTheDocument();
    expect(ficha).toHaveAttribute("aria-modal", "true");
    expect(within(ficha).getByRole("heading", { level: 1 })).toHaveClass("lg");
    ["Anime", "Finalizado", "3 episodios", "2009"].forEach((dato) =>
      expect(within(ficha).getByText(dato)).toBeInTheDocument(),
    );
    expect(within(ficha).queryByText("Personajes")).not.toBeInTheDocument();
    expect(ficha.closest(".yt")).not.toBeNull();
  });

  it("al llegar el detalle no pierde lo elegido ni repite los pedidos", async () => {
    let llegar;
    getTitleDetailRequest.mockReturnValueOnce(new Promise((ok) => (llegar = ok)));
    const ficha = await abrir();
    await userEvent.click(within(ficha).getByRole("button", { name: "Viendo" }));
    const pedidos = getTitleReviewsRequest.mock.calls.length;

    await act(async () => llegar({ ...titulo, mediaType: "anime", synopsis: "Ya llegó" }));

    expect(within(ficha).getByText("Ya llegó")).toBeInTheDocument();
    expect(within(ficha).getByRole("button", { name: "Viendo" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(getTitleReviewsRequest).toHaveBeenCalledTimes(pedidos);
  });

  it("muestra personajes y reseñas", async () => {
    getTitleCharactersRequest.mockResolvedValue([{ id: 1, name: "Edward", role: "main" }]);
    getTitleReviewsRequest.mockResolvedValue([
      { userTitleId: 4, userName: "sofi", score: 9, likesCount: 2, review: "Enorme" },
    ]);
    const ficha = await abrir();

    expect(await within(ficha).findByText("Edward")).toBeInTheDocument();
    const resena = await within(ficha).findByRole("link", { name: /Enorme/ });
    expect(resena).toHaveAttribute("href", "/reviews/4");
    expect(resena).toHaveTextContent("★ 9/10");
  });

  it("si fallan el detalle o las reseñas, se puede reintentar", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    getTitleDetailRequest.mockRejectedValueOnce(new Error("caída"));
    getTitleReviewsRequest.mockRejectedValue(new Error("caída"));
    const ficha = await abrir();

    const detalle = (await within(ficha).findByText("No se pudo cargar el detalle.")).closest(".vac");
    await userEvent.click(within(detalle).getByRole("button", { name: "Reintentar" }));
    expect(await within(ficha).findByText("Dos hermanos.")).toBeInTheDocument();

    getTitleReviewsRequest.mockResolvedValue([]);
    const resenas = within(ficha).getByText("No se pudieron cargar las reseñas.").closest(".vac");
    await userEvent.click(within(resenas).getByRole("button", { name: "Reintentar" }));
    expect(await within(ficha).findByText(/Podés ser el primero/)).toBeInTheDocument();
  });
});

describe("Ficha: barra y listas", () => {
  it("agrega con el estado y favorito elegidos y se cierra", async () => {
    const ficha = await abrir();

    await userEvent.click(within(ficha).getByRole("button", { name: "Viendo" }));
    await userEvent.click(within(ficha).getByRole("button", { name: "Favorito" }));
    await userEvent.click(within(ficha).getByRole("button", { name: "Agregar a mi lista" }));

    expect(createUserTitleRequest).toHaveBeenCalledWith({
      kitsuId: 7,
      mediaType: "anime",
      status: 2,
      isFavorite: true,
    });
    expect(sesion.toast).toHaveBeenCalledWith(`${titulo.title} está en tu lista`);
    cerrada();
  });

  it("si la API falla avisa y sigue abierta", async () => {
    createUserTitleRequest.mockRejectedValue(new Error("Ese título ya está en tu lista."));
    const ficha = await abrir();

    await userEvent.click(within(ficha).getByRole("button", { name: "Agregar a mi lista" }));

    expect(sesion.toast).toHaveBeenCalledWith("Ese título ya está en tu lista.", "error");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("sin sesión lleva a ingresar sin pedir nada ni ofrecer listas", async () => {
    sesion.actual = { isAuthenticated: false, user: null };
    const ficha = await abrir();
    expect(within(ficha).queryByText("Agregar a una lista")).not.toBeInTheDocument();

    await userEvent.click(within(ficha).getByRole("button", { name: "Agregar a mi lista" }));

    expect(screen.getByText("Ingreso")).toBeInTheDocument();
    expect(createUserTitleRequest).not.toHaveBeenCalled();
    expect(getMyListsRequest).not.toHaveBeenCalled();
    expect(sesion.toast).not.toHaveBeenCalled();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("suma el título a la lista elegida y avisa si falla", async () => {
    getMyListsRequest.mockResolvedValue([
      { token: "a", title: "Una" },
      { token: "b", title: "Otra" },
    ]);
    const ficha = await abrir();

    await userEvent.selectOptions(
      await within(ficha).findByRole("combobox", { name: "Elegí una lista" }),
      "b",
    );
    await userEvent.click(within(ficha).getByRole("button", { name: "Agregar" }));
    expect(addListItemRequest).toHaveBeenCalledWith("b", { kitsuId: 7, mediaType: "Anime" });
    expect(sesion.toast).toHaveBeenCalledWith("Agregado a la lista");

    addListItemRequest.mockRejectedValueOnce(new Error("Ya está en la lista."));
    await userEvent.click(within(ficha).getByRole("button", { name: "Agregar" }));
    expect(sesion.toast).toHaveBeenCalledWith("Ya está en la lista.", "error");
  });

  it("sin listas ofrece crear la primera", async () => {
    const ficha = await abrir();
    expect(
      await within(ficha).findByRole("link", { name: "Crear mi primera lista" }),
    ).toHaveAttribute("href", "/lists");
  });
});

describe("Ficha: hilo por episodio", () => {
  const propio = { id: 1, userName: "yo", content: "Mío", createdAt: "2026-01-01" };
  const ajeno = { id: 2, userName: "sofi", content: "Ajeno", createdAt: "2026-01-01" };

  it("publica en el episodio elegido, respeta los topes y borra solo lo propio", async () => {
    getEpisodeCommentsRequest.mockResolvedValue([propio, ajeno]);
    const ficha = await abrir();
    const siguiente = within(ficha).getByRole("button", { name: "episodio siguiente" });
    expect(within(ficha).getByRole("button", { name: "episodio anterior" })).toBeDisabled();

    await userEvent.click(siguiente);
    expect(getEpisodeCommentsRequest).toHaveBeenLastCalledWith(7, 2, "Anime");
    fireEvent.change(within(ficha).getByRole("spinbutton"), { target: { value: "99" } });
    expect(siguiente).toBeDisabled();

    await userEvent.type(within(ficha).getByRole("textbox", { name: "Tu comentario" }), "Hola");
    await userEvent.click(within(ficha).getByRole("button", { name: "Enviar" }));
    expect(createEpisodeCommentRequest).toHaveBeenCalledWith(7, 3, "Hola", "Anime");

    const borrar = await within(ficha).findAllByRole("button", { name: "Eliminar" });
    expect(borrar).toHaveLength(1);
    await userEvent.click(borrar[0]);
    expect(deleteEpisodeCommentRequest).toHaveBeenCalledWith(1);
    await waitFor(() => expect(within(ficha).queryByText("Mío")).not.toBeInTheDocument());
  });

  it("muestra el error al publicar y al cargar", async () => {
    getEpisodeCommentsRequest.mockRejectedValue(new Error("caída"));
    createEpisodeCommentRequest.mockRejectedValue(new Error("Muy seguido."));
    const ficha = await abrir();

    expect(
      await within(ficha).findByText("No se pudieron cargar los comentarios."),
    ).toBeInTheDocument();
    await userEvent.type(within(ficha).getByRole("textbox", { name: "Tu comentario" }), "Hola");
    await userEvent.click(within(ficha).getByRole("button", { name: "Enviar" }));
    expect(within(ficha).getByText("Muy seguido.")).toBeInTheDocument();
  });

  it("sin sesión manda a ingresar", async () => {
    sesion.actual = { isAuthenticated: false, user: null };
    const ficha = await abrir();

    await userEvent.click(within(ficha).getByRole("button", { name: "Ingresar" }));

    expect(screen.getByText("Ingreso")).toBeInTheDocument();
    expect(createEpisodeCommentRequest).not.toHaveBeenCalled();
  });
});

describe("Ficha: abrir y cerrar", () => {
  it("traba el fondo, toma el foco y lo devuelve al cerrar con Escape, velo o X", async () => {
    montar();
    const pieza = screen.getByRole("button", { name: "Pieza" });

    for (const cerrar of [
      () => userEvent.keyboard("{Escape}"),
      () => userEvent.click(document.querySelector(".veil")),
      () => userEvent.click(screen.getByRole("button", { name: "Cerrar" })),
    ]) {
      await userEvent.click(pieza);
      expect(screen.getByRole("dialog")).toHaveFocus();
      expect(document.documentElement.style.overflow).toBe("hidden");

      await cerrar();
      cerrada();
      expect(document.documentElement.style.overflow).toBe("");
      expect(pieza).toHaveFocus();
    }
    expect(document.querySelector(".fw")).toBeNull();
  });

  it("Tab no sale de la hoja", async () => {
    const ficha = await abrir();
    const primero = within(ficha).getByRole("button", { name: "Cerrar" });
    const ultimo = within(ficha).getByRole("button", { name: "Agregar a mi lista" });

    await userEvent.tab({ shift: true });
    expect(ultimo).toHaveFocus();
    await userEvent.tab();
    expect(primero).toHaveFocus();
  });

  it("la portada vuela; cerrar a mitad del vuelo no deja copias y sale al terminar", async () => {
    const hechas = conAnimaciones();
    const ficha = await abrir();
    const origen = screen.getByAltText("Pieza");
    const copias = () => document.querySelectorAll(".yt > img");

    expect(copias()).toHaveLength(1);
    expect(origen.style.visibility).toBe("hidden");
    // El vuelo que descarta StrictMode queda cancelado: no puede destapar nada.
    const vuelos = hechas.filter((a) => a.nodo.tagName === "IMG");
    expect(vuelos.map((a) => a.cancel.mock.calls.length)).toEqual([1, 0]);

    await userEvent.keyboard("{Escape}");
    expect(copias()).toHaveLength(0);
    expect(origen.style.visibility).toBe("");
    expect(document.documentElement.style.overflow).toBe("");
    expect(ficha).toBeInTheDocument();

    const salida = hechas.find((a) => a.nodo === ficha && a.opciones.duration === 280);
    await userEvent.keyboard("{Escape}");
    expect(hechas.filter((a) => a.opciones.duration === 280)).toHaveLength(1);
    act(() => salida.onfinish());
    cerrada();
  });

  it("con reducir movimiento no anima nada", async () => {
    conAnimaciones();
    window.matchMedia = () => ({
      matches: true,
      addEventListener() {},
      removeEventListener() {},
    });
    await abrir();

    await userEvent.keyboard("{Escape}");

    expect(Element.prototype.animate).not.toHaveBeenCalled();
    cerrada();
  });

  it("desmontar con la ficha abierta no deja nada trabado", async () => {
    conAnimaciones();
    const { unmount } = montar();
    await userEvent.click(screen.getByRole("button", { name: "Pieza" }));

    unmount();

    expect(document.body.querySelector(".fw, .yt > img")).toBeNull();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("ignora un detalle que llega tarde, de la vez anterior", async () => {
    let tarde;
    getTitleDetailRequest.mockReturnValueOnce(new Promise((ok) => (tarde = ok)));
    await abrir();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Pieza" }));

    await act(async () => tarde({ ...titulo, synopsis: "Vieja" }));

    expect(screen.queryByText("Vieja")).not.toBeInTheDocument();
  });
});

describe("Ficha: arrastre", () => {
  const arrastrar = (ficha, { dy, dx = 0, ms = 1000 }) => {
    const toque = (tipo, x, y, t) => {
      const evento = new Event(tipo, { bubbles: true, cancelable: true });
      Object.defineProperty(evento, "touches", { value: [{ clientX: x, clientY: y }] });
      Object.defineProperty(evento, "timeStamp", { value: t });
      act(() => void ficha.dispatchEvent(evento));
      return evento;
    };
    toque("touchstart", 0, 100, 0);
    const movimiento = toque("touchmove", dx, 100 + dy, ms);
    const transform = ficha.style.transform;
    toque("touchend", dx, 100 + dy, ms);
    return { movimiento, transform };
  };

  it("sigue al dedo y vuelve si el tirón es corto y lento", async () => {
    const ficha = await abrir();
    const { transform } = arrastrar(ficha, { dy: 100 });

    expect(transform).toBe("translateY(100px)");
    expect(ficha.style.transform).toBe("");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it.each([
    ["largo", { dy: 170 }],
    ["rápido", { dy: 60, ms: 100 }],
  ])("cierra con un tirón %s", async (_, gesto) => {
    arrastrar(await abrir(), gesto);
    cerrada();
  });

  it("no toma un gesto de costado ni hacia arriba", async () => {
    const ficha = await abrir();

    expect(arrastrar(ficha, { dy: 30, dx: 200, ms: 50 }).movimiento.defaultPrevented).toBe(false);
    expect(arrastrar(ficha, { dy: -300 }).movimiento.defaultPrevented).toBe(false);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("no arrastra si la hoja no está arriba de todo", async () => {
    const ficha = await abrir();
    ficha.querySelector(".scr").scrollTop = 50;

    arrastrar(ficha, { dy: 300 });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
