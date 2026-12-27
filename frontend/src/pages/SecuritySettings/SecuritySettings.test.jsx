import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  changePasswordRequest,
  disableMfaRequest,
  enableMfaRequest,
  getMfaStatusRequest,
  setupMfaRequest,
} from "../../services/securityService";
import SecuritySettings from "./SecuritySettings";

vi.mock("../../services/securityService", () => ({
  changePasswordRequest: vi.fn(),
  disableMfaRequest: vi.fn(),
  enableMfaRequest: vi.fn(),
  getMfaStatusRequest: vi.fn(),
  setupMfaRequest: vi.fn(),
}));
vi.mock("qrcode", () => ({ default: { toDataURL: vi.fn(async () => "data:qr") } }));
const toast = vi.fn();
vi.mock("../../context/ToastContext", () => ({ useToast: () => ({ toast }) }));

const APAGADA = { enabled: false, recoveryCodesLeft: 0 };
const PRENDIDA = { enabled: true, recoveryCodesLeft: 9 };
const montar = () =>
  render(
    <MemoryRouter>
      <SecuritySettings />
    </MemoryRouter>,
  );
const pulsar = async (name) => userEvent.click(await screen.findByRole("button", { name }));
const escribir = (etiqueta, texto) =>
  userEvent.type(screen.getByLabelText(etiqueta), texto);

describe("Seguridad", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    getMfaStatusRequest.mockResolvedValue(APAGADA);
    setupMfaRequest.mockResolvedValue({ secret: "SECRETO", otpAuthUri: "otpauth://x" });
  });

  it("activa la verificación y muestra los códigos una vez", async () => {
    getMfaStatusRequest.mockResolvedValueOnce(APAGADA).mockResolvedValue(PRENDIDA);
    enableMfaRequest.mockResolvedValue({ recoveryCodes: ["AAAA-1111", "BBBB-2222"] });
    montar();
    await pulsar("Activar verificación en dos pasos");
    expect(await screen.findByText("SECRETO")).toBeInTheDocument();
    const codigo = screen.getByLabelText("Código de 6 dígitos");
    expect(codigo).toHaveAttribute("autocomplete", "one-time-code");
    expect(codigo).toHaveAttribute("inputmode", "numeric");
    expect(codigo).toHaveAttribute("maxlength", "6");
    await userEvent.type(codigo, "123456");
    await pulsar("Confirmar y activar");

    expect(enableMfaRequest).toHaveBeenCalledWith("123456");
    expect(await screen.findByText("AAAA-1111")).toBeInTheDocument();
    expect(screen.getByText("Activada")).toBeInTheDocument();
    await pulsar("Ya los guardé");
    expect(screen.queryByText("AAAA-1111")).not.toBeInTheDocument();
    expect(screen.getByText("Te quedan 9 códigos de recuperación.")).toBeInTheDocument();
  });

  it("un código malo no activa", async () => {
    enableMfaRequest.mockRejectedValue(new Error("El código no es correcto."));
    montar();
    await pulsar("Activar verificación en dos pasos");
    await userEvent.type(await screen.findByLabelText("Código de 6 dígitos"), "000000");
    await pulsar("Confirmar y activar");
    expect(await screen.findByRole("alert")).toHaveTextContent("El código no es correcto.");
    expect(screen.getByText("Desactivada")).toBeInTheDocument();
  });

  it("desactiva con contraseña y código, y muestra el rechazo", async () => {
    getMfaStatusRequest
      .mockResolvedValueOnce(PRENDIDA)
      .mockResolvedValue(APAGADA);
    disableMfaRequest
      .mockRejectedValueOnce(new Error("La contraseña no es correcta."))
      .mockResolvedValue({});
    montar();
    await pulsar("Desactivar");
    await escribir("Tu contraseña", "Clave-123");
    await escribir("Código de la app o de recuperación", "AAAA-1111");
    await pulsar("Confirmar");
    expect(await screen.findByRole("alert")).toHaveTextContent("La contraseña no es correcta.");
    expect(screen.getByText("Activada")).toBeInTheDocument();

    await pulsar("Confirmar");
    expect(disableMfaRequest).toHaveBeenLastCalledWith({ password: "Clave-123", code: "AAAA-1111" });
    expect(await screen.findByText("Desactivada")).toBeInTheDocument();
    expect(toast).toHaveBeenCalledWith("Verificación en dos pasos desactivada");
  });

  it("activada con el refresco caído, igual figura activada", async () => {
    getMfaStatusRequest.mockResolvedValueOnce(APAGADA).mockRejectedValue(new Error("caído"));
    enableMfaRequest.mockResolvedValue({ recoveryCodes: ["AAAA-1111", "BBBB-2222"] });
    montar();
    await pulsar("Activar verificación en dos pasos");
    await userEvent.type(await screen.findByLabelText("Código de 6 dígitos"), "123456");
    await pulsar("Confirmar y activar");

    expect(await screen.findByRole("alert")).toHaveTextContent("caído");
    expect(screen.getByText("Activada")).toBeInTheDocument();
    await pulsar("Ya los guardé");
    expect(screen.getByText("Te quedan 2 códigos de recuperación.")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Activar verificación en dos pasos" }),
    ).not.toBeInTheDocument();
  });

  it("desactivada con el refresco caído, igual figura desactivada", async () => {
    getMfaStatusRequest.mockResolvedValueOnce(PRENDIDA).mockRejectedValue(new Error("caído"));
    disableMfaRequest.mockResolvedValue({});
    montar();
    await pulsar("Desactivar");
    await escribir("Tu contraseña", "Clave-123");
    await escribir("Código de la app o de recuperación", "AAAA-1111");
    await pulsar("Confirmar");

    expect(await screen.findByRole("alert")).toHaveTextContent("caído");
    expect(screen.getByText("Desactivada")).toBeInTheDocument();
  });

  it("si el estado no carga deja reintentar", async () => {
    getMfaStatusRequest.mockRejectedValueOnce(new Error("caído")).mockResolvedValue(APAGADA);
    montar();
    expect(await screen.findByRole("alert")).toHaveTextContent("caído");
    await pulsar("Reintentar");
    expect(await screen.findByText("Desactivada")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("cambia la contraseña solo si las nuevas coinciden y muestra el rechazo", async () => {
    changePasswordRequest
      .mockRejectedValueOnce(new Error("La contraseña actual no es correcta."))
      .mockResolvedValue({});
    montar();
    expect(screen.getByLabelText("Contraseña actual")).toHaveAttribute("autocomplete", "current-password");
    expect(screen.getByLabelText("Contraseña nueva")).toHaveAttribute("autocomplete", "new-password");
    await escribir("Contraseña actual", "vieja-123");
    await escribir("Contraseña nueva", "Clave-123");
    await escribir("Repetí la nueva", "otra");
    await pulsar("Guardar");
    expect(screen.getByRole("alert")).toHaveTextContent("no coinciden");
    expect(changePasswordRequest).not.toHaveBeenCalled();

    await userEvent.clear(screen.getByLabelText("Repetí la nueva"));
    await escribir("Repetí la nueva", "Clave-123");
    await pulsar("Guardar");
    expect(await screen.findByRole("alert")).toHaveTextContent("actual no es correcta");

    await pulsar("Guardar");
    expect(changePasswordRequest).toHaveBeenLastCalledWith({
      currentPassword: "vieja-123",
      newPassword: "Clave-123",
    });
    expect(toast).toHaveBeenCalledWith("Contraseña actualizada");
    expect(screen.getByLabelText("Contraseña actual")).toHaveValue("");
  });
});
