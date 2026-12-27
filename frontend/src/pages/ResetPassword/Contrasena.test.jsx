import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { forgotPasswordRequest, resetPasswordRequest } from "../../services/authService";
import ForgotPassword from "../ForgotPassword/ForgotPassword";
import ResetPassword from "./ResetPassword";

vi.mock("../../services/authService", () => ({
  forgotPasswordRequest: vi.fn(),
  resetPasswordRequest: vi.fn(),
}));
const toast = vi.fn();
vi.mock("../../context/ToastContext", () => ({ useToast: () => ({ toast }) }));

const montar = (ruta) =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/login" element={<p>el ingreso</p>} />
      </Routes>
    </MemoryRouter>,
  );
const pulsar = (name) => userEvent.click(screen.getByRole("button", { name }));
const conEnlace = "/reset-password?email=a%40prueba.test&token=abc";

describe("Recuperar la contraseña", () => {
  beforeEach(() => vi.resetAllMocks());

  it("pide el enlace y responde sin decir si el correo existe", async () => {
    forgotPasswordRequest.mockResolvedValue({});
    montar("/forgot-password");
    await pulsar("Enviar enlace");
    expect(screen.getByRole("alert")).toHaveTextContent("Ingresá tu correo.");
    expect(forgotPasswordRequest).not.toHaveBeenCalled();

    await userEvent.type(screen.getByLabelText("Correo"), "a@prueba.test");
    await pulsar("Enviar enlace");
    expect(forgotPasswordRequest).toHaveBeenCalledWith("a@prueba.test");
    expect(screen.getByRole("status")).toHaveTextContent("Si ese correo está registrado");
  });

  it("si el pedido falla lo anuncia y deja reintentar", async () => {
    forgotPasswordRequest.mockRejectedValue(new Error("Demasiadas solicitudes."));
    montar("/forgot-password");
    await userEvent.type(screen.getByLabelText("Correo"), "a@prueba.test");
    await pulsar("Enviar enlace");
    expect(screen.getByRole("alert")).toHaveTextContent("Demasiadas solicitudes.");
    expect(screen.getByRole("button", { name: "Enviar enlace" })).toBeEnabled();
  });

  it("sin correo o token el enlace no es válido", () => {
    montar("/reset-password?email=a%40prueba.test");
    expect(screen.getByRole("status")).toHaveTextContent("Este enlace no es válido.");
    expect(screen.queryByLabelText("Contraseña nueva")).not.toBeInTheDocument();
  });

  it("no manda contraseñas distintas y muestra el rechazo de la API", async () => {
    resetPasswordRequest.mockRejectedValue(new Error("El enlace no es válido o venció."));
    montar(conEnlace);
    await userEvent.type(screen.getByLabelText("Contraseña nueva"), "Clave-123");
    await userEvent.type(screen.getByLabelText("Repetila"), "otra");
    await pulsar("Cambiar contraseña");
    expect(screen.getByRole("alert")).toHaveTextContent("Las contraseñas no coinciden.");
    expect(resetPasswordRequest).not.toHaveBeenCalled();

    await userEvent.clear(screen.getByLabelText("Repetila"));
    await userEvent.type(screen.getByLabelText("Repetila"), "Clave-123");
    await pulsar("Cambiar contraseña");
    expect(screen.getByRole("alert")).toHaveTextContent("venció");
    expect(toast).not.toHaveBeenCalled();
  });

  it("con un enlace bueno cambia la contraseña y va al ingreso", async () => {
    resetPasswordRequest.mockResolvedValue({});
    montar(conEnlace);
    for (const etiqueta of ["Contraseña nueva", "Repetila"]) {
      const input = screen.getByLabelText(etiqueta);
      expect(input).toHaveAttribute("autocomplete", "new-password");
      await userEvent.type(input, "Clave-123");
    }
    await pulsar("Cambiar contraseña");

    expect(resetPasswordRequest).toHaveBeenCalledWith({
      email: "a@prueba.test",
      token: "abc",
      newPassword: "Clave-123",
    });
    expect(toast).toHaveBeenCalledWith("Contraseña actualizada");
    expect(screen.getByText("el ingreso")).toBeInTheDocument();
  });
});
