import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  loginMfaRequest,
  loginRequest,
  registerRequest,
} from "../../services/authService";
import Ingreso from "./Ingreso";

vi.mock("../../services/authService", () => ({
  loginRequest: vi.fn(),
  loginMfaRequest: vi.fn(),
  registerRequest: vi.fn(),
}));
const login = vi.fn();
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ login }) }));

const montar = (ruta = "/login") =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route element={<Ingreso />}>
          <Route path="/login" element={null} />
          <Route path="/register" element={null} />
        </Route>
        <Route path="/" element={<p>el inicio</p>} />
        <Route path="/search" element={<p>el buscador</p>} />
      </Routes>
    </MemoryRouter>,
  );

// El formulario que no se ve queda en el documento: se busca en el visible.
const visible = (selector) => document.querySelector(`form.on ${selector}`);
const campo = (nombre) =>
  [...document.querySelectorAll("form.on label")]
    .find((label) => label.textContent === nombre)
    .querySelector("input");
const enviar = () => userEvent.click(visible("button[type=submit]"));
const boton = (texto) =>
  [...document.querySelectorAll("form.on button")].find((b) => b.textContent === texto);
const aviso = () => visible("[role=alert]")?.textContent;

const completarIngreso = async () => {
  await userEvent.type(campo("Correo"), "a@prueba.test");
  await userEvent.type(campo("Contraseña"), "Clave-123");
};

describe("Ingreso y registro", () => {
  beforeEach(() => vi.resetAllMocks());

  it("entra con correo y contraseña", async () => {
    loginRequest.mockResolvedValue({ token: "t" });
    montar();
    expect(campo("Correo")).toHaveAttribute("autocomplete", "email");
    expect(campo("Contraseña")).toHaveAttribute("autocomplete", "current-password");
    await completarIngreso();
    await enviar();

    expect(loginRequest).toHaveBeenCalledWith({ email: "a@prueba.test", password: "Clave-123" });
    expect(login).toHaveBeenCalledWith({ token: "t" });
    expect(screen.getByText("el inicio")).toBeInTheDocument();
  });

  it("sin datos no pide nada y el rechazo se anuncia sin iniciar sesión", async () => {
    loginRequest.mockRejectedValue({ response: { data: { message: "Credenciales invalidas." } } });
    montar();
    await enviar();
    expect(aviso()).toBe("Completa correo y contraseña");
    expect(loginRequest).not.toHaveBeenCalled();

    await completarIngreso();
    await enviar();
    expect(aviso()).toBe("Credenciales invalidas.");
    expect(login).not.toHaveBeenCalled();
  });

  it("pide el código, rechaza el malo y entra con el bueno", async () => {
    loginRequest.mockResolvedValue({ mfaRequired: true, mfaToken: "m" });
    loginMfaRequest
      .mockRejectedValueOnce(new Error("El código no es correcto."))
      .mockResolvedValue({ token: "t" });
    montar();
    await completarIngreso();
    await enviar();

    const codigo = campo("Código de verificación");
    expect(codigo).toHaveFocus();
    expect(codigo).toHaveValue("");
    expect(codigo).toHaveAttribute("autocomplete", "one-time-code");
    expect(login).not.toHaveBeenCalled();

    await enviar();
    expect(aviso()).toBe("Ingresá el código.");
    expect(loginMfaRequest).not.toHaveBeenCalled();

    await userEvent.type(codigo, "000000");
    await enviar();
    expect(aviso()).toBe("El código no es correcto.");
    expect(login).not.toHaveBeenCalled();

    await userEvent.clear(codigo);
    await userEvent.type(codigo, "ABCD-1234");
    await enviar();
    expect(loginMfaRequest).toHaveBeenLastCalledWith({ mfaToken: "m", code: "ABCD-1234" });
    expect(screen.getByText("el inicio")).toBeInTheDocument();
  });

  it("«Volver» sale del paso del código sin dejar la contraseña", async () => {
    loginRequest.mockResolvedValue({ mfaRequired: true, mfaToken: "m" });
    montar();
    await completarIngreso();
    await enviar();
    await userEvent.click(boton("Volver"));

    expect(visible("h1")).toHaveTextContent("Iniciar sesión");
    expect(campo("Correo")).toHaveValue("a@prueba.test");
    expect(campo("Contraseña")).toHaveValue("");
  });

  it("al cambiar de pantalla conserva lo escrito menos la contraseña y los errores", async () => {
    montar();
    await userEvent.type(campo("Correo"), "a@prueba.test");
    await userEvent.type(campo("Contraseña"), "x");
    await userEvent.click(boton("Crear cuenta"));

    expect(document.querySelector(".ing")).toHaveClass("alta");
    expect(document.title).toContain("Crear cuenta");
    await enviar();
    expect(aviso()).toBe("Completá usuario, correo y contraseña.");
    await userEvent.type(campo("Usuario"), "dan");
    await userEvent.type(campo("Contraseña"), "y");
    await userEvent.click(boton("Iniciar sesión"));

    expect(campo("Correo")).toHaveValue("a@prueba.test");
    expect(campo("Contraseña")).toHaveValue("");
    await userEvent.click(boton("Crear cuenta"));
    expect(campo("Usuario")).toHaveValue("dan");
    expect(campo("Contraseña")).toHaveValue("");
    expect(aviso()).toBeUndefined();
  });

  it("crea la cuenta y va al buscador", async () => {
    registerRequest.mockResolvedValue({ token: "t" });
    montar("/register");
    expect(campo("Usuario")).toHaveAttribute("autocomplete", "username");
    expect(campo("Contraseña")).toHaveAttribute("autocomplete", "new-password");
    await userEvent.type(campo("Usuario"), " dan ");
    await userEvent.type(campo("Correo"), "a@prueba.test");
    await userEvent.type(campo("Contraseña"), "Clave-123");
    await enviar();

    expect(registerRequest).toHaveBeenCalledWith({
      userName: "dan",
      email: "a@prueba.test",
      password: "Clave-123",
    });
    expect(screen.getByText("el buscador")).toBeInTheDocument();
  });

  it("con el usuario repetido ofrece sugerencias y usa la elegida", async () => {
    registerRequest.mockRejectedValue({
      response: { data: { message: "Ese nombre ya está en uso.", suggestions: ["dan_1", "dan_2"] } },
    });
    montar("/register");
    await userEvent.type(campo("Usuario"), "dan");
    await userEvent.type(campo("Correo"), "a@prueba.test");
    await userEvent.type(campo("Contraseña"), "Clave-123");
    await enviar();

    expect(aviso()).toContain("Ese nombre ya está en uso.");
    expect(login).not.toHaveBeenCalled();
    await userEvent.click(boton("dan_2"));
    expect(campo("Usuario")).toHaveValue("dan_2");
    expect(aviso()).toBeUndefined();
  });
});
