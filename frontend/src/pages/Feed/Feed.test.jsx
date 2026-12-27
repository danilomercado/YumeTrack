import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getGlobalFeedRequest, toggleLikeRequest } from "../../services/feedService";
import { followUserRequest } from "../../services/followService";
import { blockUserRequest, getActivityRequest, getSuggestionsRequest } from "../../services/socialService";
import Feed from "./Feed";

vi.mock("../../services/feedService", () => ({
  getGlobalFeedRequest: vi.fn(),
  getFollowingFeedRequest: vi.fn(),
  toggleLikeRequest: vi.fn(),
}));
vi.mock("../../services/socialService", () => ({
  getActivityRequest: vi.fn(),
  getSuggestionsRequest: vi.fn(),
  blockUserRequest: vi.fn(),
  reportRequest: vi.fn(),
}));
vi.mock("../../services/followService", () => ({
  followUserRequest: vi.fn(),
  unfollowUserRequest: vi.fn(),
}));
const sesion = vi.hoisted(() => ({ actual: {} }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => sesion.actual }));
const toast = vi.fn();
vi.mock("../../context/ToastContext", () => ({ useToast: () => ({ toast }) }));

const resena = (id, userName) => ({
  userTitleId: id,
  userId: id,
  userName,
  canonicalTitle: `Titulo ${id}`,
  review: `Reseña ${id}`,
  likesCount: 2,
});
const pagina = (items, hasMore = false) => ({ data: { items, hasMore } });
const montar = () => render(<Feed />, { wrapper: MemoryRouter });
const boton = (name) => screen.getByRole("button", { name });

describe("Feed", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sesion.actual = { isAuthenticated: true, user: { userName: "dani" } };
    getGlobalFeedRequest.mockResolvedValue(pagina([resena(1, "sofi"), resena(2, "Dani")], true));
    getSuggestionsRequest.mockResolvedValue([{ id: 9, userName: "leo", titlesCount: 3, followersCount: 1 }]);
  });

  it("muestra reseñas y sugerencias, sin menú en la propia, y pagina", async () => {
    followUserRequest.mockResolvedValue({});
    montar();
    expect(await screen.findByText("Reseña 1")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Más opciones" })).toHaveLength(1);
    await userEvent.click(await screen.findByRole("button", { name: "+ Seguir" }));
    expect(followUserRequest).toHaveBeenCalledWith(9);

    getGlobalFeedRequest.mockResolvedValue(pagina([resena(3, "ana")]));
    await userEvent.click(boton("Cargar más"));
    expect(await screen.findByText("Reseña 3")).toBeInTheDocument();
    expect(getGlobalFeedRequest).toHaveBeenLastCalledWith({ page: 2, pageSize: 10 });
    expect(screen.queryByRole("button", { name: "Cargar más" })).not.toBeInTheDocument();
  });

  it("revierte el me gusta si la API falla y saca la reseña de quien se bloquea", async () => {
    toggleLikeRequest.mockRejectedValue(new Error("no"));
    blockUserRequest.mockResolvedValue({});
    montar();
    await screen.findByText("Reseña 1");
    const meGusta = screen.getAllByRole("button", { name: "Me gusta" })[0];
    await userEvent.click(meGusta);
    expect(meGusta).toHaveTextContent("2");
    expect(meGusta).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(boton("Más opciones"));
    await userEvent.click(boton("Bloquear a sofi"));
    await userEvent.click(boton("Bloquear"));
    expect(blockUserRequest).toHaveBeenCalledWith(1);
    expect(screen.queryByText("Reseña 1")).not.toBeInTheDocument();
  });

  it("la actividad va en filas; vacía ofrece a quién seguir", async () => {
    getActivityRequest.mockResolvedValueOnce({
      items: [{ id: 1, userName: "sofi", type: "completed", titleName: "Monster", mediaType: "Manga" }],
      hasMore: false,
    });
    montar();
    await userEvent.click(boton("Actividad"));
    expect(await screen.findByText("Terminado")).toBeInTheDocument();
    expect(screen.getByRole("listitem")).toHaveTextContent("sofi terminó de leer Monster");

    getActivityRequest.mockResolvedValue({ items: [], hasMore: false });
    await userEvent.click(boton("Feed global"));
    await userEvent.click(boton("Actividad"));
    expect(await screen.findByText("Todavía no hay actividad de la gente que seguís.")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "+ Seguir" })).toBeInTheDocument();
  });

  it("con error deja reintentar; sin sesión no pide sugerencias y manda a ingresar", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    sesion.actual = { isAuthenticated: false, user: null };
    getGlobalFeedRequest.mockRejectedValueOnce(new Error("caído"));
    montar();
    await userEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Reseña 1")).toBeInTheDocument();
    expect(getSuggestionsRequest).not.toHaveBeenCalled();
    await userEvent.click(boton("Siguiendo"));
    expect(screen.getByRole("link", { name: "Ir a login" })).toBeInTheDocument();
  });
});
