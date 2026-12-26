import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { followUserRequest, unfollowUserRequest } from "../../services/followService";
import { getProfileStatsRequest } from "../../services/socialService";
import {
  getFollowersRequest,
  getMyProfileRequest,
  updateMyProfileRequest,
} from "../../services/userService";
import { getUserTitlesRequest } from "../../services/userTitleService";
import Profile from "./Profile";

vi.mock("../../services/userService", () => ({
  getFollowersRequest: vi.fn(),
  getFollowingRequest: vi.fn(),
  getMyProfileRequest: vi.fn(),
  updateMyProfileRequest: vi.fn(),
}));
vi.mock("../../services/userTitleService", async (original) => ({
  ...(await original()),
  getUserTitlesRequest: vi.fn(),
}));
vi.mock("../../services/followService", () => ({
  followUserRequest: vi.fn(),
  unfollowUserRequest: vi.fn(),
}));
vi.mock("../../services/socialService", () => ({
  getProfileStatsRequest: vi.fn(),
  blockUserRequest: vi.fn(),
  reportRequest: vi.fn(),
}));
vi.mock("../../services/feedService", () => ({ toggleLikeRequest: vi.fn() }));
// Sin `id`, como queda la sesión después de iniciar.
const sesion = vi.hoisted(() => ({
  user: { id: null, userName: "dani", email: "d@x.com" },
  updateUser: vi.fn(),
}));
vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({ ...sesion, isAuthenticated: true }),
}));
const toast = vi.fn();
vi.mock("../../context/ToastContext", () => ({ useToast: () => ({ toast }) }));

const montar = async () => {
  render(
    <MemoryRouter>
      <Profile />
    </MemoryRouter>,
  );
  await screen.findByRole("heading", { name: "dani" });
};

describe("Mi perfil", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getMyProfileRequest.mockResolvedValue({
      id: 1,
      userName: "dani",
      bio: "Hola",
      avatarUrl: "https://media.kitsu.app/a.jpg",
      followersCount: 1,
      followingCount: 0,
    });
    getUserTitlesRequest.mockResolvedValue([
      { id: 4, externalId: "k4", canonicalTitle: "Berserk", mediaType: "anime", status: 2, score: 9, isFavorite: true, notes: "Enorme" },
    ]);
    getProfileStatsRequest.mockResolvedValue({
      total: 1, completed: 1, watching: 0, planned: 0, onHold: 0, dropped: 0,
      anime: 1, manga: 0, reviews: 1, averageScore: 9,
    });
    getFollowersRequest.mockResolvedValue([{ id: 7, userName: "sofi", isFollowing: false }]);
  });

  it("muestra números, favoritos y la reseña propia sin menú de denuncia", async () => {
    await montar();
    expect(await screen.findByRole("img", { name: "1 completados" })).toBeInTheDocument();
    expect(screen.getByText("Enorme")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Más opciones" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver perfil público" })).toHaveAttribute("href", "/profile/dani");
  });

  it("guarda la bio con la foto actual y avisa si falla", async () => {
    updateMyProfileRequest.mockRejectedValueOnce(new Error("Muy larga"));
    await montar();
    await userEvent.click(screen.getByRole("button", { name: "Bio" }));
    await userEvent.type(screen.getByRole("textbox"), "!");
    await userEvent.click(screen.getByRole("button", { name: "Guardar bio" }));
    expect(updateMyProfileRequest).toHaveBeenCalledWith({
      bio: "Hola!",
      avatarUrl: "https://media.kitsu.app/a.jpg",
    });
    expect(toast).toHaveBeenCalledWith("Muy larga", "error");
    expect(screen.getByRole("textbox")).toHaveValue("Hola!");
  });

  it("abre los seguidores y corrige el estado si ya se seguía", async () => {
    followUserRequest.mockRejectedValue(new Error("Ya estás siguiendo a este usuario."));
    await montar();
    await userEvent.click(screen.getByRole("button", { name: /Seguidores/ }));
    const panel = screen.getByRole("dialog", { name: "Seguidores" });
    await userEvent.click(await within(panel).findByRole("button", { name: "+ Seguir" }));
    expect(await within(panel).findByRole("button", { name: "Siguiendo" })).toBeInTheDocument();
    expect(unfollowUserRequest).not.toHaveBeenCalled();
    expect(toast).not.toHaveBeenCalled();
  });

  it("si los seguidores no cargan deja reintentar", async () => {
    getFollowersRequest.mockRejectedValueOnce(new Error("Sin conexión"));
    await montar();
    await userEvent.click(screen.getByRole("button", { name: /Seguidores/ }));
    await userEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("sofi")).toBeInTheDocument();
  });

  it("si el perfil no carga deja reintentar", async () => {
    getMyProfileRequest.mockRejectedValueOnce(new Error("Sin conexión"));
    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>,
    );
    await userEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "dani" })).toBeInTheDocument());
  });
});
