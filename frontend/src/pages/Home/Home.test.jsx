import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getGlobalFeedRequest, toggleLikeRequest } from "../../services/feedService";
import {
  getTitleDetailRequest,
  getTrendingMangaRequest,
  getTrendingTitlesRequest,
} from "../../services/titleService";
import Home from "./Home";

vi.mock("../../services/feedService", () => ({
  getGlobalFeedRequest: vi.fn(),
  toggleLikeRequest: vi.fn(),
  getTitleReviewsRequest: vi.fn(() => Promise.resolve([])),
}));
vi.mock("../../services/titleService", () => ({
  getTrendingTitlesRequest: vi.fn(),
  getTrendingMangaRequest: vi.fn(),
  getTitleDetailRequest: vi.fn(),
  getTitleCharactersRequest: vi.fn(() => Promise.resolve([])),
}));

const sesion = vi.hoisted(() => ({ actual: {} }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => sesion.actual }));
vi.mock("../../context/ToastContext", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("../../components/EpisodeThread/EpisodeThread", () => ({ default: () => null }));

const titulos = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  title: `Anime ${i + 1}`,
  mediaType: "Anime",
  status: "En emisión",
}));
const resena = {
  userTitleId: 5,
  userId: 9,
  userName: "sofi",
  canonicalTitle: "Berserk",
  review: "Muy buena",
  score: 8,
  likesCount: 2,
  commentsCount: 1,
};

const montar = () =>
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );

describe("Inicio", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sesion.actual = { isAuthenticated: true, user: { id: 1 } };
    getTrendingTitlesRequest.mockResolvedValue(titulos);
    getTrendingMangaRequest.mockResolvedValue([]);
    getGlobalFeedRequest.mockResolvedValue({ data: { items: [resena] } });
  });

  it("reparte los primeros 6 al destacado y el resto al carril", async () => {
    montar();

    const carril = await screen.findByRole("group", { name: "Más en emisión" });
    await within(carril).findByRole("button", { name: "Anime 7" });
    expect(within(carril).getAllByRole("button").map((b) => b.ariaLabel)).toEqual([
      "Anime 7",
      "Anime 8",
    ]);
    expect(screen.getAllByRole("button", { name: /^Ver Anime/ })).toHaveLength(6);
    expect(getTrendingTitlesRequest).toHaveBeenCalledWith(16);
    expect(getTrendingMangaRequest).toHaveBeenCalledWith(10);
  });

  it("muestra la escena mientras la API no responde", () => {
    getTrendingTitlesRequest.mockReturnValue(new Promise(() => {}));
    montar();

    expect(screen.getByRole("heading", { name: "Tu anime y manga, al día." })).toBeInTheDocument();
    expect(screen.getAllByRole("status", { name: "Cargando" }).length).toBeGreaterThan(0);
  });

  it("ofrece reintentar si falla y muestra vacío si no hay nada", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    getTrendingTitlesRequest.mockRejectedValueOnce(new Error("caída"));
    getGlobalFeedRequest.mockResolvedValue({ data: { items: [] } });
    montar();

    const aviso = await screen.findByRole("alert");
    expect(aviso).toHaveTextContent("No se pudieron cargar los animes.");
    expect(screen.getByText("Todavía no hay actividad para mostrar.")).toBeInTheDocument();
    expect(screen.getByText("Todavía no hay títulos para mostrar.")).toBeInTheDocument();

    await userEvent.click(within(aviso).getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("button", { name: "Anime 7" })).toBeInTheDocument();
  });

  it("abre la ficha del título tocado", async () => {
    getTitleDetailRequest.mockResolvedValue(titulos[6]);
    montar();

    await userEvent.click(await screen.findByRole("button", { name: "Anime 7" }));

    expect(screen.getByRole("dialog", { name: "Anime 7" })).toBeInTheDocument();
    expect(getTitleDetailRequest).toHaveBeenCalledWith(7, "Anime");
  });

  it("deshace el me gusta si la API falla", async () => {
    toggleLikeRequest.mockRejectedValue(new Error("caída"));
    montar();
    const boton = await screen.findByRole("button", { name: "Me gusta" });

    await userEvent.click(boton);

    await waitFor(() => expect(boton).toHaveAttribute("aria-pressed", "false"));
    expect(boton).toHaveTextContent("2");
    expect(toggleLikeRequest).toHaveBeenCalledWith(5);
  });

  it("sin sesión no marca ni abre el menú", async () => {
    sesion.actual = { isAuthenticated: false, user: null };
    montar();

    await userEvent.click(await screen.findByRole("button", { name: "Me gusta" }));
    await userEvent.click(screen.getByRole("button", { name: "Más opciones" }));

    expect(toggleLikeRequest).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("el menú de la reseña ofrece seguir, denunciar y bloquear", async () => {
    montar();

    await userEvent.click(await screen.findByRole("button", { name: "Más opciones" }));

    expect(screen.getByRole("button", { name: "Seguir a sofi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bloquear a sofi" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Denunciar" }));
    expect(screen.getByRole("button", { name: "Enviar denuncia" })).toBeInTheDocument();
  });
});
