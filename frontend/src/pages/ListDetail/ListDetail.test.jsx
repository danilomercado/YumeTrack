import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  deleteListRequest,
  getListRequest,
  removeListItemRequest,
  updateListRequest,
} from "../../services/communityService";
import { getTitleDetailRequest } from "../../services/titleService";
import ListDetail from "./ListDetail";

vi.mock("../../services/communityService", () => ({
  getListRequest: vi.fn(),
  updateListRequest: vi.fn(),
  removeListItemRequest: vi.fn(),
  deleteListRequest: vi.fn(),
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

const lista = (extra) => ({
  token: "abc",
  title: "Acción",
  description: "Las que más pegan",
  isPublic: true,
  ownerName: "sofi",
  isOwner: true,
  items: [{ id: 7, kitsuId: "42", canonicalTitle: "Berserk", mediaType: "Manga", note: "El mejor" }],
  ...extra,
});
const montar = () =>
  render(
    <MemoryRouter initialEntries={["/l/abc"]}>
      <Routes>
        <Route path="/l/:token" element={<ListDetail />} />
        <Route path="/lists" element={<p>mis listas</p>} />
      </Routes>
    </MemoryRouter>,
  );
const boton = (name) => screen.getByRole("button", { name });

describe("Lista", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getListRequest.mockResolvedValue(lista());
    updateListRequest.mockResolvedValue({});
    removeListItemRequest.mockResolvedValue({});
    deleteListRequest.mockResolvedValue({});
  });

  it("quien no es dueño la ve sin editar ni quitar y abre la ficha por el id de Kitsu", async () => {
    getListRequest.mockResolvedValue(lista({ isOwner: false }));
    montar();
    expect(await screen.findByText("Las que más pegan")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Editar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Quitar Berserk" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("link", { name: /Berserk/ }));
    expect(getTitleDetailRequest).toHaveBeenCalledWith("42", "Manga");
  });

  it("quien es dueño edita y quita", async () => {
    montar();
    await userEvent.click(await screen.findByRole("button", { name: "Editar" }));
    const nombre = screen.getByRole("textbox", { name: "Nombre de la lista" });
    await userEvent.clear(nombre);
    await userEvent.click(boton("Guardar"));
    expect(updateListRequest).not.toHaveBeenCalled();
    await userEvent.type(nombre, "Nuevo nombre");
    await userEvent.click(boton("Guardar"));
    expect(updateListRequest).toHaveBeenCalledWith("abc", expect.objectContaining({ title: "Nuevo nombre" }));
    expect(await screen.findByRole("heading", { name: "Nuevo nombre" })).toBeInTheDocument();

    await userEvent.click(boton("Quitar Berserk"));
    expect(removeListItemRequest).toHaveBeenCalledWith("abc", 7);
    expect(screen.getByText(/La lista está vacía/)).toBeInTheDocument();
  });

  it("editar una descripción con saltos de línea no los pierde", async () => {
    getListRequest.mockResolvedValue(lista({ description: "Primera línea\nSegunda línea" }));
    montar();
    await userEvent.click(await screen.findByRole("button", { name: "Editar" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Descripción" }), " y más");
    await userEvent.click(boton("Guardar"));
    expect(updateListRequest).toHaveBeenCalledWith(
      "abc",
      expect.objectContaining({ description: "Primera línea\nSegunda línea y más" }),
    );
  });

  it("eliminar pide confirmación y un rechazo se avisa", async () => {
    deleteListRequest.mockRejectedValueOnce(new Error("No podés"));
    montar();
    await userEvent.click(await screen.findByRole("button", { name: "Eliminar" }));
    expect(deleteListRequest).not.toHaveBeenCalled();
    const confirmar = () => within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar" });
    await userEvent.click(confirmar());
    expect(toast).toHaveBeenCalledWith("No podés", "error");

    await userEvent.click(within(screen.getByRole("main")).getByRole("button", { name: "Eliminar" }));
    await userEvent.click(confirmar());
    expect(await screen.findByText("mis listas")).toBeInTheDocument();
  });

  it("si es privada o no existe lo dice, sin reintentar", async () => {
    getListRequest.mockRejectedValue(
      Object.assign(new Error("Esta lista no existe o es privada."), { response: { status: 404 } }),
    );
    montar();
    expect(await screen.findByText("Esta lista no existe o es privada.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
  });
});
