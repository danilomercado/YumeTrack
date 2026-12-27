import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createListRequest, getMyListsRequest } from "../../services/communityService";
import Lists from "./Lists";

vi.mock("../../services/communityService", () => ({
  getMyListsRequest: vi.fn(),
  createListRequest: vi.fn(),
}));
const toast = vi.fn();
vi.mock("../../context/ToastContext", () => ({ useToast: () => ({ toast }) }));

const montar = () =>
  render(
    <MemoryRouter initialEntries={["/lists"]}>
      <Routes>
        <Route path="/lists" element={<Lists />} />
        <Route path="/l/:token" element={<p>la lista</p>} />
      </Routes>
    </MemoryRouter>,
  );
const crear = () => screen.getByRole("button", { name: "Crear lista" });
const nombre = () => screen.getByRole("textbox", { name: "Nombre de la lista" });

describe("Mis listas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getMyListsRequest.mockResolvedValue([
      { token: "abc", title: "Acción", isPublic: false, itemsCount: 1, covers: ["a.jpg", null] },
    ]);
  });

  it("muestra las listas y crea una con lo escrito", async () => {
    createListRequest.mockResolvedValue({ token: "nueva" });
    montar();
    expect(await screen.findByRole("link", { name: /Acción/ })).toHaveTextContent("Privada, 1 título");
    await userEvent.type(nombre(), "Lo mejor");
    await userEvent.click(crear());

    expect(createListRequest).toHaveBeenCalledWith({ title: "Lo mejor", description: "", isPublic: true });
    expect(await screen.findByText("la lista")).toBeInTheDocument();
  });

  it("sin nombre no crea y un rechazo de la API se avisa", async () => {
    createListRequest.mockRejectedValue(new Error("Llegaste al máximo de listas."));
    montar();
    await userEvent.click(crear());
    expect(createListRequest).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith("Poné un nombre para la lista", "error");

    await userEvent.type(nombre(), "Otra");
    await userEvent.click(crear());
    expect(toast).toHaveBeenCalledWith("Llegaste al máximo de listas.", "error");
    expect(nombre()).toHaveValue("Otra");
  });

  it("si no cargan, deja reintentar y después muestra el vacío", async () => {
    getMyListsRequest.mockRejectedValueOnce(new Error("caído")).mockResolvedValue([]);
    montar();
    await userEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText(/Todavía no armaste ninguna lista/)).toBeInTheDocument();
  });
});
