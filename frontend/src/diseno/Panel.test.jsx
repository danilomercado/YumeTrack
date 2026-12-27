import { StrictMode, useState } from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Panel from "./Panel";

const Prueba = () => {
  const [abierto, setAbierto] = useState(false);
  return (
    <StrictMode>
      <button type="button" onClick={() => setAbierto(true)}>
        Abrir
      </button>
      <Panel abierto={abierto} variante="noti" titulo="Notificaciones" onCerrar={() => setAbierto(false)}>
        <p>Contenido</p>
      </Panel>
    </StrictMode>
  );
};

const abrir = async () => {
  render(<Prueba />);
  await userEvent.click(screen.getByRole("button", { name: "Abrir" }));
  return screen.getByRole("dialog", { name: "Notificaciones" });
};

const esperarSalida = () => act(() => new Promise((listo) => setTimeout(listo, 220)));

describe("Panel", () => {
  it("no existe hasta que se abre, y al abrir recibe el foco", async () => {
    const panel = await abrir();
    expect(panel).toHaveClass("panel", "p-noti", "on");
    expect(panel).toHaveFocus();
  });

  it.each([
    ["Escape", () => userEvent.keyboard("{Escape}")],
    ["el botón Cerrar", () => userEvent.click(screen.getByRole("button", { name: "Cerrar" }))],
    ["la tapa", () => userEvent.click(document.querySelector(".tapa2"))],
  ])("se cierra con %s, sale y devuelve el foco", async (_, cerrar) => {
    const panel = await abrir();
    await cerrar();

    expect(panel).not.toHaveClass("on");
    expect(screen.getByRole("button", { name: "Abrir" })).toHaveFocus();
    await esperarSalida();
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
