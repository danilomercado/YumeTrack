import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  dismissReportRequest,
  getAdminReportsRequest,
  removeReportedContentRequest,
} from "../../services/communityService";
import AdminReports from "./AdminReports";

vi.mock("../../services/communityService", () => ({
  dismissReportRequest: vi.fn(),
  getAdminReportsRequest: vi.fn(),
  removeReportedContentRequest: vi.fn(),
}));
const toast = vi.fn();
vi.mock("../../context/ToastContext", () => ({ useToast: () => ({ toast }) }));

const denuncia = (id, extra) => ({
  id,
  targetType: "review",
  targetId: 7,
  reason: "spam",
  ownerName: "leo",
  reporterName: "ana",
  createdAt: new Date().toISOString(),
  contentExists: true,
  preview: "texto denunciado",
  ...extra,
});
const montar = () =>
  render(
    <MemoryRouter>
      <AdminReports />
    </MemoryRouter>,
  );
const botones = (name) => screen.queryAllByRole("button", { name });

describe("Denuncias", () => {
  beforeEach(() => vi.resetAllMocks());

  it("elimina el contenido y saca todas sus denuncias", async () => {
    getAdminReportsRequest.mockResolvedValue([
      denuncia(1),
      denuncia(2),
      denuncia(3, { targetType: "user", targetId: 9 }),
    ]);
    removeReportedContentRequest.mockResolvedValue({});
    dismissReportRequest.mockResolvedValue({});
    montar();
    expect(await screen.findAllByRole("listitem")).toHaveLength(3);
    // A una persona no se le "elimina contenido".
    expect(botones("Eliminar contenido")).toHaveLength(2);

    await userEvent.click(botones("Eliminar contenido")[0]);
    expect(removeReportedContentRequest).toHaveBeenCalledWith(1);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);

    await userEvent.click(botones("Descartar")[0]);
    expect(dismissReportRequest).toHaveBeenCalledWith(3);
    expect(screen.getByText("No hay denuncias pendientes. Todo tranquilo.")).toBeInTheDocument();
  });

  it("si la acción falla, la denuncia queda y se avisa", async () => {
    getAdminReportsRequest.mockResolvedValue([denuncia(1)]);
    dismissReportRequest.mockRejectedValue(new Error("No se pudo."));
    montar();
    await userEvent.click(await screen.findByRole("button", { name: "Descartar" }));
    expect(toast).toHaveBeenCalledWith("No se pudo.", "error");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("sin permiso lo dice y no ofrece reintentar", async () => {
    getAdminReportsRequest.mockRejectedValue({ response: { status: 403 } });
    montar();
    expect(await screen.findByRole("alert")).toHaveTextContent("no tiene permisos de administración");
    expect(botones("Reintentar")).toHaveLength(0);
  });

  it("si no cargan deja reintentar", async () => {
    getAdminReportsRequest.mockRejectedValueOnce(new Error("caído")).mockResolvedValue([]);
    montar();
    expect(await screen.findByRole("alert")).toHaveTextContent("caído");
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText(/No hay denuncias pendientes/)).toBeInTheDocument();
  });
});
