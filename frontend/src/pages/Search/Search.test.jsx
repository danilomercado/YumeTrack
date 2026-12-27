import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { searchUsersRequest } from "../../services/publicService";
import { searchTitlesRequest } from "../../services/searchService";
import Search from "./Search";

vi.mock("../../services/searchService", () => ({ searchTitlesRequest: vi.fn() }));
vi.mock("../../services/publicService", () => ({ searchUsersRequest: vi.fn() }));
vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({ isAuthenticated: true, user: { userName: "dani" } }),
}));
vi.mock("../../context/ToastContext", () => ({ useToast: () => ({ toast: vi.fn() }) }));

const titulo = (nombre) => ({ id: nombre, title: nombre, mediaType: "Manga", status: "Finalizado" });
const montar = () => render(<Search />, { wrapper: MemoryRouter });
const campo = () => screen.getByRole("searchbox", { name: "Buscar" });

describe("Buscar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    searchTitlesRequest.mockResolvedValue([titulo("Berserk")]);
    searchUsersRequest.mockResolvedValue([
      { userName: "Dani", totalTitles: 1 },
      { userName: "sofi", totalTitles: 4 },
    ]);
  });

  it("antes de escribir lo explica; después muestra títulos y personas, sin uno mismo", async () => {
    montar();
    expect(screen.getByText(/Escribí el nombre de un anime/)).toBeInTheDocument();
    await userEvent.type(campo(), "ber");
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }));

    expect(await screen.findByRole("button", { name: "Berserk" })).toHaveTextContent("Manga, Finalizado");
    expect(screen.getByRole("link", { name: /sofi/ })).toHaveAttribute("href", "/profile/sofi");
    expect(screen.queryByRole("link", { name: /Dani/ })).not.toBeInTheDocument();
  });

  it("una respuesta vieja no pisa a la nueva", async () => {
    let vieja;
    searchTitlesRequest.mockReturnValueOnce(new Promise((ok) => (vieja = ok)));
    montar();
    await userEvent.type(campo(), "uno{Enter}");
    await vi.waitFor(() => expect(searchTitlesRequest).toHaveBeenCalledTimes(1));
    await userEvent.type(campo(), " dos{Enter}");
    await screen.findByRole("button", { name: "Berserk" });
    vieja([titulo("Viejo")]);

    expect(searchTitlesRequest.mock.calls[0][1].signal.aborted).toBe(true);
    expect(screen.queryByRole("button", { name: "Viejo" })).not.toBeInTheDocument();
  });

  it("muestra el error con reintento y después el vacío", async () => {
    searchTitlesRequest.mockRejectedValueOnce(new Error("Sin conexión"));
    montar();
    await userEvent.type(campo(), "zzz{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent("Sin conexión");

    searchTitlesRequest.mockResolvedValue([]);
    searchUsersRequest.mockResolvedValue([]);
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("No encontramos resultados para “zzz”.")).toBeInTheDocument();
  });
});
