import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Navbar from "./Navbar";

const sesion = { isAuthenticated: true, user: { userName: "nombre_bien_largo" } };

vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ ...sesion, logout: vi.fn() }) }));
vi.mock("../../services/notificationService", () => ({
  getNotificationsRequest: vi.fn(() => Promise.resolve([])),
  getUnreadCountRequest: vi.fn(() => Promise.reject(new Error("caído"))),
  markNotificationsReadRequest: vi.fn(),
}));

const montar = () =>
  render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>,
  );

describe("Menú", () => {
  beforeEach(() => {
    sesion.isAuthenticated = true;
  });

  it("el acceso al perfil se nombra aunque el nombre esté oculto", () => {
    montar();
    expect(screen.getByRole("link", { name: "Perfil de nombre_bien_largo" })).toHaveAttribute(
      "href",
      "/profile",
    );
  });

  it("sin sesión no hay perfil y se ofrece ingresar", () => {
    sesion.isAuthenticated = false;
    montar();
    expect(screen.queryByRole("link", { name: /Perfil/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Ingresar" }).length).toBeGreaterThan(0);
  });
});
