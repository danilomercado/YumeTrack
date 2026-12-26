import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getTitleCharactersRequest, getTrendingTitlesRequest } from "../../services/titleService";
import AvatarPicker from "./AvatarPicker";

vi.mock("../../services/titleService", () => ({
  getTitleCharactersRequest: vi.fn(),
  getTrendingTitlesRequest: vi.fn(),
}));
vi.mock("../../services/searchService", () => ({ searchTitlesRequest: vi.fn() }));

const onSelect = vi.fn();
const onClose = vi.fn();
const montar = (extra) =>
  render(<AvatarPicker isOpen currentAvatar={null} onSelect={onSelect} onClose={onClose} {...extra} />);

describe("Elegir foto", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getTrendingTitlesRequest.mockResolvedValue([{ id: 1, title: "Berserk", mediaType: "Anime" }]);
    getTitleCharactersRequest.mockResolvedValue([{ id: 3, name: "Guts", imageUrl: "g.jpg" }]);
  });

  it("elige un título, una cara y la usa; sin foto no se puede quitar", async () => {
    montar();
    expect(screen.getByRole("button", { name: "Quitar foto" })).toBeDisabled();
    await userEvent.click(await screen.findByRole("button", { name: /Berserk/ }));
    expect(screen.getByRole("button", { name: "Usar esta foto" })).toBeDisabled();
    await userEvent.click(await screen.findByRole("button", { name: "Guts" }));
    await userEvent.click(screen.getByRole("button", { name: "Usar esta foto" }));
    expect(onSelect).toHaveBeenCalledWith("g.jpg");
  });

  it("si fallan los personajes lo dice y deja volver", async () => {
    getTitleCharactersRequest.mockRejectedValue(new Error("x"));
    montar();
    await userEvent.click(await screen.findByRole("button", { name: /Berserk/ }));
    expect(await screen.findByText("Este título no tiene personajes cargados.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Volver a los títulos" }));
    expect(screen.getByRole("searchbox")).toBeInTheDocument();
  });

  it("mientras guarda, Escape no cierra", async () => {
    montar({ isSaving: true });
    await userEvent.keyboard("{Escape}");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("si fallan los populares muestra el vacío", async () => {
    getTrendingTitlesRequest.mockRejectedValue(new Error("x"));
    montar();
    expect(await screen.findByText("No encontramos títulos con esa búsqueda.")).toBeInTheDocument();
  });
});
