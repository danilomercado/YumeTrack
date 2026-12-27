import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  deleteUserTitleRequest,
  getUserTitlesRequest,
  updateUserTitleRequest,
} from "../../services/userTitleService";
import { getTitleDetailRequest } from "../../services/titleService";
import MyList from "./MyList";

vi.mock("../../services/userTitleService", async (original) => ({
  ...(await original()),
  getUserTitlesRequest: vi.fn(),
  updateUserTitleRequest: vi.fn(),
  deleteUserTitleRequest: vi.fn(),
}));
vi.mock("../../services/titleService", async (original) => ({
  ...(await original()),
  getTitleDetailRequest: vi.fn(() => new Promise(() => {})),
  getTitleCharactersRequest: vi.fn(() => Promise.resolve([])),
}));
vi.mock("../../services/feedService", () => ({
  getTitleReviewsRequest: vi.fn(() => Promise.resolve([])),
}));
vi.mock("../../components/EpisodeThread/EpisodeThread", () => ({ default: () => null }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ isAuthenticated: false }) }));
const toast = vi.fn();
vi.mock("../../context/ToastContext", () => ({ useToast: () => ({ toast }) }));

const fila = (id, extra) => ({
  id,
  externalId: `k${id}`,
  canonicalTitle: `Titulo ${id}`,
  mediaType: "anime",
  status: 1,
  progress: 2,
  score: 8,
  isFavorite: false,
  notes: null,
  episodeCount: 12,
  ...extra,
});

const tarjeta = (nombre) => screen.getByRole("heading", { name: nombre }).closest("article");
const montar = async () => {
  render(<MyList />, { wrapper: MemoryRouter });
  await screen.findByRole("heading", { name: "Titulo 1" });
};

describe("Mi lista", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getUserTitlesRequest.mockResolvedValue([
      fila(1),
      fila(2, { status: 2, progress: 100, episodeCount: 200 }),
    ]);
    updateUserTitleRequest.mockResolvedValue({});
    deleteUserTitleRequest.mockResolvedValue({});
  });

  it("dibuja un tramo por episodio hasta 60 y una sola barra con más", async () => {
    await montar();
    expect(within(tarjeta("Titulo 1")).getByRole("img", { name: "2 de 12" }).children).toHaveLength(12);
    expect(within(tarjeta("Titulo 2")).getByRole("img", { name: "100 de 200" }).children).toHaveLength(1);
  });

  it("guarda lo editado, cierra y no pierde lo editado en otra fila", async () => {
    await montar();
    await userEvent.click(within(tarjeta("Titulo 2")).getByRole("button", { name: "Favorito" }));

    const uno = tarjeta("Titulo 1");
    const editar = within(uno).getByRole("button", { name: "Editar" });
    await userEvent.click(editar);
    await userEvent.click(within(uno).getByRole("button", { name: "Uno más" }));
    await userEvent.type(within(uno).getByPlaceholderText(/Escribí tu opinión/), "Genial");
    await userEvent.click(within(uno).getByRole("button", { name: "Guardar cambios" }));

    expect(updateUserTitleRequest).toHaveBeenCalledWith(1, {
      status: 1,
      progress: 3,
      score: 8,
      isFavorite: false,
      notes: "Genial",
    });
    await waitFor(() => expect(editar).toHaveAttribute("aria-expanded", "false"));
    expect(within(tarjeta("Titulo 2")).getByText("Sin guardar")).toBeInTheDocument();
  });

  it("recorta progreso y puntaje fuera de rango", async () => {
    await montar();
    const uno = tarjeta("Titulo 1");
    await userEvent.click(within(uno).getByRole("button", { name: "Editar" }));
    const puntaje = within(uno).getByLabelText("Puntaje (0 a 10)");
    await userEvent.clear(puntaje);
    await userEvent.type(puntaje, "99");
    expect(puntaje).toHaveValue(10);
    const progreso = within(uno).getByRole("spinbutton", { name: /Progreso/ });
    await userEvent.clear(progreso);
    await userEvent.type(progreso, "50");
    expect(progreso).toHaveValue(12);
    expect(within(uno).getByRole("button", { name: "Uno más" })).toBeDisabled();
  });

  it("filtra por el estado guardado, no por el que se está eligiendo", async () => {
    await montar();
    await userEvent.click(screen.getByRole("button", { name: "Viendo" }));
    expect(screen.queryByRole("heading", { name: "Titulo 2" })).not.toBeInTheDocument();

    const uno = tarjeta("Titulo 1");
    await userEvent.click(within(uno).getByRole("button", { name: "Editar" }));
    await userEvent.selectOptions(within(uno).getByRole("combobox"), "4");
    expect(uno).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Abandonado" }));
    expect(screen.getByText("No tenés títulos en esta vista.")).toBeInTheDocument();
  });

  it("si guardar falla avisa y deja el cambio sin guardar", async () => {
    updateUserTitleRequest.mockRejectedValue(new Error("Progreso inválido"));
    await montar();
    const uno = tarjeta("Titulo 1");
    await userEvent.click(within(uno).getByRole("button", { name: "Favorito" }));
    // El primero es el de la fila cerrada; el del formulario está oculto por CSS.
    await userEvent.click(within(uno).getAllByRole("button", { name: "Guardar cambios" })[0]);
    expect(toast).toHaveBeenCalledWith("Progreso inválido", "error");
    expect(within(uno).getByText("Sin guardar")).toBeInTheDocument();
  });

  it("pide confirmación antes de eliminar", async () => {
    await montar();
    const uno = tarjeta("Titulo 1");
    await userEvent.click(within(uno).getByRole("button", { name: "Editar" }));
    await userEvent.click(within(uno).getByRole("button", { name: "Eliminar" }));
    const panel = screen.getByRole("dialog", { name: "Eliminar título" });
    await userEvent.click(within(panel).getByRole("button", { name: "Cancelar" }));
    expect(deleteUserTitleRequest).not.toHaveBeenCalled();

    await userEvent.click(within(uno).getByRole("button", { name: "Eliminar" }));
    await userEvent.click(
      within(screen.getByRole("dialog", { name: "Eliminar título" })).getByRole("button", {
        name: "Eliminar",
      }),
    );
    expect(deleteUserTitleRequest).toHaveBeenCalledWith(1);
    await waitFor(() => expect(uno).not.toBeInTheDocument());
  });

  it("abre la ficha con el id de Kitsu", async () => {
    await montar();
    await userEvent.click(screen.getByRole("button", { name: "Titulo 1" }));
    expect(getTitleDetailRequest).toHaveBeenCalledWith("k1", "anime");
  });

  it("si la carga falla deja reintentar", async () => {
    getUserTitlesRequest.mockRejectedValueOnce(new Error("Sin conexión"));
    render(<MyList />, { wrapper: MemoryRouter });
    await userEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("heading", { name: "Titulo 1" })).toBeInTheDocument();
  });
});
