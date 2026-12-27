import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getGlobalFeedRequest } from "../../services/feedService";
import { getCatalogMangaRequest, getCatalogTitlesRequest } from "../../services/titleService";
import Catalog from "./Catalog";

vi.mock("../../services/titleService", async (original) => ({
  ...(await original()),
  getCatalogTitlesRequest: vi.fn(),
  getCatalogMangaRequest: vi.fn(),
}));
vi.mock("../../services/feedService", () => ({
  getGlobalFeedRequest: vi.fn(),
  getFollowingFeedRequest: vi.fn(),
  toggleLikeRequest: vi.fn(),
}));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ isAuthenticated: false }) }));
vi.mock("../../context/ToastContext", () => ({ useToast: () => ({ toast: vi.fn() }) }));

const titulos = (desde, cuantos, mediaType = "Anime") =>
  Array.from({ length: cuantos }, (_, i) => ({ id: desde + i, title: `Titulo ${desde + i}`, mediaType }));

const montar = () => render(<Catalog />, { wrapper: MemoryRouter });
const boton = (name) => screen.getByRole("button", { name });

describe("Catálogo", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getCatalogTitlesRequest.mockResolvedValue(titulos(0, 20));
    getCatalogMangaRequest.mockResolvedValue(titulos(100, 2, "Manga"));
    getGlobalFeedRequest.mockResolvedValue({ data: { items: [], hasMore: false } });
  });

  it("carga más desde donde quedó y avisa cuando se terminan", async () => {
    montar();
    await screen.findByRole("button", { name: "Titulo 0" });
    getCatalogTitlesRequest.mockResolvedValue(titulos(20, 3));
    await userEvent.click(boton("Cargar más"));

    expect(await screen.findByRole("button", { name: "Titulo 22" })).toBeInTheDocument();
    expect(getCatalogTitlesRequest).toHaveBeenLastCalledWith(20, 20);
    expect(screen.getByText("No hay más títulos para cargar.")).toBeInTheDocument();
  });

  it("si falla cargar más, conserva lo cargado y deja reintentar", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    montar();
    await screen.findByRole("button", { name: "Titulo 0" });
    getCatalogTitlesRequest.mockRejectedValueOnce(new Error("caído"));
    await userEvent.click(boton("Cargar más"));

    expect(await screen.findByText("No se pudieron cargar más títulos.")).toBeInTheDocument();
    expect(boton("Titulo 0")).toBeInTheDocument();
    getCatalogTitlesRequest.mockResolvedValue(titulos(20, 1));
    await userEvent.click(boton("Reintentar"));
    expect(await screen.findByRole("button", { name: "Titulo 20" })).toBeInTheDocument();
  });

  it("una respuesta de anime que llega tarde no pisa la pestaña de manga", async () => {
    let responder;
    getCatalogTitlesRequest.mockReturnValue(new Promise((ok) => (responder = ok)));
    montar();
    await userEvent.click(boton("Manga"));
    await screen.findByRole("button", { name: "Titulo 100" });
    responder(titulos(0, 5));

    expect(screen.queryByRole("button", { name: "Titulo 0" })).not.toBeInTheDocument();
  });

  it("las reseñas muestran vacío y Siguiendo pide ingresar sin sesión", async () => {
    montar();
    await userEvent.click(boton("Feed global"));
    expect(await screen.findByText("Todavía no hay reseñas públicas para mostrar.")).toBeInTheDocument();
    await userEvent.click(boton("Siguiendo"));
    expect(screen.getByRole("link", { name: "Ir a login" })).toHaveAttribute("href", "/login");
  });
});
