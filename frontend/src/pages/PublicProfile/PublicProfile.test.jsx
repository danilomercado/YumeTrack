import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { followUserRequest } from "../../services/followService";
import { getPublicProfileRequest } from "../../services/publicService";
import PublicProfile from "./PublicProfile";

vi.mock("../../services/publicService", () => ({ getPublicProfileRequest: vi.fn() }));
vi.mock("../../services/followService", () => ({
  followUserRequest: vi.fn(),
  unfollowUserRequest: vi.fn(),
}));
vi.mock("../../services/chatService", () => ({ startConversationRequest: vi.fn() }));
vi.mock("../../services/socialService", () => ({
  getProfileStatsRequest: vi.fn(() => Promise.resolve(null)),
  blockUserRequest: vi.fn(),
  reportRequest: vi.fn(),
}));
const sesion = vi.hoisted(() => ({ actual: {} }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => sesion.actual }));
vi.mock("../../context/ChatContext", () => ({ useChat: () => ({ openChat: vi.fn() }) }));
const toast = vi.fn();
vi.mock("../../context/ToastContext", () => ({ useToast: () => ({ toast }) }));

const perfil = {
  id: 2,
  userName: "sofi",
  totalTitles: 3,
  favoritesCount: 0,
  followersCount: 4,
  followingCount: 1,
  isFollowing: false,
  titles: [
    { id: 1, externalId: "k1", canonicalTitle: "Berserk", mediaType: "anime", status: 2, progress: 25, score: 9, isFavorite: false, notes: "Brutal" },
  ],
};

const montar = (ruta = "/profile/sofi") =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/profile/:username" element={<PublicProfile />} />
        <Route path="/profile" element={<p>mi perfil</p>} />
        <Route path="/login" element={<p>ingreso</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe("Perfil público", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sesion.actual = { isAuthenticated: true, user: { userName: "dani" } };
    getPublicProfileRequest.mockResolvedValue(perfil);
  });

  it("muestra la lista con su reseña, sin pestaña de favoritos si no hay, y deja seguir", async () => {
    followUserRequest.mockResolvedValue({});
    montar();
    expect(await screen.findByText("Brutal")).toBeInTheDocument();
    expect(screen.getByText("Completado, 25 ep, ★ 9")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Favoritos" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "+ Seguir" }));
    expect(followUserRequest).toHaveBeenCalledWith(2);
    expect(await screen.findByRole("button", { name: "Siguiendo" })).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("si seguir falla avisa y no cambia el número", async () => {
    followUserRequest.mockRejectedValue(new Error("No podés seguir a este usuario."));
    montar();
    await userEvent.click(await screen.findByRole("button", { name: "+ Seguir" }));
    expect(toast).toHaveBeenCalledWith("No podés seguir a este usuario.", "error");
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  it("sin sesión no ofrece seguir ni mensaje, y el menú manda a ingresar", async () => {
    sesion.actual = { isAuthenticated: false, user: null };
    montar();
    await userEvent.click(await screen.findByRole("button", { name: "Más opciones" }));
    expect(screen.queryByRole("button", { name: "Mensaje" })).not.toBeInTheDocument();
    expect(screen.getByText("ingreso")).toBeInTheDocument();
  });

  it("si sos vos manda a tu perfil", () => {
    montar("/profile/Dani");
    expect(screen.getByText("mi perfil")).toBeInTheDocument();
    expect(getPublicProfileRequest).not.toHaveBeenCalled();
  });

  it("usuario inexistente: avisa sin reintentar", async () => {
    getPublicProfileRequest.mockRejectedValue(
      Object.assign(new Error("Usuario no encontrado."), { response: { status: 404 } }),
    );
    montar();
    expect(await screen.findByText("Usuario no encontrado.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
  });

  it("error del servidor: deja reintentar", async () => {
    getPublicProfileRequest.mockRejectedValueOnce(new Error("Sin conexión"));
    montar();
    await userEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("heading", { name: "sofi" })).toBeInTheDocument();
  });
});
